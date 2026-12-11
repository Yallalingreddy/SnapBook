package com.snapbook.backend.service;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/services")
public class PhotographyServiceController {

    @Autowired
    private PhotographyServiceService serviceService;

    @GetMapping
    public ResponseEntity<List<PhotographyService>> getServices(
            @RequestParam(defaultValue = "false") boolean includeInactive) {
        List<PhotographyService> list = includeInactive
                ? serviceService.getAllServices()
                : serviceService.getActiveServices();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    public ResponseEntity<?> createService(@RequestBody PhotographyService svc) {
        try {
            return ResponseEntity.ok(serviceService.createService(svc));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateService(@PathVariable Long id, @RequestBody PhotographyService svc) {
        try {
            return ResponseEntity.ok(serviceService.updateService(id, svc));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteService(@PathVariable Long id) {
        try {
            serviceService.deleteService(id);
            return ResponseEntity.ok(Map.of("message", "Service deleted successfully."));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}