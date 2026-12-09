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
import org.springframework.beans.factory.annotation.Value;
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
    private final String adminEmail;
    private final String adminPassword;
    private final String demoEmployeesPassword;

    public DataInitializer(
            UserRepository userRepository,
            BranchRepository branchRepository,
            ServiceItemRepository serviceItemRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin.email:}") String adminEmail,
            @Value("${app.seed.admin.password:}") String adminPassword,
            @Value("${app.seed.demo-employees.password:}") String demoEmployeesPassword
    ) {
        this.userRepository = userRepository;
        this.branchRepository = branchRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail == null ? "" : adminEmail.trim();
        this.adminPassword = adminPassword == null ? "" : adminPassword;
        this.demoEmployeesPassword = demoEmployeesPassword == null ? "" : demoEmployeesPassword;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedBranches();
        seedServices();
    }

    /**
     * Las credenciales semilla llegan por variables de entorno (Jenkins Credentials):
     * SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD crean el SUPER_ADMIN inicial y
     * SEED_DEMO_EMPLOYEES_PASSWORD (opcional) crea los barberos de demostración.
     * Si una variable está vacía, ese usuario no se crea.
     */
    private void seedUsers() {
        if (adminEmail.isEmpty() || adminPassword.isEmpty()) {
            log.warn("SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD no definidos: no se crea el SUPER_ADMIN semilla.");
        } else {
            seedUser("Administrador General", adminEmail, adminPassword, "7771000001", Role.SUPER_ADMIN);
        }

        if (demoEmployeesPassword.isEmpty()) {
            log.info("SEED_DEMO_EMPLOYEES_PASSWORD vacío: se omiten los barberos de demostración.");
            return;
        }
        seedUser("Barbero Principal", "empleado@barberia.com", demoEmployeesPassword, "7771000002", Role.EMPLEADO);
        seedUser("Carlos Mendez", "carlos@barberia.com", demoEmployeesPassword, "7771000003", Role.EMPLEADO);
    }

    private void seedUser(String fullName, String email, String rawPassword, String phone, Role role) {
        if (userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        userRepository.save(new User(fullName, email, passwordEncoder.encode(rawPassword), phone, role, true));
        log.info("Usuario semilla {} creado: {}", role, email);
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

