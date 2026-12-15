# Frontend: se compila con Node y se sirve con nginx (que además le pasa /api al backend).
# Paso 1: compilar React (npm run build deja la app lista en /app/dist)
FROM node:24-alpine AS construir
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# La dirección de la API queda "horneada" en la compilación; en AWS es /api (mismo servidor)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Paso 2: solo nginx con los archivos compilados (sin Node ni node_modules)
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construir /app/dist /usr/share/nginx/html
