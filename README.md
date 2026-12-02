# Sistema de Gestión de Citas y Servicios para Barbería

Proyecto integrador para la materia **Gestión del Proceso de Desarrollo de Software**, diseñado para operar bajo una arquitectura de contenedores Docker desplegados en AWS EC2 con CI/CD en Jenkins, Proxy Inverso Nginx y certificados SSL/HTTPS (Certbot + DuckDNS).

## Problemática que Resuelve
Permite administrar catálogos operativos de una barbería (barberos/usuarios, servicios y sucursales) y agendar citas validando automáticamente que no existan empalmes de horario por barbero, llevando control del estado diario (`PENDIENTE`, `COMPLETADA`, `CANCELADA`).

## Stack Tecnológico
- **Backend (`/backend`):** Java 21, Spring Boot 3, Spring Security (JWT + BCrypt), Spring Data JPA, Bean Validation, MySQL 8.
- **Frontend (`/frontend`):** React, Vite, TailwindCSS, Axios, React Router DOM, PWA (`vite-plugin-pwa` con detección de modo offline).
- **Infraestructura / DevOps:** Docker, Docker Compose, Jenkins (`Jenkinsfile`), Nginx Reverse Proxy + HTTPS.

## Flujo de Ramas (Git)
```text
main (subida inicial, no se vuelve a tocar)
  └── develop ──[PR]──> test (pipeline test) ──[PR]──> prod (pipeline prod)
```

## Rutas de Despliegue (Proxy Inverso HTTPS)
- **Pruebas (`test`):**
  - Frontend: `https://jassiel.duckdns.org/barberia-test/`
  - API: `https://jassiel.duckdns.org/barberia-test-api/`
- **Producción (`prod`):**
  - Frontend: `https://jassiel.duckdns.org/barberia/`
  - API: `https://jassiel.duckdns.org/barberia-api/`
