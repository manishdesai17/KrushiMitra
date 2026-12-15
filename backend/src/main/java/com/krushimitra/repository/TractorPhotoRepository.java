package com.krushimitra.repository;

import com.krushimitra.entity.TractorPhoto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TractorPhotoRepository extends JpaRepository<TractorPhoto, Long> {
    List<TractorPhoto> findByTractorIdOrderBySortOrderAsc(Long tractorId);
    void deleteByTractorId(Long tractorId);
}
