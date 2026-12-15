package com.krushimitra.dto.tractor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record TractorBookingResponse(
        Long bookingId,
        Long tractorId,
        String tractorName,
        String tractorBrand,
        String tractorModel,
        String tractorPhoto,
        Long ownerId,
        Long ownerFarmerId,
        String ownerName,
        String ownerMobileNumber,
        Long customerFarmerId,
        String customerName,
        String customerMobileNumber,
        LocalDate bookingDate,
        String startTime,
        BigDecimal durationValue,
        String durationUnit,
        String farmLocation,
        Double customerLat,
        Double customerLng,
        Double tractorLat,
        Double tractorLng,
        BigDecimal distanceKm,
        BigDecimal tractorPriceSnapshot,
        BigDecimal equipmentPriceSnapshot,
        BigDecimal transportChargeSnapshot,
        BigDecimal totalEstimatedAmount,
        String status,
        String notes,
        String cancellationReason,
        Instant createdAt,
        List<BookingEquipmentItem> equipments,
        List<BookingStatusEvent> statusHistory,
        Integer reviewRating,
        String reviewText
) {
    public record BookingEquipmentItem(
            Long equipmentId,
            String equipmentName,
            String equipmentType,
            String pricingUnit,
            BigDecimal unitPrice
    ) {}

    public record BookingStatusEvent(
            String status,
            String note,
            Instant createdAt
    ) {}
}
