package com.snapbook.backend.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class ServiceDataSeeder implements CommandLineRunner {

    @Autowired
    private PhotographyServiceRepository repository;

    @Override
    public void run(String... args) {
        if (repository.count() == 0) {
            repository.saveAll(List.of(
                new PhotographyService("Wedding Photography", "Capture every precious moment of your special day with cinematic storytelling.", 25000.0, "💑", 8),
                new PhotographyService("Portrait Sessions", "Professional studio & outdoor headshots and personal portraits.", 5000.0, "👤", 2),
                new PhotographyService("Event Photography", "Corporate events, private parties, and milestone celebrations.", 8000.0, "🎉", 4),
                new PhotographyService("Commercial Shoots", "High-resolution product photography and brand marketing visuals.", 12000.0, "🏢", 4),
                new PhotographyService("Maternity & Newborn", "Warm, tender portraits of expecting mothers and newborns.", 7000.0, "👶", 2),
                new PhotographyService("Fashion Photography", "Editorial and lookbook shoots for models, designers, and labels.", 15000.0, "🎭", 4)
            ));
        }
    }
}