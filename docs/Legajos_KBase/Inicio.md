---
tags: [proyecto, inicio]
---
# Sistema de Legajos — UNP

> [!info] Proyecto académico
> Análisis y Diseño de Sistemas. Caso: ratificación y promoción docente de la Universidad Nacional de Piura. Fuente normativa en `docs/Reglamento.pdf`.

## 1. Contexto y normativa

- [[01-Contexto/Descripción del proyecto]]: objetivos, perfiles y alcance funcional.
- [[01-Contexto/Normativa del proceso]]: artículos, plazos, reglas de negocio (`RN-01` a `RN-42`) y dudas normativas (`DN-01` a `DN-28`).
- [[01-Contexto/Tabla_de_Calificaciones]]: catálogo de 11 rubros, subrubros, ítems, topes y bonificaciones.

## 2. Análisis y base de datos

- [[02-Análisis/Procesos del negocio]]: etapas del procedimiento (art. 13), actores normativos y estados del expediente.
- [[02-Análisis/Requisitos/Catálogo de requisitos]]: requisitos funcionales (`RF01`–`RF19`), propuestos (`RDN-01`–`RDN-18`), no funcionales (`RNF01`–`RNF21`) y matriz de trazabilidad.
- [[02-Análisis/Base de datos/Modelo de Base de Datos]]: especificación de las 32 entidades y 1 enumeración en PostgreSQL (`backend/migrations/`).

## 3. Diseño UML

- [[03-Diseño UML/Índice de diagramas]]: inventario de diagramas en `docs/Diagramas/` y catálogo de casos de uso `CU00`–`CU14`.
- [[03-Diseño UML/Casos de uso/Casos de uso by MaxAl]]: alcance operativo del equipo para evaluación, informes y consulta.

## 4. Implementación y avances

- [[04-Implementación/Decisiones técnicas]]: arquitectura de tres capas (React/TS, Rust/Axum/SQLx y PostgreSQL esquema `app`), contratos en `backend/API.md` y `backend/INSTRUCCIONES_BACKEND.md`.
- [[04-Implementación/Interfaces/Identidad visual]]: tokens semánticos (`frontend/src/styles/tokens.css`), componentes compartidos (`frontend/src/components/ui`) y criterios de accesibilidad (`frontend/AGENTS.md`).
- [[06-Avances/Correciones al 16-11-2026]]: revisión de ajustes de interfaz y requerimientos de backend/BD.
- [[Tablero de tareas]]: pendientes normativos y técnicos vigentes.

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:15:30-05:00
