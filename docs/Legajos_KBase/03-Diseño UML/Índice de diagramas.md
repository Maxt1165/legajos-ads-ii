# Índice de diagramas UML

Inventario de artefactos UML en `docs/Diagramas/` y catálogo de casos de uso del sistema.

## 1. Archivos editables (`docs/Diagramas/`)

| Diagrama             | Archivo en `docs/Diagramas/`        | Alcance                                                                       |
| -------------------- | ----------------------------------- | ----------------------------------------------------------------------------- |
| Dominio del problema | `DiagramaDominioDelProblema.drawio` | Conceptos y relaciones del negocio                                            |
| Objetos de negocio   | `DiagramaObjetosNegocio.drawio`     | Instancias y flujo documental                                                 |
| Casos de uso         | `DiagramaCasosUso.drawio`           | `CU00`–`CU14` para Docente, Comisión y Administrador                          |
| Clases               | `DiagramaClases.drawio`             | Entidades alineadas con [[02-Análisis/Modelo de Base de Datos]] |
| Actividades          | `DiagramaActividades.drawio`        | Flujo del proceso de ratificación y promoción                                 |
| Colaboración         | `Diagramas_Colaboracion.drawio`     | `CU00`–`CU14` con estereotipos Boundary / Control / Entity (Rational Rose)    |
| Secuencia            | `Diagramas_Secuencia.drawio`        | `CU00`–`CU14` sincronizados con colaboración                                  |

## 2. Catálogo de casos de uso (`CU00`–`CU14`)

| Código | Título | Actor principal | Requisitos relacionados |
| --- | --- | --- | --- |
| `CU00` | Iniciar sesión | Docente, Comisión, Administrador | `RNF08` |
| `CU01` | Gestionar información del legajo | Docente | `RF01`–`RF04` |
| `CU02` | Presentar legajo para evaluación | Docente | `RF02`, `RF03`, `RF06` |
| `CU03` | Consultar estado y observaciones del legajo | Docente | `RF05`, `RF07` |
| `CU04` | Subsanar observaciones documentales | Docente | `RF08` |
| `CU05` | Consultar legajos docentes | Comisión de Evaluación | `RF09`, `RF18` |
| `CU06` | Validar documentación del legajo | Comisión de Evaluación | `RF09`, `RF10` |
| `CU07` | Calificar legajo docente | Comisión de Evaluación | `RF11`–`RF13` |
| `CU08` | Registrar recomendaciones | Comisión de Evaluación | `RF14` |
| `CU09` | Generar informe de evaluación | Comisión de Evaluación | `RF14` |
| `CU10` | Consultar detalle de evaluación | Docente | `RF15` |
| `CU11` | Consultar resultados de evaluación | Docente, Comisión, Administrador | `RF15` |
| `CU12` | Administrar usuarios y roles | Administrador | `RF16` |
| `CU13` | Configurar Tabla de Calificaciones | Administrador | `RF17` |
| `CU14` | Administrar procesos de evaluación | Administrador | `RF18` |

Referencias relacionadas: [[03-Diseño UML/Casos de uso by MaxAl]] · [[02-Análisis/Catálogo de requisitos]].

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:18:00-05:00
