# Barberia Pro — Sistema de Gestion de Citas y Servicios

Proyecto integrador para la materia **Gestion del Proceso de Desarrollo de Software**, listo para desplegarse en AWS EC2 con Docker, Docker Compose, Jenkins CI/CD, Nginx Reverse Proxy + Certbot HTTPS (DuckDNS) y MySQL 8.0 compartido.

## Problematica y Roles
Evita empalmes de horario por barbero y centraliza el control operativo diario de citas y servicios.

- **`SUPER_ADMIN`**: CRUD de Usuarios/Barberos (`/admin/users`), Servicios (`/admin/services`) y Sucursales/Horarios (`/admin/branches`), ademas de acceso a la agenda.
- **`EMPLEADO` (Recepcion / Barbero)**: Agenda citas validando en backend que no exista otra cita `PENDIENTE` para el mismo barbero en la misma fecha y hora (`409 Conflict`), filtra por fecha/estado y cambia estado a `COMPLETADA` o `CANCELADA` en un clic (`/appointments`).

### Credenciales semilla (creadas automaticamente por `DataInitializer`)
| Rol | Correo | Contrasena |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | `admin@barberia.com` | `Admin123*` |
| `EMPLEADO` | `empleado@barberia.com` | `Empleado123*` |
| `EMPLEADO` (barbero extra) | `carlos@barberia.com` | `Barbero123*` |

## Stack Tecnologico
- **Backend (`/backend`):** Java 21, Spring Boot 4.2, Spring Security (JWT + BCrypt + `@PreAuthorize`), Spring Data JPA, Bean Validation (`@Valid`), `@RestControllerAdvice`, MySQL 8.
- **Frontend (`/frontend`):** React 19, Vite 8, Bootstrap 5 + Bootstrap Icons, Axios, React Router DOM, PWA instalable (`vite-plugin-pwa`) con banner visual de modo `OFFLINE`.
- **DevOps / IaC:** `backend/Dockerfile`, `frontend/Dockerfile` + `frontend/nginx.conf`, `docker-compose.yml` (sin puertos expuestos al host), `.env.example`, `Jenkinsfile` y `nginx/barberia-proxy.conf`.

## Flujo de Ramas (Git)
```text
main (subida inicial, no se vuelve a tocar)
  └── develop ──[PR]──> test (despliegue test) ──[PR]──> prod (despliegue prod)
```

---

## Guia de Despliegue en EC2 + Jenkins (para el encargado de infraestructura)

### 1. Bases de datos en MySQL 8.0 compartido
Crear ambas bases de datos antes del primer pipeline:
```sql
CREATE DATABASE IF NOT EXISTS barberia_test_db;
CREATE DATABASE IF NOT EXISTS barberia_prod_db;
```

### 2. Credenciales requeridas en Jenkins (*Manage Jenkins → Credentials*)
No hay secretos hardcodeados en el repositorio. Crear estos IDs en Jenkins:
- `BARBERIA_DB_HOST` *(Secret text)*: nombre del contenedor MySQL en la red Docker (ej. `mysql`).
- `BARBERIA_DB_PORT` *(Secret text)*: `3306`.
- `BARBERIA_DB_CREDENTIALS` *(Username with password)*: usuario y contrasena de MySQL.
- `BARBERIA_JWT_SECRET` *(Secret text)*: clave secreta de minimo 32 caracteres.
- `BARBERIA_DOCKER_NETWORK` *(Secret text)*: nombre exacto de la red Docker compartida entre Nginx Reverse Proxy y MySQL.

*(Si el dominio DuckDNS cambia, ajustar `DOMAIN_URL` en la linea 10 de `Jenkinsfile`.)*

### 3. Configuracion de Nginx Reverse Proxy HTTPS
Incluir los bloques de [`nginx/barberia-proxy.conf`](nginx/barberia-proxy.conf) dentro del bloque `server { listen 443 ssl; ... }` del dominio y recargar Nginx:
- **Test:** `https://jassiel.duckdns.org/barberia-test/` y `https://jassiel.duckdns.org/barberia-test-api/`
- **Prod:** `https://jassiel.duckdns.org/barberia/` y `https://jassiel.duckdns.org/barberia-api/`

### 4. Despliegue por Pull Request
1. Crear PR **`develop` → `test`** y hacer merge (dispara pipeline `test`, levanta `barberia-test-backend` y `barberia-test-frontend` sin exponer puertos al host).
2. Verificar funcionamiento en `/barberia-test/`.
3. Crear PR **`test` → `prod`** y hacer merge (dispara pipeline `prod`, levanta `barberia-prod-backend` y `barberia-prod-frontend`).

## Ejecucion Local (Desarrollo)
- **Backend:** configurar MySQL local o variables `ENV_DB_*` y ejecutar `.\mvnw.cmd spring-boot:run` dentro de `/backend` (puerto `8080`).
- **Frontend:** dentro de `/frontend`, ejecutar `npm install` y `npm run dev` (puerto `5173`).
