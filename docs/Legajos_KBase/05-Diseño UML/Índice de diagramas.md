# Índice de diagramas UML

Actualizado el **16/10/2026** contra `docs/Diagramas/`, `docs/assets/` y el `.typ`. Rutas desde la raíz del repositorio.

## Fuentes existentes

| Diagrama | Editable en docs/Diagramas/ | Estado |
| --- | --- | --- |
| Dominio | DiagramaDominioDelProblema.drawio | Existe; SVG en el informe |
| Objetos de negocio | DiagramaObjetosNegocio.drawio | Existe; tres SVG en el informe |
| Casos de uso | DiagramaCasosUso.drawio | CU00–CU14; reexportar SVG |
| Clases | DiagramaClases.drawio | Existe; SVG en el informe |
| Actividades | DiagramaActividades.drawio | Existe; no se declara agregado al informe |
| Colaboración | Diagramas_Colaboracion.drawio | 15 páginas CU00–CU14; revisión lógica documentada |
| Secuencia | Diagramas_Secuencia.drawio | 18 páginas CU00–CU14, con variantes; sincronizadas |

Se sustituyeron `Diagramas_Colaboracion_1-5_7.drawio`, `Diagramas_Secuencia_1-5_7.drawio` y `DiagramasColaboracionSecuencaiabyMaxAl.drawio` por los dos consolidados. Los 23 modelos originales se conservaron; se asignaron IDs únicos de página y se agregó CU00 primero. Las páginas C del mixto pasaron a colaboración y las S a secuencia.

Orden CU00 a CU14; secuencia conserva dos páginas de CU01 y tres de CU07. Los editables consolidados incluyen CU11–CU14. Los SVG existentes en assets requieren reexportación manual para reflejar las correcciones actuales.

La documentación de participantes, actividades, decisiones y comprobación lógica está en [[05-Diseño UML/Diagramas de colaboración]]. Los cambios todavía pendientes en la interfaz se entregan en `docs/Ajustes_interfaz_pendientes.txt`.

## Catálogo de títulos del informe y del diagrama general

| Código | Título |
| --- | --- |
| CU00 | Iniciar sesión |
| CU01 | Gestionar información del legajo |
| CU02 | Presentar legajo para evaluación |
| CU03 | Consultar estado y observaciones del legajo |
| CU04 | Subsanar observaciones documentales |
| CU05 | Consultar legajos docentes |
| CU06 | Validar documentación del legajo |
| CU07 | Calificar legajo docente |
| CU08 | Registrar recomendaciones |
| CU09 | Generar informe de evaluación |
| CU10 | Consultar detalle de evaluación |
| CU11 | Consultar resultados de evaluación |
| CU12 | Administrar usuarios y roles |
| CU13 | Configurar Tabla de Calificaciones |
| CU14 | Administrar procesos de evaluación |

CU00 se asocia con los tres roles. CU10 se asocia con Docente y representa el detalle de la propia evaluación. CU11 conserva la consulta de resultados; publicación es una capacidad distinta.

## Notación y referencias

En colaboración se exige iconografía clásica Boundary/Control/Entity según Rational Rose. La comprobación lógica del 16/10/2026 y la revisión visual de la usuaria se registran en la nota de colaboraciones. La comprobación XML, por sí sola, no certifica legibilidad.

Los `.mmd` de `05-Diseño UML/Archivos/` y bloques Mermaid son antecedentes, no sustituyen editables ni exportaciones finales. Las notas CU06, CU08, CU09 y CU10 conservan sus enlaces históricos.

- [[05-Diseño UML/Casos de uso/CU00 - Iniciar sesión]].
- [[05-Diseño UML/Casos de uso/Casos de uso by MaxAl]].
- [[09-Entregables/Sincronización del informe y CU00]].
