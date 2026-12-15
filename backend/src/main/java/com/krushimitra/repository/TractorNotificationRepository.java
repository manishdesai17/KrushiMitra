package com.krushimitra.repository;

import com.krushimitra.entity.TractorNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TractorNotificationRepository extends JpaRepository<TractorNotification, Long> {
    List<TractorNotification> findByRecipientFarmerIdOrderByCreatedAtDesc(Long recipientFarmerId);
}
