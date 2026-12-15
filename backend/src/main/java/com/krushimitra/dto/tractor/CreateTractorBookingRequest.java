package com.krushimitra.dto.tractor;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record CreateTractorBookingRequest(
        @NotNull Long tractorId,
        List<Long> equipmentIds,
        @NotNull LocalDate bookingDate,
        @NotBlank @Size(max = 10) String startTime,
        @NotNull @DecimalMin("0.5") BigDecimal durationValue,
        @NotBlank @Size(max = 20) String durationUnit,
        @NotBlank @Size(max = 250) String farmLocation,
        Double customerLat,
        Double customerLng,
        @Size(max = 500) String notes
) {}
