package com.krushimitra.dto.tractor;

import java.math.BigDecimal;

public record OwnerProfileResponse(
        Long ownerId,
        Long farmerId,
        String fullName,
        String profilePhoto,
        String mobileNumber,
        String village,
        String taluka,
        String district,
        String fullAddress,
        String currentLocation,
        Double latitude,
        Double longitude,
        boolean aadhaarVerified,
        BigDecimal averageRating,
        Integer totalRatings
) {}
