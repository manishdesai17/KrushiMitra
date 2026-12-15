package com.krushimitra.dto.tractor;

import java.time.Instant;

public record TractorReviewResponse(
        Long reviewId,
        Long bookingId,
        Long tractorId,
        Long ownerId,
        Long customerFarmerId,
        Integer rating,
        String reviewText,
        Instant createdAt
) {}
