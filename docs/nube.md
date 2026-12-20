# Arquitectura, Aprovisionamiento y Seguridad en la Nube (AWS Free Plan) — `juego-ingles`


## 1. Selección del Proveedor Cloud y Política de Costo Cero

Para el despliegue productivo de la aplicación Full-Stack se seleccionó **Amazon Web Services (AWS)** en la región **`us-east-2` (Estados Unidos — Ohio, Zona de Disponibilidad `us-east-2c`)**, operando bajo el esquema **AWS Free Plan**. A diferencia de cuentas tradicionales de pago por uso, el *Free Plan* garantiza por política de plataforma **facturación estricta de $0.00 USD**: la infraestructura consume exclusivamente de la bolsa promocional verificada de **120.00 USD en créditos gratuitos** (vigentes por 6 meses) sin posibilidad de cargos automáticos a tarjeta bancaria.

---

## 2. Inventario de Recursos IaaS Aprovisionados

| Servicio AWS | Identificador / Recurso | Especificación Técnica en Producción | Función Arquitectónica |
| :--- | :--- | :--- | :--- |
| **Amazon EC2** | `juego-ingles` (`i-01c14a1ed03a64f60`) | `t3.micro` (`2 vCPU`, `1 GiB RAM`), `Ubuntu Server 24.04 LTS` (`ami-09be70e589bddcef5`) + `2 GB Swap`. | Servidor anfitrión Linux para la ejecución aislada de contenedores Docker. |
| **Amazon EBS** | Volumen raíz SSD | `16 GiB` tipo `gp3` adjunto a la instancia EC2. | Persistencia del SO, imágenes de contenedores y volumen `datos_db` de PostgreSQL 17. |
| **Elastic IP** | `52.14.237.22` (`eipalloc-096cc90ef20c6d02f`) | IPv4 pública fija asociada (`eipassoc-07c375516913cfed2`). | Garantiza permanencia invariable de la URL pública HTTP ante reinicios. |
| **Security Group** | `juego-ingles-sg` | Firewall perimetral de estado (*stateful*) en VPC predeterminada. | Aplica principio de mínimo privilegio sobre tráfico HTTP (`80`) y SSH (`22`). |
| **Docker Compose** | `web`, `api`, `db` | Nginx Alpine (`:80`), Node.js 24 + Express 5 (`:3000`), PostgreSQL 17 (`:5432`). | Orquestación declarativa multicontenedor con red interna aislada. |

---

## 3. Topología de Despliegue Cloud

![Diagrama de Arquitectura Cloud AWS](./diagramas/04-arquitectura-nube-aws.png)

---

## 4. Seguridad en Capas, Gobernanza y Variables de Entorno

1. **Firewall Perimetral (`juego-ingles-sg`):**
   * **Tráfico Público de Aplicación (`TCP 80 - HTTP`):** Abierto a `0.0.0.0/0` únicamente hacia el contenedor `web` (**Nginx**), el cual sirve la SPA en React y opera como *Reverse Proxy* interno hacia `http://api:3000`.
   * **Administración Remota (`TCP 22 - SSH`):** Restringido exclusivamente a las direcciones IPv4 `/32` autorizadas del equipo administrador y protegido con llave criptográfica RSA (`juego-ingles.pem`), deshabilitando autenticación por contraseña.
   * **Aislamiento de Base de Datos y API:** Los puertos `3000` y `5432` no están expuestos a Internet.
2. **Gobernanza de Cuenta e Instancia:**
   * **Autenticación Multifactor (MFA TOTP):** Habilitada para la protección de acceso administrativo.
   * **Control Financiero (`AWS Budgets`):** Regla `alerta-10-usd-juego-ingles` configurada con umbral mensual de **10.00 USD** y alertas por correo electrónico.
   * **Protección contra Borrado (`Termination Protection`):** Habilitada sobre la instancia `i-01c14a1ed03a64f60` para evitar eliminaciones accidentales.
3. **Aislamiento de Secretos (`.env`):**
   Configurados únicamente dentro del servidor Ubuntu (`/home/ubuntu/juego-ingles/.env`, permisos `chmod 600`), excluidos del control de versiones. Variables declaradas (solo nombres):
   `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRETO`, `ADMIN_CORREO`, `ADMIN_CLAVE`.

---

## 5. Evidencias Operativas de Aprovisionamiento y Despliegue

### 5.1 Controles Preventivos de Seguridad (MFA) y Presupuesto (AWS Budgets)

![MFA Activo](./capturas/nube/07-aws-mfa-activo.png)

![Alerta de Presupuesto 10 USD](./capturas/nube/06-aws-budgets-10usd.png)

### 5.2 Instancia EC2 en Ejecución (`52.14.237.22`) y Security Group (`juego-ingles-sg`)

![Instancia EC2 Running](./capturas/nube/01-ec2-running.png)

![Reglas Security Group](./capturas/nube/02-security-group.png)

### 5.3 Orquestación Docker Compose y Verificación Pública de Salud

*(En proceso de captura tras ejecución de contenedores en `52.14.237.22`)*

![Contenedores Docker Activos](./capturas/nube/03-docker-compose-ps.png)

![Healthcheck API Salud](./capturas/nube/04-api-salud.png)

* **URL Pública de la Aplicación Web:** [http://52.14.237.22](http://52.14.237.22)
* **Endpoint Público de Verificación de Salud (`Healthcheck`):** [http://52.14.237.22/api/salud](http://52.14.237.22/api/salud)

---

## 6. Análisis Técnico de Costo Cero

| Recurso Aprovisionado | Especificación en `us-east-2` | Consumo Mensual Estimado | Mecanismo de Cobertura (Costo Real) |
| :--- | :--- | :--- | :--- |
| Cómputo EC2 | 1 instancia `t3.micro` encendida 24/7 | ~7.60 USD / mes | Créditos AWS Free Plan (**$0.00 USD**) |
| IP Pública Fija | 1 Elastic IP (`52.14.237.22`) asociada a EC2 | ~3.60 USD / mes | Créditos AWS Free Plan (**$0.00 USD**) |
| Almacenamiento EBS | Volumen SSD `gp3` de `16 GiB` | ~1.30 USD / mes | Créditos AWS Free Plan (**$0.00 USD**) |
| Transferencia de Red | Tráfico saliente (< 5 GB/mes) | 0.00 USD / mes | Nivel gratuito mensual AWS hasta 100 GB (**$0.00 USD**) |
| **Total Estimado** | **Operación Full-Stack continua** | **~12.50 USD / mes** | **Cubierto por $120.00 USD de crédito (~10.4% mensual) — Factura: $0.00 USD** |

![Créditos y Facturación Costo Cero](./capturas/nube/05-creditos-costo-cero.png)

### 6.1 Seguimiento Real de Consumo FinOps — Cierre Semana 2 (Corte: 20 de diciembre de 2026)

De acuerdo con el reporte exportado de **AWS Cost Explorer** (`2026-12-01` a `2026-12-20`) y el panel de facturación del **AWS Free Plan**, tras el aprovisionamiento y operación continua 24/7 de la infraestructura Full-Stack en `us-east-2`, el estado financiero auditado es el siguiente:

| Categoría en AWS Cost Explorer | Servicio Técnico Asociado | Consumo Bruto Acumulado (USD) | Participación (%) | Importe Facturado a Tarjeta |
| :--- | :--- | :---: | :---: | :---: |
| **EC2 - Instancias** | Instancia `t3.micro` (`juego-ingles`, Ubuntu 24.04) | $0.9984 USD | 60.47% | **$0.00 USD** (Cubierto por créditos) |
| **Amazon VPC** | Dirección IPv4 Pública Elástica (`52.14.237.22`) | $0.4888 USD | 29.60% | **$0.00 USD** (Cubierto por créditos) |
| **EC2 - Otros** | Volumen SSD Amazon EBS `gp3` (`16 GiB`) | $0.1617 USD | 9.79% | **$0.00 USD** (Cubierto por créditos) |
| **Servicios Auxiliares AWS** | Trazas menores de validación (`S3` / `KMS` / otros) | $0.0022 USD | 0.14% | **$0.00 USD** (Cubierto por créditos) |
| **Total Corte Dic 20, 2026** | **Créditos restantes: $118.21 USD (171 días vigentes)** | **$1.6512 USD** | **100.00%** | **$0.00 USD (Política Costo Cero)** |

![Control Semanal de Créditos y Saldo $0.00 - Domingo 20](./capturas/nube/08-creditos-semana2-dom20.png)

![Desglose de Consumo por Servicio en AWS Cost Explorer](./capturas/nube/08b-cost-explorer-desglose-dom20.png)
