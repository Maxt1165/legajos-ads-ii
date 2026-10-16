# Items y edición por convocatoria

Actualización funcional del **16/10/2026**. Implementa los puntos **Item/Subítem** y **edición según plazo** de la lista de trabajo acordada, sobre el frontend y su almacenamiento local actuales. Se conserva la presentación de [[06-Interfaces/Ajustes visuales mínimos]].

## Item y Subítem

- El catálogo común está en `frontend/src/features/records/items.ts`. Cada Item tiene un identificador estable, nombre, rubro y, cuando corresponde, padre. Se conservan las opciones del catálogo anterior y la agrupación Asesoría de tesis con sus dos hijos.
- El formulario muestra Item y ofrece Subítem únicamente cuando el seleccionado tiene hijos. Cambiar de padre elimina la elección del hijo anterior y exige escoger un hijo válido.
- Cada mérito nuevo o modificado guarda `itemId`, identificando el Item final. `subitem` se conserva como etiqueta compatible con las pantallas y cálculos existentes.
- Al guardar se rechazan padres con hijos, identificadores desconocidos, etiquetas incompatibles e Items de otro rubro. El control también se ejecuta en el punto de escritura, además del formulario.
- Los méritos antiguos reconocibles reciben su identificador al recuperar los datos. Se conservan los archivos y campos anteriores. Las clasificaciones antiguas desconocidas permanecen consultables; para modificarlas se debe elegir una clasificación del catálogo actual. La recuperación no las elimina ni reinicia el expediente.

El catálogo es local y todavía no se administra desde una base de datos. La vinculación por identificadores con criterios de calificación y versiones de tablas corresponde a la etapa posterior de integración de valoración.

## Edición por convocatoria

Se utiliza el período ya disponible de la convocatoria: `start` y `end` (apertura y cierre), con ambos días incluidos. La fecha actual se obtiene en la zona `America/Lima`.

| Situación | Edición ordinaria |
| --- | --- |
| Sin convocatorias activas de la facultad | Permitida |
| Solo hay convocatorias cerradas o de otras facultades | Permitida |
| Convocatoria Abierta o En evaluación y fecha dentro de su período | Permitida, aunque el legajo esté presentado |
| Existen convocatorias activas de la facultad, pero ninguna incluye la fecha actual | Bloqueada |

Si hay varias convocatorias activas, basta que una incluya la fecha actual; para mostrar el plazo se toma la que tenga la apertura más reciente entre las que lo permiten. No se deduce el permiso del indicador `presented` ni de una convocatoria anterior ya cerrada.

La misma comprobación se aplica al guardar altas, modificaciones y eliminaciones con el estado actual de las convocatorias. Si cambió el plazo mientras estaba abierto el formulario, el guardado se rechaza y muestra el motivo. La vista permite seguir consultando los méritos y archivos cuando la edición está bloqueada.

Estas reglas afectan a la actualización ordinaria del legajo. La presentación de una postulación, la subsanación y sus validaciones independientes se conservan para sus respectivas etapas; este cambio no permite presentar dos veces una misma postulación.

## Conservación del contenido presentado

Antes de la primera modificación de un legajo presentado, se conserva una copia independiente en `presentedMerits`. Las consultas documentales de la comisión y la valoración siguen usando ese contenido. La copia no se reemplaza con las siguientes ediciones o eliminaciones del legajo actual.

Esta protección es necesaria al habilitar la edición después de presentar. No sustituye la implementación completa de Documento/VersionDocumento, múltiples postulaciones ni su historial de versiones, que continúa pendiente.

## Verificación

### Selector de administración autorizado

El campo «Subítem» del formulario de criterios de calificación utiliza ahora el selector compartido, en su ubicación original. Ofrece los ítems finales del rubro seleccionado y muestra el padre junto al subítem cuando corresponde. La selección guarda tanto el identificador del catálogo como su nombre; los criterios anteriores reconocidos conservan su selección. No se modifican la distribución ni los demás campos.

- Build y lint correctos.
- **25 pruebas de regresión relacionadas aprobadas**, incluidas siete nuevas sobre catálogo, migración, límites inclusivos, bloqueo al guardar, ausencia de convocatoria y conservación de lo presentado.
- Nueve vistas renderizadas sin errores. No se cambian autenticación, permisos de comisión, subsanaciones ni la restricción de disponibilidad de resultados.

Relacionados: [[06-Interfaces/Ajustes pendientes de interfaz]] · [[06-Interfaces/Índice de interfaces]].
