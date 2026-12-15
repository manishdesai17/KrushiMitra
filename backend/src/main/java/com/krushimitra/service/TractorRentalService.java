package com.krushimitra.service;

import com.krushimitra.dto.tractor.*;

import java.util.List;

public interface TractorRentalService {
    OwnerProfileResponse upsertOwnerProfile(Long farmerId, OwnerProfileRequest request);
    OwnerProfileResponse getMyOwnerProfile(Long farmerId);
    OwnerDashboardSummaryResponse getOwnerDashboardSummary(Long farmerId);

    TractorResponse createTractor(Long farmerId, TractorRequest request);
    TractorResponse updateTractor(Long farmerId, Long tractorId, TractorRequest request);
    TractorResponse toggleTractorAvailability(Long farmerId, Long tractorId);
    void deleteTractor(Long farmerId, Long tractorId);

    List<TractorResponse> getMyTractors(Long farmerId);
    List<TractorResponse> listTractors(Double customerLat, Double customerLng, String brand, Integer minHp,
                                       String equipmentType, Boolean availableOnly, String sortBy);
    TractorResponse getTractorDetails(Long tractorId, Double customerLat, Double customerLng);

    TractorEquipmentResponse addEquipment(Long farmerId, Long tractorId, TractorEquipmentRequest request);
    TractorEquipmentResponse updateEquipment(Long farmerId, Long equipmentId, TractorEquipmentRequest request);
    void deleteEquipment(Long farmerId, Long equipmentId);

    TractorBookingResponse createBooking(Long customerFarmerId, CreateTractorBookingRequest request);
    List<TractorBookingResponse> getCustomerBookings(Long customerFarmerId);
    List<TractorBookingResponse> getOwnerBookings(Long ownerFarmerId);
    TractorBookingResponse getBookingDetails(Long farmerId, Long bookingId);
    TractorBookingResponse updateBookingStatus(Long farmerId, Long bookingId, UpdateBookingStatusRequest request);

    TractorReviewResponse addReview(Long customerFarmerId, Long bookingId, CreateReviewRequest request);
    List<TractorNotificationResponse> getMyNotifications(Long farmerId);
    void markNotificationRead(Long farmerId, Long notificationId);
}
