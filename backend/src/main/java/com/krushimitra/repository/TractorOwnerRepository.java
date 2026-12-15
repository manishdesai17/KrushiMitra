package com.krushimitra.repository;

import com.krushimitra.entity.TractorOwner;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TractorOwnerRepository extends JpaRepository<TractorOwner, Long> {
    Optional<TractorOwner> findByFarmerId(Long farmerId);
}
