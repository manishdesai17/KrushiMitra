package com.krushimitra.dto.tractor;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record TractorRequest(
        @NotBlank @Size(max = 120) String tractorName,
        @NotBlank @Size(max = 80) String brand,
        @NotBlank @Size(max = 80) String model,
        @NotNull @Min(10) Integer horsepower,
        Integer manufacturingYear,
        @NotBlank @Size(max = 30) String registrationNumber,
        String description,
        boolean available,
        @NotNull @DecimalMin("0.0") BigDecimal baseHourlyRate,
        @Min(1) Integer minBookingHours,
        BigDecimal extraHourlyCharge,
        BigDecimal perKmCharge,
        BigDecimal transportCharge,
        boolean operatorIncluded,
        boolean fuelIncluded,
        String rentalConditions,
        @Size(max = 200) String currentLocation,
        Double latitude,
        Double longitude,
        List<String> photos
) {}
