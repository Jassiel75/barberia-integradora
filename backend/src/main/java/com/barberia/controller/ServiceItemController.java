package com.barberia.controller;

import com.barberia.dto.service.ServiceItemRequest;
import com.barberia.dto.service.ServiceItemResponse;
import com.barberia.service.ServiceItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceItemController {

    private final ServiceItemService serviceItemService;

    public ServiceItemController(ServiceItemService serviceItemService) {
        this.serviceItemService = serviceItemService;
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<ServiceItemResponse> listAll() {
        return serviceItemService.findAll();
    }

    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'EMPLEADO')")
    public List<ServiceItemResponse> listActive() {
        return serviceItemService.findActive();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ServiceItemResponse getOne(@PathVariable Long id) {
        return serviceItemService.findById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ServiceItemResponse> createService(@Valid @RequestBody ServiceItemRequest payload) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serviceItemService.create(payload));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ServiceItemResponse updateService(@PathVariable Long id, @Valid @RequestBody ServiceItemRequest payload) {
        return serviceItemService.update(id, payload);
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ServiceItemResponse toggleActive(@PathVariable Long id) {
        return serviceItemService.toggleStatus(id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> removeService(@PathVariable Long id) {
        serviceItemService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
