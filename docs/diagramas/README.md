# Diagramas de Arquitectura y Modelo de Datos — `juego-ingles`

## Diagramas en `docs/diagramas/`

| Archivo | Diagrama | Alcance Técnico |
| :--- | :--- | :--- |
| `01-contexto-c4.png` | Contexto del Sistema (C4 Nivel 1) | Actores (Estudiante y Administrador) e interacción HTTP con la aplicación web `juego-ingles`. |
| `02-contenedores-c4.png` | Contenedores y Desacoplamiento (C4 Nivel 2) | Cliente web responsivo y contenedores `web`, `api` y `db` con Docker Compose. |
| `03-mer-base-datos.png` | Modelo Entidad-Relación (MER) | Tablas `usuarios`, `niveles`, `ejercicios`, `progreso` y `lecciones`, relaciones y reglas de borrado. |
| `04-arquitectura-nube-aws.png` | Arquitectura en la Nube (AWS) | Topología en la nube con `Elastic IP`, `Security Group` (puertos `80` y `22`), `EC2 t3.micro` y volumen `EBS gp3` (`16 GiB`). |

---

## 1. Contexto del Sistema (C4 Nivel 1)
![Diagrama de Contexto C4](./01-contexto-c4.png)

## 2. Contenedores y Desacoplamiento (C4 Nivel 2)
![Diagrama de Contenedores C4](./02-contenedores-c4.png)

## 3. Modelo Entidad-Relación (MER)
![Modelo Entidad-Relación](./03-mer-base-datos.png)

## 4. Arquitectura en la Nube (AWS)
![Arquitectura en la Nube AWS](./04-arquitectura-nube-aws.png)
