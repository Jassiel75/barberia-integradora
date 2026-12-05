package com.barberia.service;

import com.barberia.dto.appointment.AppointmentRequest;
import com.barberia.dto.appointment.AppointmentResponse;
import com.barberia.entity.*;
import com.barberia.exception.BusinessRuleException;
import com.barberia.exception.ResourceNotFoundException;
import com.barberia.repository.AppointmentRepository;
import com.barberia.repository.BranchRepository;
import com.barberia.repository.ServiceItemRepository;
import com.barberia.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final ServiceItemRepository serviceItemRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            ServiceItemRepository serviceItemRepository,
            BranchRepository branchRepository,
            UserRepository userRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.branchRepository = branchRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> findByFilters(LocalDate date, AppointmentStatus status) {
        List<Appointment> results;
        if (date != null && status != null) {
            results = appointmentRepository.findByAppointmentDateAndStatusOrderByAppointmentTimeAsc(date, status);
        } else if (date != null) {
            results = appointmentRepository.findByAppointmentDateOrderByAppointmentTimeAsc(date);
        } else if (status != null) {
            results = appointmentRepository.findByStatusOrderByAppointmentDateDescAppointmentTimeAsc(status);
        } else {
            results = appointmentRepository.findAllByOrderByAppointmentDateDescAppointmentTimeAsc();
        }
        return results.stream().map(AppointmentResponse::fromEntity).toList();
    }

    @Transactional
    public AppointmentResponse schedule(AppointmentRequest request) {
        ServiceItem serviceItem = serviceItemRepository.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado con id: " + request.getServiceId()));
        if (!Boolean.TRUE.equals(serviceItem.getActive())) {
            throw new BusinessRuleException("El servicio seleccionado no esta activo.");
        }

        Branch branch = branchRepository.findById(request.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal no encontrada con id: " + request.getBranchId()));
        if (!Boolean.TRUE.equals(branch.getActive())) {
            throw new BusinessRuleException("La sucursal seleccionada no esta activa.");
        }

        User barber = userRepository.findById(request.getBarberId())
                .orElseThrow(() -> new ResourceNotFoundException("Barbero no encontrado con id: " + request.getBarberId()));
        if (!Boolean.TRUE.equals(barber.getActive()) || barber.getRole() != Role.EMPLEADO) {
            throw new BusinessRuleException("El barbero seleccionado no esta disponible para agendar citas.");
        }

        LocalTime requestedTime = request.getAppointmentTime();
        if (requestedTime.isBefore(branch.getOpenTime()) || !requestedTime.isBefore(branch.getCloseTime())) {
            throw new BusinessRuleException(
                    "La hora debe estar dentro del horario de la sucursal ("
                            + branch.getOpenTime() + " a " + branch.getCloseTime() + ")."
            );
        }

        boolean alreadyBooked = appointmentRepository.existsByBarberIdAndAppointmentDateAndAppointmentTimeAndStatus(
                barber.getId(),
                request.getAppointmentDate(),
                requestedTime,
                AppointmentStatus.PENDIENTE
        );
        if (alreadyBooked) {
            throw new BusinessRuleException(
                    "El barbero " + barber.getFullName() + " ya tiene una cita PENDIENTE el "
                            + request.getAppointmentDate() + " a las " + requestedTime + ".",
                    HttpStatus.CONFLICT
            );
        }

        Appointment appointment = new Appointment();
        appointment.setClientName(request.getClientName().trim());
        appointment.setClientPhone(request.getClientPhone().trim());
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(requestedTime);
        appointment.setNotes(request.getNotes() != null ? request.getNotes().trim() : null);
        appointment.setService(serviceItem);
        appointment.setBranch(branch);
        appointment.setBarber(barber);
        appointment.setStatus(AppointmentStatus.PENDIENTE);

        return AppointmentResponse.fromEntity(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse changeStatus(Long id, AppointmentStatus targetStatus) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cita no encontrada con id: " + id));

        if (appointment.getStatus() != AppointmentStatus.PENDIENTE) {
            throw new BusinessRuleException(
                    "Solo se pueden modificar citas en estado PENDIENTE (estado actual: " + appointment.getStatus() + ")."
            );
        }

        if (targetStatus == AppointmentStatus.PENDIENTE) {
            throw new BusinessRuleException("La cita ya se encuentra en estado PENDIENTE.");
        }

        appointment.setStatus(targetStatus);
        return AppointmentResponse.fromEntity(appointmentRepository.save(appointment));
    }
}

