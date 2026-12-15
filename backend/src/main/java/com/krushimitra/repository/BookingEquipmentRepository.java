package com.krushimitra.repository;

import com.krushimitra.entity.BookingEquipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingEquipmentRepository extends JpaRepository<BookingEquipment, Long> {
    List<BookingEquipment> findByBookingId(Long bookingId);
}
