package com.snapbook.backend.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PhotographyServiceService {

    @Autowired
    private PhotographyServiceRepository repository;

    public List<PhotographyService> getActiveServices() {
        return repository.findByActiveTrueOrderByIdAsc();
    }

    public List<PhotographyService> getAllServices() {
        return repository.findAll();
    }

    public PhotographyService createService(PhotographyService svc) {
        if (svc.getName() == null || svc.getName().isBlank()) {
            throw new IllegalArgumentException("Service name is required.");
        }
        if (svc.getPrice() == null || svc.getPrice() <= 0) {
            throw new IllegalArgumentException("Service price must be greater than zero.");
        }
        if (repository.findByNameIgnoreCase(svc.getName().trim()).isPresent()) {
            throw new IllegalStateException("A service with this name already exists.");
        }
        svc.setName(svc.getName().trim());
        if (svc.getIcon() == null || svc.getIcon().isBlank()) svc.setIcon("📷");
        if (svc.getDurationHours() == null || svc.getDurationHours() <= 0) svc.setDurationHours(2);
        if (svc.getActive() == null) svc.setActive(true);
        return repository.save(svc);
    }

    public PhotographyService updateService(Long id, PhotographyService updated) {
        PhotographyService existing = repository.findById(id)
                .orElseThrow(() -> new IllegalStateException("Service not found with ID: " + id));
        if (updated.getName() != null && !updated.getName().isBlank()) {
            existing.setName(updated.getName().trim());
        }
        if (updated.getDescription() != null) {
            existing.setDescription(updated.getDescription().trim());
        }
        if (updated.getPrice() != null && updated.getPrice() > 0) {
            existing.setPrice(updated.getPrice());
        }
        if (updated.getIcon() != null && !updated.getIcon().isBlank()) {
            existing.setIcon(updated.getIcon().trim());
        }
        if (updated.getDurationHours() != null && updated.getDurationHours() > 0) {
            existing.setDurationHours(updated.getDurationHours());
        }
        if (updated.getActive() != null) {
            existing.setActive(updated.getActive());
        }
        return repository.save(existing);
    }

    public void deleteService(Long id) {
        if (!repository.existsById(id)) {
            throw new IllegalStateException("Service not found with ID: " + id);
        }
        repository.deleteById(id);
    }
}