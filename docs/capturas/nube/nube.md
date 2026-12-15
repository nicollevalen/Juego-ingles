### Gobernanza Preventiva de Identidad (IAM) y Control Financiero (FinOps)

Previo al aprovisionamiento de recursos de cómputo en Amazon EC2, se establecieron tres controles preventivos de seguridad y facturación cero sobre la cuenta `juego-ingles-cun`:

1. **Autenticación Multifactor (MFA TOTP):** Asociación de dispositivo virtual basado en algoritmo *Time-based One-Time Password* (TOTP) sobre las credenciales de administración, mitigando riesgos de acceso no autorizado a la consola de infraestructura.
2. **Monitoreo Presupuestario Automatizado (`AWS Budgets`):** Configuración de la regla `alerta-10-usd-juego-ingles` bajo plantilla de presupuesto mensual de costos fijada en **10.00 USD** (inferior al crédito promocional inicial de **100.00 USD** del *AWS Free Plan*), con notificaciones proactivas por correo electrónico al equipo ante desviaciones de consumo.
3. **Auditoría Periódica de Créditos (`Billing and Cost Management`):** Verificación del estado activo del *Free Plan* con importe facturable de **$0.00 USD**, garantizando operación 100% gratuita durante todo el ciclo de vida académico del proyecto.
