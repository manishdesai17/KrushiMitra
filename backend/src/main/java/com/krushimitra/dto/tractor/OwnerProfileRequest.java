package com.krushimitra.dto.tractor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OwnerProfileRequest(
        @NotBlank @Size(max = 120) String fullName,
        String profilePhoto,
        @NotBlank @Size(max = 15) String mobileNumber,
        @NotBlank @Size(max = 100) String village,
        @Size(max = 100) String taluka,
        @Size(max = 100) String district,
        String fullAddress,
        @Size(max = 200) String currentLocation,
        Double latitude,
        Double longitude,
        boolean aadhaarVerified
) {}
