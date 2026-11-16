---
tipo: contexto
tags: [proyecto, contexto]
---
# Sistema de Legajos para el Ascenso y Ratificación Docente en la Universidad Nacional de Piura

Sistema web orientado a centralizar la documentación del legajo docente y respaldar su revisión, validación y evaluación en procesos de ratificación y promoción en la Universidad Nacional de Piura (UNP), con trazabilidad entre evidencias, puntajes, observaciones, informes y decisiones.

Perfiles de aplicación: **Docente**, **Comisión de Evaluación** y **Administrador**.

## Navegación

- [[01-Contexto/Normativa del proceso]]
- [[01-Contexto/Tabla_de_Calificaciones]]
- [[02-Análisis/Procesos del negocio]]
- [[02-Análisis/Requisitos/Catálogo de requisitos]]

## Objetivos del sistema

**Objetivo general.** Diseñar y desarrollar un sistema web para centralizar y validar documentación académica y laboral, automatizar el cálculo de puntajes conforme al reglamento y facilitar la consulta y trazabilidad mediante una arquitectura modular y segura.

**Objetivos específicos:**
1. Modelar en PostgreSQL entidades, atributos, relaciones y restricciones del legajo, la tabla de calificaciones y el proceso (`backend/migrations/`).
2. Diseñar módulos de carga, validación y calificación con interfaces adaptadas a los tres perfiles (`frontend/`).
3. Implementar carga de evidencias versionadas, validación documental y cálculo automático sujeto a reglas y topes (`backend/`).
4. Garantizar trazabilidad de auditoría, control de acceso por rol y asignación, y generación de actas/informes de evaluación.

## Contexto normativo (`docs/Reglamento.pdf`)

El ámbito abarca docentes ordinarios de las facultades y departamentos académicos de la UNP: auxiliares (3 años), asociados (5 años) y principales (7 años) para ratificación; auxiliares y asociados para promoción a la categoría inmediata superior (arts. 1–4 y 16). Ambos procesos evalúan sobre un máximo de **100 puntos** y exigen un mínimo aprobatorio de **55 puntos sin redondeo** (art. 18).

| Hecho normativo | Sustento |
| --- | --- |
| Once rubros evaluables y exclusión de tiempo de servicio y carga lectiva como puntaje propio | Art. 14, p. 5 |
| Topes, exclusiones, bonificaciones y condiciones temporales por rubro/subrubro | Tabla, pp. 8–10; [[01-Contexto/Tabla_de_Calificaciones]] |
| Docente actualiza legajo; presidente lo solicita a RR. HH.; comisión revisa y otorga subsanación (3 días hábiles) | Arts. 13.b–d y 15 |
| Evaluación documental, clase magistral y entrevista, acta suscrita, publicación e informe al Consejo de Facultad | Arts. 11–13 |
| Promoción exige ratificación previa, grado presencial, investigaciones, vacante financiada y registro MEF | Arts. 2, 5–6 y 19 |
| Reclamaciones ante comisión (24 h) e impugnaciones ante Consejo de Facultad y Consejo Universitario | Arts. 11.c y 20 |

## Módulos del sistema

| Módulo | Funciones principales | Requisitos |
| --- | --- | --- |
| Gestión de legajos | Registro de méritos y versiones documentales, postulación a convocatoria, presentación por rubro/ítem y subsanación | `RF01`–`RF08` |
| Validación de documentos | Consulta de legajos asignados, verificación de evidencias, aprobación/observación/rechazo y revisión de subsanaciones | `RF08`–`RF10` |
| Evaluación y calificación | Cálculo por rubro (`sp_calcular_puntaje_rubro`), registro de clase magistral y entrevista, verificación de mínimo (55), cierre con acta e informes | `RF11`–`RF15` |
| Administración | Usuarios y roles, docentes, facultades, departamentos, tipos de documento, tablas de calificación y convocatorias/comisiones | `RF16`–`RF19` |
| Consulta y auditoría | Seguimiento de estado del expediente, consulta de resultados publicados y bitácora de actividad (`app.Auditoria`) | `RF07`, `RF15`, `RF18`–`RF19` |

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:17:00-05:00
