package com.krushimitra.dto.tractor;

import java.math.BigDecimal;

public record OwnerDashboardSummaryResponse(
        long totalTractors,
        long totalEquipments,
        long availableTractors,
        long unavailableTractors,
        long pendingRequests,
        long acceptedBookings,
        long completedBookings,
        long cancelledBookings,
        BigDecimal totalRentalEarnings
) {}
