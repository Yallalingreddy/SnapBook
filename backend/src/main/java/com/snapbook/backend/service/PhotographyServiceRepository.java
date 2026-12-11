package com.snapbook.backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PhotographyServiceRepository extends JpaRepository<PhotographyService, Long> {
    Optional<PhotographyService> findByNameIgnoreCase(String name);
    List<PhotographyService> findByActiveTrueOrderByIdAsc();
}