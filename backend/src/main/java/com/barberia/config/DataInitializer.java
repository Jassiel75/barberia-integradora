package com.barberia.config;

import com.barberia.entity.Branch;
import com.barberia.entity.Role;
import com.barberia.entity.ServiceItem;
import com.barberia.entity.User;
import com.barberia.repository.BranchRepository;
import com.barberia.repository.ServiceItemRepository;
import com.barberia.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final ServiceItemRepository serviceItemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            BranchRepository branchRepository,
            ServiceItemRepository serviceItemRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.branchRepository = branchRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedBranches();
        seedServices();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmailIgnoreCase("admin@barberia.com")) {
            User admin = new User(
                    "Administrador General",
                    "admin@barberia.com",
                    passwordEncoder.encode("Admin123*"),
                    "7771000001",
                    Role.SUPER_ADMIN,
                    true
            );
            userRepository.save(admin);
            log.info("Usuario semilla SUPER_ADMIN creado: admin@barberia.com");
        }

        if (!userRepository.existsByEmailIgnoreCase("empleado@barberia.com")) {
            User employee = new User(
                    "Barbero Principal",
                    "empleado@barberia.com",
                    passwordEncoder.encode("Empleado123*"),
                    "7771000002",
                    Role.EMPLEADO,
                    true
            );
            userRepository.save(employee);
            log.info("Usuario semilla EMPLEADO creado: empleado@barberia.com");
        }

        if (!userRepository.existsByEmailIgnoreCase("carlos@barberia.com")) {
            User secondBarber = new User(
                    "Carlos Mendez",
                    "carlos@barberia.com",
                    passwordEncoder.encode("Barbero123*"),
                    "7771000003",
                    Role.EMPLEADO,
                    true
            );
            userRepository.save(secondBarber);
            log.info("Barbero semilla EMPLEADO creado: carlos@barberia.com");
        }
    }

    private void seedBranches() {
        if (branchRepository.count() == 0) {
            branchRepository.save(new Branch(
                    "Sucursal Centro",
                    "Av. Morelos #120, Col. Centro",
                    LocalTime.of(9, 0),
                    LocalTime.of(20, 0),
                    true
            ));
            branchRepository.save(new Branch(
                    "Sucursal Norte",
                    "Blvd. Juarez #450, Plaza Norte",
                    LocalTime.of(10, 0),
                    LocalTime.of(21, 0),
                    true
            ));
            log.info("Sucursales semilla inicializadas.");
        }
    }

    private void seedServices() {
        if (serviceItemRepository.count() == 0) {
            serviceItemRepository.save(new ServiceItem(
                    "Corte Clasico",
                    "Corte de cabello con tijera o maquina y acabado con navaja",
                    new BigDecimal("150.00"),
                    30,
                    true
            ));
            serviceItemRepository.save(new ServiceItem(
                    "Perfilado de Barba",
                    "Diseno, rebaje y delineado con toalla caliente",
                    new BigDecimal("100.00"),
                    20,
                    true
            ));
            serviceItemRepository.save(new ServiceItem(
                    "Paquete Corte + Barba",
                    "Servicio completo de corte de cabello y perfilado de barba",
                    new BigDecimal("220.00"),
                    50,
                    true
            ));
            log.info("Servicios semilla inicializados.");
        }
    }
}

