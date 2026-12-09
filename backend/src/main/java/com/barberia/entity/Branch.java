package com.barberia.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalTime;

@Entity
@Table(name = "branches")
public class Branch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre de la sucursal es obligatorio")
    @Size(max = 120, message = "El nombre de la sucursal no puede exceder 120 caracteres")
    @Column(nullable = false, unique = true, length = 120)
    private String name;

    @NotBlank(message = "La direccion es obligatoria")
    @Size(max = 255, message = "La direccion no puede exceder 255 caracteres")
    @Column(nullable = false, length = 255)
    private String address;

    @NotNull(message = "La hora de apertura es obligatoria")
    @Column(name = "open_time", nullable = false)
    private LocalTime openTime;

    @NotNull(message = "La hora de cierre es obligatoria")
    @Column(name = "close_time", nullable = false)
    private LocalTime closeTime;

    @NotNull(message = "El estado activo es obligatorio")
    @Column(nullable = false)
    private Boolean active = true;

    public Branch() {
    }

    public Branch(String name, String address, LocalTime openTime, LocalTime closeTime, Boolean active) {
        this.name = name;
        this.address = address;
        this.openTime = openTime;
        this.closeTime = closeTime;
        this.active = active != null ? active : true;
    }

    @PrePersist
    protected void onCreate() {
        if (this.active == null) {
            this.active = true;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public LocalTime getOpenTime() {
        return openTime;
    }

    public void setOpenTime(LocalTime openTime) {
        this.openTime = openTime;
    }

    public LocalTime getCloseTime() {
        return closeTime;
    }

    public void setCloseTime(LocalTime closeTime) {
        this.closeTime = closeTime;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}

