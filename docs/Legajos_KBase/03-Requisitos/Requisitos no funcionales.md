---
tipo: requisitos-propuestos
estado: por-validar
tags: [requisitos, calidad]
---
# Requisitos no funcionales

Propuestas de calidad para sostener el proceso de [[Reglamento.pdf]]. **El PDF no fija métricas informáticas**, tecnologías, porcentajes de disponibilidad ni tiempos de respuesta. Se conservan RNF01-RNF05 del catálogo inicial y se añade RNF06 como propuesta.

| ID | Categoría | Propuesta verificable | Verificación | Sustento / condición |
| --- | --- | --- | --- | --- |
| RNF01 | Seguridad | Restringir lectura y modificación de expedientes por rol y asignación aprobados; comprobar permisos también en servidor | Intentar acceso/edición con docente ajeno y evaluador no asignado | Derivación de responsabilidades; matriz exacta de permisos pendiente |
| RNF02 | Usabilidad | Mostrar rubro, unidad, tope, evidencia requerida y causa de observación; diferenciar pendiente, observado y resultado | Revisión de tareas de carga, subsanación y evaluación con usuarios designados | Derivación de arts. 13-14; objetivos cuantitativos de usabilidad pendientes |
| RNF03 | Rendimiento | Acordar volumen, tamaño documental y tiempos aceptables de carga/consulta antes de fijar métrica | Medición con conjunto y concurrencia acordados | No hay metas ni volúmenes en PDF; requisito aún incompleto |
| RNF04 | Disponibilidad y recuperación | Acordar horario, respaldo, restauración y conservación con responsables; recuperar evidencia y sus vínculos de proceso | Ensayo de restauración con objetivos aprobados | No hay SLA, RPO, RTO ni retención en PDF; valores pendientes |
| RNF05 | Auditoría e integridad | Conservar autor, fecha, actuación, versión y justificación de cambios de revisión/calificación; reproducir puntaje de un expediente cerrado | Reconstrucción desde historial y evidencias utilizadas | Derivación de acta/informe, arts. 13.e-f |
| RNF06 | Exactitud numérica (nuevo) | Usar representación que conserve decimales reglamentarios, topes y resultado sin redondeo para alcanzar 55 | Escenarios de límite 54.99/55 y cálculo de subrubros | Art. 18; precisión y presentación final por acordar |

## Decisiones técnicas pendientes

Medio de autenticación, firma/suscripción del acta, versión de reglas por proceso, almacenamiento, cifrado, recuperación, política de conservación y descarga/exportación. Registrar acuerdos en [[07-Implementación/Decisiones técnicas]].

Estos controles no sustituyen la aprobación de autoridades ni resuelven los vacíos de [[02-Normativa/Dudas e inconsistencias del reglamento]].
