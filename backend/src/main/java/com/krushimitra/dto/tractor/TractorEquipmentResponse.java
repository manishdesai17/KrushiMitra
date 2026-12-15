package com.krushimitra.dto.tractor;

import java.math.BigDecimal;

public record TractorEquipmentResponse(
        Long equipmentId,
        Long tractorId,
        String equipmentType,
        String equipmentName,
        String photoUrl,
        String description,
        BigDecimal rentalPrice,
        BigDecimal comboHourlyRate,
        String pricingUnit,
        boolean available
) {}
