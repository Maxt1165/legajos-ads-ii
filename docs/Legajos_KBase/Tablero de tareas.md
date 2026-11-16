# Tablero de tareas

## 1. Pendientes normativos

- [ ] Confirmar vigencia oficial de `docs/Reglamento.pdf` y posibles modificatorias posteriores.
- [ ] Resolver relación entre plazos de informe: arts. 11.b y 13.f (`DN-01`).
- [ ] Validar reclamaciones, cómputo de días y efecto de subsanación en sesión (`DN-02` a `DN-05`).
- [ ] Precisar intervalos superpuestos y escalas de puntuación en [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento]].

## 2. Pendientes de backend y base de datos (`backend/`)

- [ ] Agregar columna de abreviatura en `app.DepartamentoAcademico` (`backend/migrations/1_tablas.sql` y `backend/src/api/resources.rs`).
- [ ] Normalizar historial y versionado de `app.TablaCalificaciones` (fechas de creación/actualización y clonado de tabla con rubros, subrubros e ítems al actualizar una versión).
- [ ] Ampliar `GET /api/actividad` (`backend/src/api/procedures.rs`) para incluir nombre de usuario, detalles de operación (`antes`/`despues` sin hashes sensibles) y filtros de búsqueda (`q`, usuario, tipo de operación, rango de fechas).

## 3. Pendientes de frontend (`frontend/`)

- [ ] Ajustar alineación de campos de contraseña, barra de búsqueda/filtros compacta y visibilidad del botón de cerrar sesión en Usuarios y Roles.
- [ ] Implementar pestañas y vistas modales en Docentes y Organización (`Docentes`, `Tipo de Documento`, `Departamentos`, `Facultades`).
- [ ] Implementar pestañas en Convocatorias (`Convocatorias`, `Comisiones`, `Miembros de Comisión`, `Asignaciones`).
- [ ] Reestructurar Tabla de Calificaciones en dos pestañas (`Tabla actual` con selección por defecto de la última versión y `Gestionar tablas`).
- [ ] Rediseñar la vista de Actividad como tabla con buscador y modal de detalle.

Detalle técnico de los puntos 2 y 3 en [[06-Avances/Correciones al 16-11-2026]].

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:15:30-05:00
