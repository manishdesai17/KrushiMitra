package com.krushimitra.dto.tractor;

import java.time.Instant;

public record TractorNotificationResponse(
        Long notificationId,
        Long recipientFarmerId,
        Long bookingId,
        String title,
        String message,
        String notificationType,
        boolean read,
        Instant createdAt
) {}
