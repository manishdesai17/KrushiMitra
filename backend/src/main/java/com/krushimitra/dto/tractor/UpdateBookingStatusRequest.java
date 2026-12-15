package com.krushimitra.dto.tractor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateBookingStatusRequest(
        @NotBlank String status,
        @Size(max = 500) String note
) {}
