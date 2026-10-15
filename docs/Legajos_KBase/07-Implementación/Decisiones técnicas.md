# Decisiones técnicas

> [!note] En análisis
> Evitar asumir una arquitectura definitiva antes de consolidar los requisitos.

| Aspecto | Alternativa considerada | Decisión | Justificación |
| --- | --- | --- | --- |
| Aplicación | Web | Pendiente | |
| Base de datos | PostgreSQL | Por validar | |
| Almacenamiento documental | Por definir | Pendiente | |
| Autenticación | Por definir | Pendiente | |
| Despliegue | Por definir | Pendiente | |

## Frontend de demostración — 15/10/2026

Se implementó React/TypeScript con navegación por tareas y un único conjunto de datos simulados persistido por navegador. La sesión usa un adaptador intercambiable; el login de servidor sigue pendiente. El cálculo consume la versión de tabla vinculada a la convocatoria y las decisiones documentales conservan versión e historial.

- [[07-Implementación/Frontend funcional con datos simulados|Arquitectura, cobertura funcional, escenarios y pruebas]].
- [[07-Implementación/Preparación de autenticación|Contrato de sesión e integración futura del login]].

Estas decisiones describen el frontend local; no fijan base de datos, proveedor de identidad, transporte ni despliegue institucional.
