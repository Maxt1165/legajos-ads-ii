# Decisiones técnicas

> [!note] Arquitectura prevista en el informe
> `docs/InformeADS_II_Entrega_02.typ` propone tres capas (RNF20). La propuesta no acredita que el servidor, la base de datos o el despliegue institucional ya estén operativos.

| Aspecto | Alternativa considerada | Decisión | Justificación |
| --- | --- | --- | --- |
| Aplicación | Web | Frontend React + TypeScript + Tailwind + CSS implementado; aplicación web completa prevista | Interfaz existente y «Presentación del Proyecto» del informe |
| Lógica de negocio | Rust, Axum y SQLx | Propuesta del informe; backend pendiente | RNF20, validación documental y cálculo de puntajes |
| Base de datos | PostgreSQL | Propuesta del informe; persistencia de servidor pendiente | Datos de docentes, legajos, evaluaciones, puntajes e historial |
| Almacenamiento documental | Por definir | Pendiente | |
| Autenticación | Adaptador de sesión | CU00 simulado implementado; servidor pendiente | Alcance de interfaz confirmado por el usuario |
| Despliegue | Entorno web institucional | Objetivo del informe; pendiente | Evaluar seguridad, disponibilidad y concurrencia antes de desplegar |

## Capas propuestas y estado

1. **Presentación:** React, con vistas para docente, comisión y administrador; el frontend de demostración usa TypeScript, Tailwind y datos locales.
2. **Servicios:** Rust con Axum para solicitudes, reglas de negocio, validación documental y cálculo; SQLx para acceso a datos. Esta capa figura en el informe como desarrollo previsto.
3. **Persistencia:** PostgreSQL para docentes, legajos, evaluaciones, puntajes e historial. El prototipo actual conserva datos en el navegador; no equivale a la persistencia institucional prevista.

La validación automática contra bases internas o estatales aparece como ampliación posible. Requiere estudiar acceso, acuerdos y viabilidad; la verificación manual sigue en el alcance inicial del informe.

## Frontend de demostración — 15/10/2026

Se implementó React/TypeScript con navegación por tareas y un único conjunto de datos simulados persistido por navegador. La sesión usa un adaptador intercambiable; el login de servidor sigue pendiente. El cálculo consume la versión de tabla vinculada a la convocatoria y las decisiones documentales conservan versión e historial.

- [[04-Implementación/Frontend funcional con datos simulados|Arquitectura, cobertura funcional, escenarios y pruebas]].
- [[04-Implementación/Preparación de autenticación|Contrato de sesión e integración futura del login]].

El backend aún es un marcador. No se implementan proveedor de identidad, transporte ni despliegue institucional. Los requisitos de calidad vigentes RNF01–RNF21 están en [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos no funcionales]].
