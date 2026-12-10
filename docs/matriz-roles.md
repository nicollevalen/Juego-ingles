# Matriz de Roles, Responsabilidades y Trazabilidad — Proyecto ACA `juego-ingles`

**Institución:** Corporación Unificada Nacional de Educación Superior (CUN)  
**Asignatura:** Ingeniería Web — Actividad de Conocimiento Aplicado (ACA)  
**Docente:** Pedro Daniel Ospina Arias  
**Repositorio Oficial:** `https://github.com/nicollevalen/Juego-ingles`

---

## 1. Distribución Equitativa de Roles de Ingeniería

El equipo distribuye equitativamente las responsabilidades técnicas sobre una arquitectura Full-Stack desacoplada (React + Node.js/Express + PostgreSQL) contenerizada con Docker Compose en Amazon Web Services (AWS Free Plan):

| Código / Rol | Integrante | Usuario GitHub | Responsabilidades Técnicas Principales | Artefactos y Entregables | Evidencia de Trazabilidad en Git | Ponderación Rúbrica |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A — Arquitectura, Cloud & Documentación** | **Stephanie** | `@marzul02` | Definición del caso de negocio y requerimientos (RF/RNF), modelado arquitectónico (C4 Contexto, C4 Contenedores, MER y Topología Cloud AWS), administración y seguridad de cuenta AWS (`us-east-1`, MFA, AWS Budgets, EC2, Security Groups, Elastic IP), análisis de Costo Cero y consolidación del Informe Técnico Final. | `docs/requerimientos.md`, `docs/matriz-roles.md`, `docs/nube.md`, `docs/diagramas/` (`.drawio` y `.png`), `docs/informe-final.pdf`. | Commits individuales de `@marzul02` en `docs/` + Evidencias de consola AWS + Sustentación 0:00–1:00 en Video Pitch. | **20% Cloud** (con P1) + **10% Doc.** |
| **P1 — Ingeniería Backend, BD & DevOps** | **Nicoll** | `@nicollevalen` | Diseño físico relacional en PostgreSQL (`schema.sql`), desarrollo de API RESTful en Node.js + Express 5 (16 endpoints), seguridad JWT/bcryptjs/Helmet, validación Zod, motor de reglas anti-trampas en servidor, carga semilla (`seed.js`), 10 pruebas automatizadas (Jest + Supertest) y orquestación `docker-compose.yml`. | `backend/`, `docs/api.md`, `docker-compose.yml`, `README.md`. | Commits individuales de `@nicollevalen` en `backend/` + Ejecución `npm test` (10 passed) + Despliegue SSH/Docker en EC2. | **20% Backend** + **20% Cloud** (con A) |
| **P2 — Ingeniería Frontend & UX/UI** | **Michel** | `@michelsanchezi` | Construcción de SPA reactiva con React + Vite + Tailwind CSS, implementación de 7 vistas dinámicas integradas con la API REST, validación de formularios en cliente, diseño responsivo Mobile-First (`375px`, `768px`, `1366px`), máquina de 6 estados de mascota original, micro-animaciones accesibles y configuración `Dockerfile` + `nginx.conf`. | `frontend/` (`src/`, `Dockerfile`, `nginx.conf`). | Commits individuales de `@michelsanchezi` en `frontend/` + Resolución de Issues UI + Demo en vivo Cloud (1:00–2:30). | **20% Frontend** |
| **B — Aseguramiento de Calidad (QA), Datos & Video** | **Brayan** | `@brayanherr999` | Estructuración del banco inicial de datos (`75 ejercicios` validados en CSV), diseño y ejecución de la Matriz de Casos de Prueba, automatización de suite API Testing en Postman (32 peticiones con aserciones), validación funcional/responsiva/cloud, gestión de Issues y producción del Video Pitch. | `datos/ejercicios.csv`, `pruebas/matriz-pruebas.xlsx` y `.pdf`, `pruebas/postman-coleccion.json`, `pruebas/capturas/`, `pruebas/guion-video.md`. | Commits individuales de `@brayanherr999` en `datos/` y `pruebas/` + Apertura/verificación de Issues + Postman Runner en vivo. | **15% QA** + **15% Video** |

---

## 2. Acuerdos de Gobernanza, Seguridad y Control de Versiones

1. **Trazabilidad Individual:** Cada integrante realiza commits desde su propia cuenta autenticada en GitHub (`Insights -> Contributors`).
2. **Gestión Segura de Secretos:** Queda prohibido almacenar archivos `.env`, llaves privadas `.pem`, tokens o contraseñas en el repositorio. La configuración sensible reside exclusivamente en variables de entorno del servidor EC2.
3. **Contrato de Interfaz Único:** Toda comunicación entre Frontend, Backend y QA se rige por la especificación documentada en `docs/api.md`.
4. **Flujo Formal de Calidad:** Todo defecto detectado durante las pruebas de integración, funcionales o responsivas se gestiona mediante *Issues* etiquetados en GitHub asignados al responsable del módulo correspondiente.
