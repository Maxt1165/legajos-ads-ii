# Decisiones técnicas

Arquitectura implementada en tres capas conforme a [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos no funcionales]] (`RNF20`).

| Capa | Tecnología | Referencias en el repositorio |
| --- | --- | --- |
| Presentación | React 19 + TypeScript + Vite + CSS semántico | `frontend/`, `frontend/AGENTS.md`, [[04-Implementación/Interfaces/Identidad visual]] |
| Lógica de negocio y API | Rust + Axum + SQLx + Argon2 | `backend/`, `backend/INSTRUCCIONES_BACKEND.md`, `backend/API.md` |
| Persistencia | PostgreSQL (esquema `app`, triggers y procedimientos) | `backend/migrations/1_tablas.sql` a `5_procedimientos_almacenados.sql`, [[02-Análisis/Base de datos/Modelo de Base de Datos]] |

## Estado de implementación

1. **Autenticación y sesiones (`CU00`):** implementada mediante cookies HTTP-only (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`) y registro de sesiones en `app.SesionUsuario`.
2. **Administración (`CU12`–`CU14`):** gestión de usuarios y roles (`/api/admin/usuarios`), catálogos organizacionales (`docentes`, `facultades`, `departamentos`, `tipos-documento`), tablas de calificación (`/api/tablas/{id}/catalogo`) y procesos (`convocatorias`, `comisiones`, `miembros-comision`, `asignaciones-comision`).
3. **Legajos y evaluación (`CU01`–`CU11`):** registro de legajo completo (`sp_registrar_legajo_completo`), validación documental, calificación por rubro (`sp_calcular_puntaje_rubro`), recálculo (`sp_recalcular_total_evaluacion`), cierre con acta (`sp_cerrar_evaluacion_con_acta`) y consulta de resultados (`sp_obtener_resultados_docente`).
4. **Auditoría (`RF19`):** trazabilidad transaccional en `app.Auditoria` mediante `sp_auditar_operacion` y consulta en `GET /api/actividad`.
5. **Limitación actual de archivos:** `app.VersionDocumento` registra metadatos y rutas (`nombreArchivo`, `rutaArchivo`); no se almacena contenido binario ni base64 en PostgreSQL.

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:15:30-05:00
