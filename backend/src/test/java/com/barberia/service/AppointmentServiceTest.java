package com.barberia.service;

import com.barberia.dto.appointment.AppointmentRequest;
import com.barberia.dto.appointment.AppointmentResponse;
import com.barberia.entity.*;
import com.barberia.exception.BusinessRuleException;
import com.barberia.repository.AppointmentRepository;
import com.barberia.repository.BranchRepository;
import com.barberia.repository.ServiceItemRepository;
import com.barberia.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;
    @Mock
    private ServiceItemRepository serviceItemRepository;
    @Mock
    private BranchRepository branchRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AppointmentService appointmentService;

    private ServiceItem serviceItem;
    private Branch branch;
    private User barber;
    private AppointmentRequest validRequest;

    @BeforeEach
    void setUp() {
        serviceItem = new ServiceItem("Corte Clasico", "Corte", new BigDecimal("150.00"), 30, true);
        serviceItem.setId(1L);

        branch = new Branch("Sucursal Centro", "Av. Morelos #120", LocalTime.of(9, 0), LocalTime.of(20, 0), true);
        branch.setId(1L);

        barber = new User("Barbero Principal", "empleado@barberia.com", "hash", "7771000002", Role.EMPLEADO, true);
        barber.setId(2L);

        validRequest = new AppointmentRequest();
        validRequest.setClientName("Juan Perez");
        validRequest.setClientPhone("7772223344");
        validRequest.setAppointmentDate(LocalDate.of(2026, 12, 10));
        validRequest.setAppointmentTime(LocalTime.of(11, 0));
        validRequest.setServiceId(1L);
        validRequest.setBranchId(1L);
        validRequest.setBarberId(2L);
    }

    @Test
    void shouldRejectOverlappingPendingAppointmentForSameBarber() {
        when(serviceItemRepository.findById(1L)).thenReturn(Optional.of(serviceItem));
        when(branchRepository.findById(1L)).thenReturn(Optional.of(branch));
        when(userRepository.findById(2L)).thenReturn(Optional.of(barber));
        when(appointmentRepository.existsByBarberIdAndAppointmentDateAndAppointmentTimeAndStatus(
                2L, validRequest.getAppointmentDate(), validRequest.getAppointmentTime(), AppointmentStatus.PENDIENTE
        )).thenReturn(true);

        BusinessRuleException ex = assertThrows(
                BusinessRuleException.class,
                () -> appointmentService.schedule(validRequest)
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void shouldScheduleAppointmentWhenSlotIsAvailable() {
        when(serviceItemRepository.findById(1L)).thenReturn(Optional.of(serviceItem));
        when(branchRepository.findById(1L)).thenReturn(Optional.of(branch));
        when(userRepository.findById(2L)).thenReturn(Optional.of(barber));
        when(appointmentRepository.existsByBarberIdAndAppointmentDateAndAppointmentTimeAndStatus(
                2L, validRequest.getAppointmentDate(), validRequest.getAppointmentTime(), AppointmentStatus.PENDIENTE
        )).thenReturn(false);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> {
            Appointment saved = inv.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        AppointmentResponse response = appointmentService.schedule(validRequest);

        assertEquals(10L, response.getId());
        assertEquals(AppointmentStatus.PENDIENTE, response.getStatus());
        assertEquals("Juan Perez", response.getClientName());
        assertEquals("Barbero Principal", response.getBarberName());
    }

    @Test
    void shouldChangePendingAppointmentToCompleted() {
        Appointment existing = new Appointment();
        existing.setId(15L);
        existing.setClientName("Luis Gomez");
        existing.setClientPhone("7773334455");
        existing.setAppointmentDate(LocalDate.of(2026, 12, 10));
        existing.setAppointmentTime(LocalTime.of(12, 0));
        existing.setStatus(AppointmentStatus.PENDIENTE);
        existing.setService(serviceItem);
        existing.setBranch(branch);
        existing.setBarber(barber);

        when(appointmentRepository.findById(15L)).thenReturn(Optional.of(existing));
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));

        AppointmentResponse updated = appointmentService.changeStatus(15L, AppointmentStatus.COMPLETADA);
        assertEquals(AppointmentStatus.COMPLETADA, updated.getStatus());
    }
}

