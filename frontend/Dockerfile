# Etapa 1: Build de producción con Node 22 y Vite (PWA)
FROM node:22-alpine AS builder
WORKDIR /app

# Vacío = la SPA llama a /api en su mismo origen (https://barberia.<dominio>/api/...)
ARG VITE_API_URL=""
ARG VITE_BASE_PATH=/
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Etapa 2: Nginx interno (solo se publica en 127.0.0.1 del host)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]
