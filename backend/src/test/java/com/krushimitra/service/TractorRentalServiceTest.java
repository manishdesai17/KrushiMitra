package com.krushimitra.service;

import com.krushimitra.dto.tractor.*;
import com.krushimitra.entity.Farmer;
import com.krushimitra.entity.User;
import com.krushimitra.exception.DuplicateResourceException;
import com.krushimitra.repository.FarmerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class TractorRentalServiceTest {

    @Autowired
    private TractorRentalService rentalService;

    @Autowired
    private FarmerRepository farmerRepository;

    private Farmer createFarmer(String username, String fullName, String mobile, String village) {
        User user = new User(username, "encoded-pass", "FARMER");
        Farmer farmer = new Farmer(user, fullName, mobile, null, village, "Jetpur", "Rajkot", "Gujarat", "gu");
        return farmerRepository.save(farmer);
    }

    @Test
    void twoFarmerEndToEndTractorRentalFlow() {
        Farmer farmerA = createFarmer("9825011111", "Ramesh Patel", "9825011111", "Jetpur");
        Farmer farmerB = createFarmer("9825022222", "Kishan Jadeja", "9825022222", "Gondal");

        // 1. Farmer A creates owner profile & registers tractor + equipment
        OwnerProfileResponse ownerProfile = rentalService.upsertOwnerProfile(farmerA.getFarmerId(), new OwnerProfileRequest(
                "Ramesh Patel", null, "9825011111", "Jetpur", "Jetpur", "Rajkot",
                "Main Road Jetpur", "Jetpur", 21.7540, 70.6230, true
        ));
        assertNotNull(ownerProfile.ownerId());

        TractorResponse tractor = rentalService.createTractor(farmerA.getFarmerId(), new TractorRequest(
                "Mahindra 575 DI XP", "Mahindra", "575 DI XP", 47, 2023,
                "GJ-03-TR-5751", "Well maintained 47 HP tractor", true,
                BigDecimal.valueOf(500), 1, BigDecimal.ZERO, BigDecimal.valueOf(20), BigDecimal.valueOf(100),
                true, true, "Minimum 1 hour booking", "Jetpur", 21.7540, 70.6230,
                List.of("/assets/images/crop-wheat.jpg")
        ));

        TractorEquipmentResponse rotavator = rentalService.addEquipment(farmerA.getFarmerId(), tractor.tractorId(),
                new TractorEquipmentRequest("ROTAVATOR", "Shaktiman Rotavator 6ft", null,
                        "Heavy duty soil preparation", BigDecimal.valueOf(300), BigDecimal.valueOf(800), "PER_HOUR", true));

        // 2. Farmer B lists available tractors near their farm (real Haversine distance, no mobile exposed)
        List<TractorResponse> available = rentalService.listTractors(21.7800, 70.6500, null, null, "ROTAVATOR", true, "nearest");
        assertEquals(1, available.size());
        assertEquals("Mahindra 575 DI XP", available.get(0).tractorName());
        assertNotNull(available.get(0).distanceKm());
        assertTrue(available.get(0).distanceKm() > 0);
        assertEquals(1, available.get(0).equipments().size());

        // 3. Farmer B creates a booking request; owner mobile must remain hidden while PENDING
        LocalDate date = LocalDate.now().plusDays(1);
        TractorBookingResponse pendingBooking = rentalService.createBooking(farmerB.getFarmerId(),
                new CreateTractorBookingRequest(
                        tractor.tractorId(), List.of(rotavator.equipmentId()),
                        date, "09:00", BigDecimal.valueOf(2), "PER_HOUR",
                        "Gondal Sim Farm", 21.7800, 70.6500, "Need rotavator work"
                ));
        assertEquals("PENDING", pendingBooking.status());
        assertNull(pendingBooking.ownerMobileNumber(), "Owner mobile must not be exposed before acceptance");
        assertTrue(pendingBooking.totalEstimatedAmount().compareTo(BigDecimal.valueOf(1600)) > 0);

        // 4. Overlapping booking for same tractor and time slot must be rejected
        assertThrows(DuplicateResourceException.class, () ->
                rentalService.createBooking(farmerB.getFarmerId(), new CreateTractorBookingRequest(
                        tractor.tractorId(), List.of(), date, "10:00", BigDecimal.valueOf(2), "PER_HOUR",
                        "Another Farm", 21.7800, 70.6500, null
                ))
        );

        // 5. Farmer A receives notification & accepts booking
        List<TractorNotificationResponse> ownerNotifs = rentalService.getMyNotifications(farmerA.getFarmerId());
        assertFalse(ownerNotifs.isEmpty());

        TractorBookingResponse accepted = rentalService.updateBookingStatus(
                farmerA.getFarmerId(), pendingBooking.bookingId(), new UpdateBookingStatusRequest("ACCEPTED", "On the way"));
        assertEquals("ACCEPTED", accepted.status());

        // 6. Farmer B now sees ACCEPTED status and owner mobile number for calling
        List<TractorBookingResponse> customerBookings = rentalService.getCustomerBookings(farmerB.getFarmerId());
        assertEquals(1, customerBookings.size());
        assertEquals("ACCEPTED", customerBookings.get(0).status());
        assertEquals("9825011111", customerBookings.get(0).ownerMobileNumber());

        // 7. Complete booking & submit review
        rentalService.updateBookingStatus(farmerA.getFarmerId(), pendingBooking.bookingId(), new UpdateBookingStatusRequest("IN_PROGRESS", "Started"));
        rentalService.updateBookingStatus(farmerA.getFarmerId(), pendingBooking.bookingId(), new UpdateBookingStatusRequest("COMPLETED", "Done"));
        TractorReviewResponse review = rentalService.addReview(farmerB.getFarmerId(), pendingBooking.bookingId(),
                new CreateReviewRequest(5, "Very fast and clean rotavator work"));
        assertEquals(5, review.rating());

        OwnerDashboardSummaryResponse summary = rentalService.getOwnerDashboardSummary(farmerA.getFarmerId());
        assertEquals(1, summary.totalTractors());
        assertEquals(1, summary.totalEquipments());
        assertEquals(1, summary.completedBookings());
        assertTrue(summary.totalRentalEarnings().compareTo(BigDecimal.ZERO) > 0);
    }
}
