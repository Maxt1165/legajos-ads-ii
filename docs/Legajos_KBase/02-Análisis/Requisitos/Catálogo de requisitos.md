# Catálogo de requisitos y trazabilidad

Consolidado de requisitos funcionales (`RF01`–`RF19`), propuestas normativas (`RDN-01`–`RDN-18`) y requisitos no funcionales (`RNF01`–`RNF21`).

## 1. Requisitos funcionales (`RF01`–`RF19`)

| ID | Descripción resumida | CU / Sustento |
| --- | --- | --- |
| `RF01` | Registrar méritos y documentos del legajo personal | `CU01` |
| `RF02` | Organizar evidencias según los 11 rubros de [[01-Contexto/Tabla_de_Calificaciones]] | `CU01`, `CU02`; art. 14 |
| `RF03` | Mostrar criterios e instrucciones de calificación por rubro/subrubro | `CU01`, `CU02`, `CU13` |
| `RF04` | Editar o eliminar méritos/versiones mientras no hayan sido presentados | `CU01`; art. 13.b |
| `RF05` | Identificar requisitos y observaciones documentales pendientes | `CU03`, `CU06`; art. 13.d |
| `RF06` | Postular a convocatoria y presentar méritos con fecha/hora de registro | `CU02` |
| `RF07` | Consultar estado de postulación, validaciones y observaciones | `CU03` |
| `RF08` | Subsanar observaciones documentales dentro del plazo de 3 días hábiles | `CU04`; art. 13.d |
| `RF09` | Consultar legajos asignados a la comisión y verificar evidencias | `CU05`, `CU06` |
| `RF10` | Registrar validación (aprobación, observación o rechazo) con justificación | `CU06` |
| `RF11` | Calcular puntajes por rubro aplicando topes, límites y bonificaciones | `CU07`; `sp_calcular_puntaje_rubro` |
| `RF12` | Registrar y ajustar puntajes, clase magistral y entrevista personal | `CU07`; art. 13.e, rubro 5 |
| `RF13` | Comprobar puntaje mínimo aprobatorio de 55 sin redondeo | `CU07`; art. 18 |
| `RF14` | Registrar recomendación y cerrar evaluación con acta e informe | `CU08`, `CU09`; `sp_cerrar_evaluacion_con_acta` |
| `RF15` | Consultar detalle y resultados de evaluación según permisos | `CU10`, `CU11`; `sp_obtener_resultados_docente` |
| `RF16` | Administrar usuarios y asignar roles | `CU12` |
| `RF17` | Configurar y versionar la Tabla de Calificaciones | `CU13` |
| `RF18` | Administrar convocatorias, comisiones, miembros y asignaciones | `CU14`, `CU05` |
| `RF19` | Conservar historial y auditoría de operaciones (`app.Auditoria`) | Transversal (`sp_auditar_operacion`) |

## 2. Requisitos derivados del reglamento (`RDN-01`–`RDN-18`)

| ID | Capacidad normativa | Reglas asociadas ([[01-Contexto/Normativa del proceso#Reglas de negocio]]) | Relación con RF / CU |
| --- | --- | --- | --- |
| `RDN-01` | Historial de categoría, modalidad y régimen docente | `RN-01` a `RN-03`, `RN-08`, `RN-10`–`RN-11` | Alta/edición de docentes (`CU12`/`CU14`) |
| `RDN-02` | Inicio y modalidad de convocatoria (ratificación/promoción) | `RN-09`, `RN-13`, `RN-16` | `RF06`, `RF18` (`CU14`) |
| `RDN-03` | Elegibilidad de promoción (permanencia, grado, investigaciones) | `RN-04`, `RN-07`, `RN-10`–`RN-12` | Validación de postulación |
| `RDN-04` | Condiciones de plaza vacante, financiamiento y registro MEF | `RN-05`, `RN-06` | Alcance administrativo externo |
| `RDN-05` | Conformación de comisión por departamento e incompatibilidades | `RN-13` a `RN-15` | `RF18` (`CU14`) |
| `RDN-06` | Legajo y versiones documentales vinculadas a postulación | `RN-17`, `RN-18`, `RN-28` | `RF01`–`RF04`, `CU01`–`CU02` |
| `RDN-07` | Instalación de comisión y asignación de expedientes | `RN-18` | `RF18` (`CU14`) |
| `RDN-08` | Observación documental y subsanación en 3 días hábiles | `RN-19` | `RF05`, `RF07`–`RF10`, `CU03`–`CU04`, `CU06` |
| `RDN-09` | Comunicación de documentos de oficio antes de calificar | `RN-20` | `CU06` |
| `RDN-10` | Puntuación documental sujeta a topes y exclusiones por rubro | `RN-28`, `RN-29`, `RN-31`–`RN-42` | `RF11`–`RF12`, `CU07` |
| `RDN-11` | Evaluación de clase magistral (máx. 8) y entrevista (máx. 2) | `RN-21`, `RN-36` | `RF12`, `CU07` |
| `RDN-12` | Consolidación de total (máx. 100, mín. 55 sin redondeo) y acta | `RN-23`, `RN-30` | `RF13`–`RF14`, `CU07`–`CU09` |
| `RDN-13` | Emisión de informe final con recomendación fundamentada | `RN-24` | `RF14`, `CU08`–`CU09` |
| `RDN-14` | Publicación de informes/resultados y atención de reclamaciones | `RN-22`, `RN-26` | `RF14`–`RF15`, `CU09`–`CU11` |
| `RDN-15` | Aprobación en Consejo de Facultad y resolución en Consejo Universitario | `RN-25` | Trámite institucional posterior |
| `RDN-16` | Impugnaciones en segunda y última instancia | `RN-27` | Trámite institucional posterior |
| `RDN-17` | Control de plazos y vigencia de etapas | `RN-16`, `RN-19`, `RN-21`, `RN-22`, `RN-26` | `RF08`, triggers de `backend/migrations/3_reglas_de_implementacion.sql` |
| `RDN-18` | Separación entre puntaje aprobatorio, recomendación y promoción efectiva | `RN-03`, `RN-05`, `RN-24`, `RN-25` | `CU08`–`CU11` |

## 3. Requisitos no funcionales (`RNF01`–`RNF21`)

| Categoría | ID | Requisito |
| --- | --- | --- |
| Usabilidad | `RNF01`–`RNF04` | Registro claro con instrucciones por rubro, ubicación visible en el proceso, consistencia visual ([[04-Implementación/Interfaces/Identidad visual]]) e interfaz adaptada al rol. |
| Desempeño | `RNF05`–`RNF07` | Búsqueda en máx. 3 s, cálculo de puntajes en máx. 5 s y soporte de sesiones concurrentes. |
| Seguridad | `RNF08`–`RNF12` | Autenticación por sesión (`CU00`), control de acceso por rol y asignación (`backend/src/api/access.rs`), hash Argon2, inmutabilidad tras cierre de evaluación y auditoría protegida (`app.Auditoria`). |
| Fiabilidad | `RNF13`–`RNF16` | Persistencia transaccional en PostgreSQL, copias de seguridad, recuperación íntegra y disponibilidad durante convocatorias. |
| Compatibilidad | `RNF17`–`RNF18` | Navegadores modernos sin plugins adicionales y diseño adaptable a escritorio y móvil. |
| Mantenibilidad | `RNF19`–`RNF21` | Modularidad por dominio y arquitectura en tres capas: React/TS, Rust (Axum + SQLx) y PostgreSQL ([[04-Implementación/Decisiones técnicas]]). |

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:18:00-05:00
