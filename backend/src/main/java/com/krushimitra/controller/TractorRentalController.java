package com.krushimitra.controller;

import com.krushimitra.dto.tractor.*;
import com.krushimitra.service.TractorRentalService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tractors")
public class TractorRentalController {

    private final TractorRentalService rentalService;

    public TractorRentalController(TractorRentalService rentalService) {
        this.rentalService = rentalService;
    }

    private Long farmerId(Jwt jwt) {
        return jwt.getClaim("farmerId");
    }

    @GetMapping("/owner/profile")
    public ResponseEntity<OwnerProfileResponse> getOwnerProfile(@AuthenticationPrincipal Jwt jwt) {
        OwnerProfileResponse profile = rentalService.getMyOwnerProfile(farmerId(jwt));
        return profile != null ? ResponseEntity.ok(profile) : ResponseEntity.noContent().build();
    }

    @PutMapping("/owner/profile")
    public OwnerProfileResponse upsertOwnerProfile(@AuthenticationPrincipal Jwt jwt,
                                                   @Valid @RequestBody OwnerProfileRequest request) {
        return rentalService.upsertOwnerProfile(farmerId(jwt), request);
    }

    @GetMapping("/owner/dashboard")
    public OwnerDashboardSummaryResponse getOwnerDashboard(@AuthenticationPrincipal Jwt jwt) {
        return rentalService.getOwnerDashboardSummary(farmerId(jwt));
    }

    @GetMapping("/owner/my-tractors")
    public List<TractorResponse> getMyTractors(@AuthenticationPrincipal Jwt jwt) {
        return rentalService.getMyTractors(farmerId(jwt));
    }

    @PostMapping
    public TractorResponse createTractor(@AuthenticationPrincipal Jwt jwt,
                                         @Valid @RequestBody TractorRequest request) {
        return rentalService.createTractor(farmerId(jwt), request);
    }

    @PutMapping("/{tractorId}")
    public TractorResponse updateTractor(@AuthenticationPrincipal Jwt jwt,
                                         @PathVariable Long tractorId,
                                         @Valid @RequestBody TractorRequest request) {
        return rentalService.updateTractor(farmerId(jwt), tractorId, request);
    }

    @PutMapping("/{tractorId}/availability")
    public TractorResponse toggleAvailability(@AuthenticationPrincipal Jwt jwt,
                                              @PathVariable Long tractorId) {
        return rentalService.toggleTractorAvailability(farmerId(jwt), tractorId);
    }

    @DeleteMapping("/{tractorId}")
    public ResponseEntity<Void> deleteTractor(@AuthenticationPrincipal Jwt jwt,
                                              @PathVariable Long tractorId) {
        rentalService.deleteTractor(farmerId(jwt), tractorId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{tractorId}/equipment")
    public TractorEquipmentResponse addEquipment(@AuthenticationPrincipal Jwt jwt,
                                                 @PathVariable Long tractorId,
                                                 @Valid @RequestBody TractorEquipmentRequest request) {
        return rentalService.addEquipment(farmerId(jwt), tractorId, request);
    }

    @PutMapping("/equipment/{equipmentId}")
    public TractorEquipmentResponse updateEquipment(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable Long equipmentId,
                                                    @Valid @RequestBody TractorEquipmentRequest request) {
        return rentalService.updateEquipment(farmerId(jwt), equipmentId, request);
    }

    @DeleteMapping("/equipment/{equipmentId}")
    public ResponseEntity<Void> deleteEquipment(@AuthenticationPrincipal Jwt jwt,
                                                @PathVariable Long equipmentId) {
        rentalService.deleteEquipment(farmerId(jwt), equipmentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public List<TractorResponse> listTractors(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Integer minHp,
            @RequestParam(required = false) String equipmentType,
            @RequestParam(required = false) Boolean availableOnly,
            @RequestParam(required = false) String sortBy) {
        return rentalService.listTractors(lat, lng, brand, minHp, equipmentType, availableOnly, sortBy);
    }

    @GetMapping("/{tractorId}")
    public TractorResponse getTractorDetails(
            @PathVariable Long tractorId,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        return rentalService.getTractorDetails(tractorId, lat, lng);
    }

    @PostMapping("/bookings")
    public TractorBookingResponse createBooking(@AuthenticationPrincipal Jwt jwt,
                                                @Valid @RequestBody CreateTractorBookingRequest request) {
        return rentalService.createBooking(farmerId(jwt), request);
    }

    @GetMapping("/bookings/customer")
    public List<TractorBookingResponse> getCustomerBookings(@AuthenticationPrincipal Jwt jwt) {
        return rentalService.getCustomerBookings(farmerId(jwt));
    }

    @GetMapping("/bookings/owner")
    public List<TractorBookingResponse> getOwnerBookings(@AuthenticationPrincipal Jwt jwt) {
        return rentalService.getOwnerBookings(farmerId(jwt));
    }

    @GetMapping("/bookings/{bookingId}")
    public TractorBookingResponse getBookingDetails(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable Long bookingId) {
        return rentalService.getBookingDetails(farmerId(jwt), bookingId);
    }

    @PutMapping("/bookings/{bookingId}/status")
    public TractorBookingResponse updateBookingStatus(@AuthenticationPrincipal Jwt jwt,
                                                      @PathVariable Long bookingId,
                                                      @Valid @RequestBody UpdateBookingStatusRequest request) {
        return rentalService.updateBookingStatus(farmerId(jwt), bookingId, request);
    }

    @PostMapping("/bookings/{bookingId}/review")
    public TractorReviewResponse addReview(@AuthenticationPrincipal Jwt jwt,
                                           @PathVariable Long bookingId,
                                           @Valid @RequestBody CreateReviewRequest request) {
        return rentalService.addReview(farmerId(jwt), bookingId, request);
    }

    @GetMapping("/notifications")
    public List<TractorNotificationResponse> getMyNotifications(@AuthenticationPrincipal Jwt jwt) {
        return rentalService.getMyNotifications(farmerId(jwt));
    }

    @PutMapping("/notifications/{notificationId}/read")
    public ResponseEntity<Void> markNotificationRead(@AuthenticationPrincipal Jwt jwt,
                                                     @PathVariable Long notificationId) {
        rentalService.markNotificationRead(farmerId(jwt), notificationId);
        return ResponseEntity.noContent().build();
    }
}
