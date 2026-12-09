package com.barberia.controller;

import com.barberia.dto.appointment.AppointmentRequest;
import com.barberia.dto.appointment.AppointmentResponse;
import com.barberia.dto.appointment.AppointmentStatusRequest;
import com.barberia.entity.AppointmentStatus;
import com.barberia.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'EMPLEADO')")
    public List<AppointmentResponse> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) AppointmentStatus status
    ) {
        return appointmentService.findByFilters(date, status);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'EMPLEADO')")
    public ResponseEntity<AppointmentResponse> create(@Valid @RequestBody AppointmentRequest payload) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.schedule(payload));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'EMPLEADO')")
    public AppointmentResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AppointmentStatusRequest payload
    ) {
        return appointmentService.changeStatus(id, payload.getStatus());
    }
}

