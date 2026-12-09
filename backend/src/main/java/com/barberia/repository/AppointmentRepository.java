package com.barberia.repository;

import com.barberia.entity.Appointment;
import com.barberia.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    boolean existsByBarberIdAndAppointmentDateAndAppointmentTimeAndStatus(
            Long barberId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            AppointmentStatus status
    );

    boolean existsByBarberIdAndAppointmentDateAndAppointmentTimeAndStatusAndIdNot(
            Long barberId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            AppointmentStatus status,
            Long id
    );

    List<Appointment> findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate appointmentDate);

    List<Appointment> findByAppointmentDateAndStatusOrderByAppointmentTimeAsc(
            LocalDate appointmentDate,
            AppointmentStatus status
    );

    List<Appointment> findByStatusOrderByAppointmentDateDescAppointmentTimeAsc(AppointmentStatus status);

    List<Appointment> findAllByOrderByAppointmentDateDescAppointmentTimeAsc();
}

