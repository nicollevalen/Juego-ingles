# Juego para aprender inglés

Aplicación web tipo juego para aprender inglés por niveles, con ejercicios de escoger y de armar frases.
El estudiante gana XP, pierde vidas al equivocarse y desbloquea niveles a medida que avanza.

**App en AWS:**  http://52.14.237.22

## Cómo correrla en un computador

    cd backend
    npm install

Crear el archivo .env en backend/, guiándose de .env.example:

    PORT=3000
    DATABASE_URL=postgres://postgres:TU_CLAVE_DE_POSTGRES@localhost:5432/juego_ingles
    JWT_SECRETO=pega-aqui-un-texto-largo-al-azar
    CORS_ORIGEN=http://localhost:5173
    ADMIN_CORREO=admin@juego.local
    ADMIN_CLAVE=una-clave-de-12-o-mas

    npm run db:crear
    npm run seed
    npm run dev

## Cómo correr las pruebas

    cd backend
    npm test

## Quién hizo qué

- **Nicoll:** Backend y base de datos con Node.js, Express y PostgreSQL, autenticación, lógica de la lección, seed, pruebas unitarias y Docker.
- **Michel:** Frontend con React, Vite y Tailwind CSS.
- **Brayan:** Datos de los ejercicios y pruebas de la API en Postman.
- **Stephanie:** Diagramas, informe y despliegue en AWS junto a Nicoll.