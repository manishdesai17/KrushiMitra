package com.krushimitra.repository;

import com.krushimitra.entity.TractorReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TractorReviewRepository extends JpaRepository<TractorReview, Long> {
    Optional<TractorReview> findByBookingId(Long bookingId);
    List<TractorReview> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<TractorReview> findByTractorIdOrderByCreatedAtDesc(Long tractorId);
}
