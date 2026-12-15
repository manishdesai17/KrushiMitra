package com.krushimitra.repository;

import com.krushimitra.entity.Tractor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TractorRepository extends JpaRepository<Tractor, Long> {
    List<Tractor> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Tractor> findAllByOrderByCreatedAtDesc();
}
