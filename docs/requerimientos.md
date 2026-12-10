# Caso de Negocio y Especificación de Requerimientos — `juego-ingles`


## 1. Caso de Negocio y Alcance

### 1.1 Planteamiento del Problema
El aprendizaje de inglés en nivel básico requiere práctica corta, constante y con retroalimentación inmediata. Los métodos tradicionales basados en libros o formularios estáticos no ofrecen esa interacción diaria, lo que ocasiona desmotivación y abandono temprano. A su vez, los docentes necesitan administrar niveles y bancos de ejercicios desde una interfaz web sin modificar el código fuente.

### 1.2 Propuesta de Solución
Aplicación web educativa gratuita y gamificada con arquitectura Full-Stack desacoplada (`React + Vite + Tailwind CSS` en Frontend, `Node.js + Express` en Backend y `PostgreSQL` en persistencia), desplegada con `Docker Compose` en **Amazon Web Services (AWS Free Plan)** bajo política estricta de **Costo Cero**. Incorpora micro-lecciones aleatorias, sistema de vidas, puntos de experiencia (XP), desbloqueo progresivo de niveles y una mascota original interactiva.

### 1.3 Usuarios y Roles del Sistema
* **Estudiante (`rol: "estudiante"`):** Se registra autónomamente, inicia sesión, consulta su mapa de niveles, resuelve lecciones interactivas, acumula XP y conserva su avance sincronizado en el servidor.
* **Administrador (`rol: "administrador"`):** Usuario docente preconfigurado desde la carga inicial (*seed*) que accede directamente al panel administrativo para gestionar el CRUD completo de niveles y ejercicios.

### 1.4 Alcance Funcional y Exclusiones
* **Alcance incluido (MVP):** Nivel básico con 5 módulos temáticos iniciales (*Saludos y presentaciones, Números, Colores, Familia y Verbo to be*), 75 ejercicios iniciales y 2 mecánicas de resolución (*Escoge la respuesta* y *Arma la frase*).
* **Fuera de esta versión (Trabajo Futuro):** Rachas diarias, ranking entre estudiantes, medallas, audio/pronunciación, niveles intermedio/avanzado, recarga de vidas por tiempo, recuperación de contraseña por correo, ejercicios de emparejar columnas y analítica individual de estudiantes para el administrador.

---

## 2. Requerimientos Funcionales (RF)

| Código | Requerimiento Funcional | Validación / Contrato API (`docs/api.md`) |
| :--- | :--- | :--- |
| **RF-01** | El estudiante se registra con nombre (2 a 80 caracteres), correo electrónico único válido y contraseña de 8 a 72 caracteres (con confirmación en cliente). | `POST /api/auth/registro` (`201`, `400`, `409`) |
| **RF-02** | El usuario inicia y cierra sesión con correo y contraseña recibiendo un token JWT válido por 8 horas; ante credenciales erróneas recibe un mensaje genérico sin revelar cuál dato falló. | `POST /api/auth/login` (`200`, `400`, `401`) |
| **RF-03** | Existen dos roles estrictos (`estudiante` y `administrador`); el sistema bloquea el acceso de estudiantes al panel administrativo y restringe a los administradores de iniciar lecciones de juego. | Control de rutas UI y `403 Forbidden` |
| **RF-04** | El estudiante visualiza un mapa de niveles ordenados con su estado calculado dinámicamente (`superado`, `abierto`, `bloqueado`), su barra de avance (`xp / metaXp`) y su `xpTotal`. | `GET /api/progreso` y `GET /api/niveles` (`200`) |
| **RF-05** | Al abrir un nivel habilitado, el sistema genera una lección con 10 ejercicios aleatorios del nivel (o todos si tiene menos de 10), ocultando niveles vacíos (`totalEjercicios: 0`) al estudiante. | `POST /api/lecciones` (`201`, `403`, `404`) |
| **RF-06** | El ejercicio tipo **`escoger`** presenta un enunciado y 4 opciones enviadas en orden aleatorio, donde el estudiante selecciona el texto de una única respuesta válida. | Validación de opción exacta en servidor |
| **RF-07** | El ejercicio tipo **`armar`** muestra una frase en español y fichas desordenadas en inglés (palabras de la frase correcta más 0 a 2 palabras de relleno), evaluando el orden exacto sin distinguir mayúsculas, signos ni espacios extra. | Normalización y comparación en servidor |
| **RF-08** | Cada lección inicia con 3 vidas; cada error resta 1 vida y revela `respuestaCorrecta`. Si las vidas llegan a `0`, la lección termina inmediatamente con `0 XP`. | `POST /api/lecciones/:id/respuestas` (`200`) |
| **RF-09** | Cada acierto otorga `10 XP`, acreditados únicamente cuando la lección finaliza conservando al menos 1 vida (`vidas > 0`); salir a mitad descarta la lección sin sumar XP. | Objeto `final.xpGanado` al concluir lección |
| **RF-10** | Cuando el XP acumulado del estudiante en un nivel iguala o supera `metaXp` (150 XP inicial), el nivel pasa a `superado` y desbloquea automáticamente el siguiente nivel con ejercicios. | `final.nivelSuperado` y `final.nivelDesbloqueado` |
| **RF-11** | Un componente único de mascota original reacciona visualmente en 6 estados según la interacción: `saluda`, `normal`, `feliz`, `triste`, `muy_triste` y `celebra`. | Máquina de estados en Frontend (`Mascota.jsx`) |
| **RF-12** | Al finalizar la lección, el sistema presenta una pantalla de resultados con aciertos logrados, XP ganado, estado de vidas y avisos de nivel superado o desbloqueado. | Vista `Resultado.jsx` alimentada por `final` |
| **RF-13** | El administrador gestiona el CRUD completo de niveles (nombre de 1 a 60 caracteres, descripción hasta 200 caracteres, orden entero positivo único y `metaXp > 0`). | `GET`, `POST`, `PUT`, `DELETE` en `/api/niveles` |
| **RF-14** | El administrador gestiona el CRUD completo de ejercicios (`escoger` con 4 opciones sin repetir; `armar` con mínimo 2 palabras y máximo 2 de relleno), incluyendo moverlos de nivel cambiando `nivelId`. | `GET`, `POST`, `PUT`, `DELETE` en `/api/ejercicios` |
| **RF-15** | El sistema impide eliminar cualquier nivel que tenga ejercicios registrados, respondiendo con conflicto controlado hasta que sus ejercicios sean borrados o movidos. | `DELETE /api/niveles/:id` (`409 Conflict`) |
| **RF-16** | El sistema arranca con una carga inicial automatizada (*seed*) de 5 niveles básicos, 75 ejercicios validados desde archivo CSV y la cuenta del administrador. | Script idempotente `npm run seed` |
| **RF-17** | El progreso de XP por nivel de cada estudiante se almacena de forma persistente en PostgreSQL, permitiendo retomar el avance exacto desde cualquier navegador o dispositivo. | Persistencia relacional en tabla `progreso` |

---

## 3. Requerimientos No Funcionales (RNF)

| Código | Categoría | Especificación Técnica Verificable |
| :--- | :--- | :--- |
| **RNF-01** | **Diseño Responsivo** | Adaptabilidad *Mobile-First* sin desplazamiento horizontal en viewports de celular (`375 px`), tableta (`768 px`) y computador (`1366 px`). |
| **RNF-02** | **Seguridad Web** | Contraseñas cifradas con `bcryptjs`, autenticación Bearer JWT (`8h`), cabeceras HTTP seguras (`Helmet`), validación en cliente y servidor (`Zod`) y consultas SQL parametrizadas contra inyección SQL. |
| **RNF-03** | **Integridad Anti-Trampas** | El endpoint `POST /api/lecciones` nunca envía `correcta` ni `fraseCorrecta` al navegador; el servidor controla el orden de respuesta (`400` / `409` ante reenvíos) y calcula el XP. |
| **RNF-04** | **Usabilidad** | Mensajes de error homologados en español claro (`{ "error": "..." }`), botones táctiles de mínimo `44 px` y tiempos de respuesta de API inferiores a `1000 ms`. |
| **RNF-05** | **Accesibilidad** | Retroalimentación visual mediante color más iconografía explícita (`✓` y `✗`), roles ARIA y soporte automático para `@media (prefers-reduced-motion: reduce)`. |
| **RNF-06** | **Nube Costo Cero** | Despliegue en **AWS EC2 (`us-east-1`)** bajo modalidad **Free Plan** ($100 USD en créditos sin cargos automáticos), resguardado con MFA en usuario raíz y alerta de presupuesto en **AWS Budgets** (`10 USD`). |
| **RNF-07** | **Mantenibilidad** | Separación estricta de capas (`frontend/` y `backend/`), trazabilidad de commits individuales en GitHub público y contrato de endpoints centralizado en `docs/api.md`. |
| **RNF-08** | **Portabilidad** | Despliegue reproducible mediante **Docker Compose** (`web` Nginx + React, `api` Node.js/Express y `db` PostgreSQL 17), exponiendo únicamente el puerto TCP `80` al exterior. |
