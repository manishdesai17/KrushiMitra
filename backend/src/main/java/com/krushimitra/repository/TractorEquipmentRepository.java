package com.krushimitra.repository;

import com.krushimitra.entity.TractorEquipment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TractorEquipmentRepository extends JpaRepository<TractorEquipment, Long> {
    List<TractorEquipment> findByTractorIdOrderByEquipmentIdAsc(Long tractorId);
}
