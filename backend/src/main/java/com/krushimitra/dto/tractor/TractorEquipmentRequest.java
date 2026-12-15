package com.krushimitra.dto.tractor;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record TractorEquipmentRequest(
        @NotBlank @Size(max = 40) String equipmentType,
        @NotBlank @Size(max = 120) String equipmentName,
        String photoUrl,
        String description,
        @NotNull @DecimalMin("0.0") BigDecimal rentalPrice,
        BigDecimal comboHourlyRate,
        @NotBlank @Size(max = 20) String pricingUnit,
        boolean available
) {}
