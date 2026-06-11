# === FASE 1: Compilación (Build) ===
FROM node:18-alpine AS build
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
RUN npm install

# Copiar el código fuente y compilar
COPY . .
RUN npm run build

# === FASE 2: Ejecución Lígera (Production) ===
FROM nginx:alpine

# Aplicar Principio de Mínimo Privilegio: configurar directorios para usuario no-root
RUN touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid /var/cache/nginx /var/log/nginx /usr/share/nginx/html

# ✅ CORREGIDO: Se copia en conf.d/default.conf para que no rompa la estructura maestra de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar el resultado de la Fase 1 (la carpeta dist compilada) al Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Cambiar al usuario sin privilegios 'nginx' antes de levantar el servicio
USER nginx

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]