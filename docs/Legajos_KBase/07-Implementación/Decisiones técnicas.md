# Decisiones técnicas

> [!note] En análisis
> Evitar asumir una arquitectura definitiva antes de consolidar los requisitos.

| Aspecto | Alternativa considerada | Decisión | Justificación |
| --- | --- | --- | --- |
| Aplicación | Web | Frontend React + TypeScript + Tailwind + CSS implementado | Interfaz existente del repositorio |
| Base de datos | PostgreSQL | Por validar | |
| Almacenamiento documental | Por definir | Pendiente | |
| Autenticación | Adaptador de sesión | CU00 simulado implementado; servidor pendiente | Alcance de interfaz confirmado por el usuario |
| Despliegue | Por definir | Pendiente | |

## Frontend de demostración — 15/10/2026

Se implementó React/TypeScript con navegación por tareas y un único conjunto de datos simulados persistido por navegador. La sesión usa un adaptador intercambiable; el login de servidor sigue pendiente. El cálculo consume la versión de tabla vinculada a la convocatoria y las decisiones documentales conservan versión e historial.

- [[07-Implementación/Frontend funcional con datos simulados|Arquitectura, cobertura funcional, escenarios y pruebas]].
- [[07-Implementación/Preparación de autenticación|Contrato de sesión e integración futura del login]].

El informe `.typ` recoge Rust con Axum y SQLx, y PostgreSQL, como arquitectura prevista (RNF20). El backend aún es un marcador: se distingue tecnología propuesta de implementación existente. No se implementan proveedor de identidad, transporte ni despliegue institucional.
