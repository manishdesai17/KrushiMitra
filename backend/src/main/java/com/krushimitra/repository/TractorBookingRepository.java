package com.krushimitra.repository;

import com.krushimitra.entity.TractorBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TractorBookingRepository extends JpaRepository<TractorBooking, Long> {
    List<TractorBooking> findByCustomerFarmerIdOrderByCreatedAtDesc(Long customerFarmerId);
    List<TractorBooking> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<TractorBooking> findByTractorIdAndBookingDateAndStatusIn(Long tractorId, LocalDate bookingDate, List<String> statuses);
}
