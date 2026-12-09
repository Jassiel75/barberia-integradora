# Barberia Pro — Sistema de Gestion de Citas y Servicios

Proyecto integrador para la materia **Gestion del Proceso de Desarrollo de Software**, listo para desplegarse en AWS EC2 con Docker, Docker Compose, Jenkins CI/CD, Nginx Reverse Proxy + Certbot HTTPS (DuckDNS) y MySQL 8.0 compartido.

## Problematica y Roles
Evita empalmes de horario por barbero y centraliza el control operativo diario de citas y servicios.

- **`SUPER_ADMIN`**: CRUD de Usuarios/Barberos (`/admin/users`), Servicios (`/admin/services`) y Sucursales/Horarios (`/admin/branches`), ademas de acceso a la agenda.
- **`EMPLEADO` (Recepcion / Barbero)**: Agenda citas validando en backend que no exista otra cita `PENDIENTE` para el mismo barbero en la misma fecha y hora (`409 Conflict`), filtra por fecha/estado y cambia estado a `COMPLETADA` o `CANCELADA` en un clic (`/appointments`).

### Usuarios semilla
Ya no hay contraseñas en el código. `DataInitializer` crea el `SUPER_ADMIN` con `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` y, de forma opcional, los barberos de demostración (`empleado@barberia.com`, `carlos@barberia.com`) con `SEED_DEMO_EMPLOYEES_PASSWORD`. Todas llegan desde Jenkins Credentials.

## Stack Tecnologico
- **Backend (`/backend`):** Java 21, Spring Boot 4.2, Spring Security (JWT + BCrypt + `@PreAuthorize`), Spring Data JPA, Bean Validation (`@Valid`), `@RestControllerAdvice`, MySQL 8.
- **Frontend (`/frontend`):** React 19, Vite 8, Bootstrap 5 + Bootstrap Icons, Axios, React Router DOM, PWA instalable (`vite-plugin-pwa`) con banner visual de modo `OFFLINE`.
- **DevOps / IaC:** `backend/Dockerfile` y `frontend/Dockerfile` multi-stage con `HEALTHCHECK`, `docker-compose.yml` parametrizado (puertos solo en `127.0.0.1`), `.env.example`, `Jenkinsfile` y `deploy/bluegreen.sh`.

## Flujo de Ramas (Git)
```text
main (subida inicial, no se vuelve a tocar)
  └── develop ──[PR]──> test (despliegue test) ──[PR]──> prod (despliegue prod)
```

---

## Despliegue en EC2 (Nginx del host + Jenkins + blue/green)

| Ambiente | URL pública | Puertos internos (blue / green) |
|---|---|---|
| Prod | `https://barberia.<dominio>.duckdns.org` (`/api/` → backend) | front `3201/3251` · api `3202/3252` |
| Test | `https://test-barberia.<dominio>.duckdns.org` (`/api/` → backend) | front `3211/3261` · api `3212/3262` |

- El frontend llama a `/api/...` en su mismo origen: sin CORS ni Mixed Content. `CORS_ALLOWED_ORIGINS` solo admite el host HTTPS del ambiente.
- Los contenedores publican solo en `127.0.0.1`. TLS lo termina el Nginx del host (Certbot).
- **Credenciales Jenkins** (tipo *Secret file*, contenido basado en `.env.example`): `barberia-test-env` y `barberia-prod-env`.
- **Bases de datos:** `barberia_test_db` / `barberia_test_usr` y `barberia_prod_db` / `barberia_prod_usr`. Las crea el aprovisionamiento del servidor.
- **Despliegue:** al hacer merge del PR `develop → test` o `test → prod`, Jenkins prueba y construye las imágenes. Luego levanta el color inactivo, espera `healthy`, cambia el upstream de Nginx y apaga el color anterior.

## Ejecucion Local (Desarrollo)
- **Backend:** exportar `ENV_DB_NAME`, `ENV_DB_USER`, `ENV_DB_PASS` y `JWT_SECRET`, luego `.\mvnw.cmd spring-boot:run` dentro de `/backend` (puerto `8080`).
- **Frontend:** dentro de `/frontend`, `npm install` y `npm run dev` (puerto `5173`; Vite reenvía `/api` a `localhost:8080`).
