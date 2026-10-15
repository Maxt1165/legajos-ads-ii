---
tipo: interfaces
estado: prototipo-local
fecha: 2026-10-15
tags: [interfaces, frontend, casos-de-uso]
---
# Interfaces CU06 a CU10

Interfaces React de los flujos aportados por el equipo. Aplican [[06-Interfaces/Identidad visual]] y reutilizan Button, ButtonGroup, Input, Select, Textarea, Panel y Badge. Se añaden Notice y EmptyState al catálogo compartido.

## Navegación

| Ruta | Caso de uso | Pantalla y operaciones |
| --- | --- | --- |
| `/#/validar-documentacion` | [[05-Diseño UML/Casos de uso/CU06 - Validar documentación]] | Búsqueda, selección de docente y documento, vista de evidencia, veredicto y justificación |
| `/#/recomendaciones` | [[05-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]] | Verificación de evaluación y formulario de recomendación |
| `/#/informes` | [[05-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]] | Parámetros, generación de instantánea, historial, vista y descarga HTML |
| `/#/mi-evaluacion` | [[05-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]] | Consulta personal, once rubros, detalle de calificaciones y observaciones |
| `/#/sistema-visual` | Catálogo | Componentes compartidos y ejemplos de formulario, avisos y vacío |

Las rutas con hash permiten abrir directamente cada pantalla sin configuración de reescritura de servidor.

## Relación con Boundary, Control y Entity

| Elemento del análisis | Representación en frontend |
| --- | --- |
| BuscarDocente | TeacherSearch; consulta local por nombre, código/departamento y facultad |
| ConsultarLegajo | TeacherSummary y listado documental/contexto de evaluación |
| ValidarDocumento | DocumentPreview y VerdictForm |
| FormularioRecomendacion | Recommendations |
| FormularioInforme | Reports |
| DetalleEvaluacion | EvaluationResults y ScoresTable |
| Controles de consulta/validación/recomendación/informe | Funciones de los componentes y modelo local; no servicios de backend |
| Entidades y registros | Datos tipados, Workspace, validaciones, recomendaciones e instantáneas de informe |

Los nombres Legajo y LegajoDocente de los diagramas se mantienen como términos del análisis; no se introduce una segunda tabla o API por esa diferencia nominal.

## Comportamiento compartido

- Navegación lateral con indicador de pantalla activa y entrada al catálogo.
- Búsqueda sin distinción de tildes/mayúsculas, filtro por facultad y estado sin resultados.
- Docente seleccionado compartido entre CU06, CU08 y CU09; formularios reiniciados al cambiar docente.
- CU10 fijo a la identidad ficticia Ana Torres, sin selector de expedientes ajenos.
- Datos locales en clave `legajos-evaluacion-demo-v1`; historial de validaciones/recomendaciones y reportes sobreviven a recarga.
- Datos ilegibles y almacenamiento no disponible producen aviso. No hay solicitudes a un backend ni estados de carga de red simulados.
- Revisión documental editable solo antes del cierre; expedientes concluidos quedan en consulta. El filtro determina qué documento puede abrir un formulario.
- Informe final requiere evaluación concluida coherente y recomendación vigente; resumen puede guardarse como borrador con avisos de su generación.
- Cada informe captura puntajes, recomendación y validaciones al generarse. Su descarga HTML no cambia si después se modifica la evaluación local.
- Descarga escapa texto del usuario; no interpreta títulos o fundamentos como HTML.

## Datos y límites

Ana: evaluación finalizada, 77,1/100 y condiciones de promoción precargadas; Luis: finalizada con 50/100; Elena: en curso y seleccionada al iniciar el espacio de revisión. Las muestras concluidas tienen validaciones anteriores al cierre; la historia local de versiones previas se conserva y se señala si presenta inconsistencias. Personas, documentos y condiciones son ficticios. La representación de evidencia es HTML de muestra, no un visor conectado a archivos reales.

No se implementan autenticación, asignación segura de evaluadores, validación de firmas, almacenamiento institucional, cálculo de CU07, calendario/subsanación, publicación ni resolución de consejos. Su alcance y reglas permanecen en las notas correspondientes.

## Accesibilidad y adaptación

Etiquetas visibles, controles nativos, mensajes enlazados por aria-describedby, errores con foco al campo, estados textuales además de color, navegación por enlaces y teclado, enlace de salto al contenido, aria-current en navegación y aria-expanded en detalles. Tablas con caption, encabezados y contenedor desplazable por teclado.

En escritorio se separan búsqueda, lista y documento. En móvil la navegación se distribuye y los paneles pasan a una columna; las tablas se desplazan dentro de su contenedor.

## Código y ejecución

- Entrada/navegación: `frontend/src/App.tsx`.
- Vistas y formularios: `DocumentReview.tsx` (CU06), `Recommendations.tsx` (CU08), `Reports.tsx` (CU09) y `EvaluationResults.tsx` (CU10), en `frontend/src/features/evaluation/`.
- Reglas, persistencia y exportación: `frontend/src/features/evaluation/model.ts`; datos precargados aislados en `mockData.ts`; búsqueda y tablas en `shared.tsx`.
- Composición: `frontend/src/styles/workbench.css`, con tokens semánticos.
- Catálogo: `frontend/src/ComponentCatalog.tsx`, accesible desde App.
- Gestor: pnpm 11.25.0 fijado en package.json; lockfile existente conservado.

Desde frontend: `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm run build`, `pnpm run lint` y `pnpm test`. El runtime usado para desarrollo es Node 24.19.0.

Las verificaciones realizadas y sus límites se registran en [[06-Interfaces/Validación CU06 a CU10]].

## Capturas de referencia

Capturas del prototipo con datos ficticios. Los resultados mostrados corresponden al recorrido de revisión realizado en el navegador.

### CU06 - Revisión documental

![[06-Interfaces/Recursos/CU06-escritorio.jpg]]

### CU08 - Recomendación

![[06-Interfaces/Recursos/CU08-escritorio.jpg]]

### CU09 - Informe generado

![[06-Interfaces/Recursos/CU09-escritorio.jpg]]

### CU10 - Consulta personal

![[06-Interfaces/Recursos/CU10-escritorio.jpg]]

### CU10 - Vista móvil

![[06-Interfaces/Recursos/CU10-movil.jpg]]

## Revisión de correspondencia

[[06-Interfaces/Revisión de coherencia CU06 a CU10]] contiene el contraste por mensajes, discrepancias corregidas y cobertura real de RDN. La suma y presentación conservan decimales como 54.999, sin convertirlos en 55. Aprobar documentos no finaliza CU07.

## Textos y colaboración

Por decisión de presentación, las pantallas, vistas de documentos e informes HTML omiten rótulos de demostración o datos ficticios. Se mantienen avisos funcionales del proceso: evaluación en curso, pendientes documentales, mínimo de puntaje, recomendación y aprobación por órganos competentes. El alcance técnico sigue documentado en esta bóveda y en el README.

Los módulos separados por caso de uso y los datos precargados aislados reducen cambios concurrentes en los mismos archivos. El estado local `workspace*.json` de Obsidian, sus cachés y los bloqueos temporales se ignoran; los ajustes compartidos permanecen versionados. `.gitattributes` normaliza texto a LF y reconoce imágenes/PDF como binarios. Evitar mezclar cambios de datos, identidad visual y reglas cuando no sean necesarios para una tarea.
