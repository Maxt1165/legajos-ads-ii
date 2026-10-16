# Ajustes pendientes de interfaz

> Estado actualizado del 16/10/2026: las diez tareas funcionales acordadas se incorporaron al frontend local. Véase [[06-Interfaces/Integración funcional de presentación y evaluación]] para el alcance, las 54 pruebas aprobadas y los límites pendientes. Las descripciones siguientes conservan los acuerdos originales; su redacción como pendiente corresponde a la etapa previa.

Fecha: **16/10/2026**. Estado: **implementadas en el frontend simulado; integración de servidor pendiente**. Esta nota reúne los acuerdos de [[05-Diseño UML/Diagramas de colaboración]], [[04-Análisis/Clases]] y las notas de interfaces. Junto con la nota de integración funcional, es fuente del archivo de entrega `docs/Ajustes_interfaz_pendientes.txt`.

La implementación fue autorizada y realizada por etapas. Se conserva el contenido inicial, menús y estilo de cada rol. Los nombres conceptuales de interfaces y controles no obligan a crear componentes físicos con esos nombres.

## Cambios sustanciales pendientes

### 1. CU00: resolver el perfil según el rol activo

Después del acceso, resolver Usuario y Sesion y cargar el perfil Docente o Administrador correspondiente. Para comisión, recorrer Usuario → MiembroComision → ComisionEvaluadora, considerando convocatoria y vigencia; el nombre o departamento de la cuenta no identifica por sí solo la comisión. Resolver nuevamente el contexto al cambiar de rol. Conservar el contenido actual de cada inicio. Si falta el perfil, informar esa condición sin cargar datos de otra persona.

### 2. CU01: seleccionar Item y ofrecer Subítem cuando corresponda

**Implementado en el frontend local:** catálogo con identificadores, selección de hijos, validación y recuperación de méritos antiguos. Véase [[06-Interfaces/Items y edición por convocatoria]].

Mostrar primero Item y ofrecer el selector de Subítem únicamente si el Item seleccionado tiene hijos. Ambos pertenecen al catálogo jerárquico Item. Guardar el destino declarado en RegistroMerito. Al cambiar de padre, limpiar cualquier hijo incompatible. La precarga del catálogo no implica mostrar siempre el selector de subítem.

### 3. CU01–CU02: permitir edición según el plazo de convocatoria

**Implementada la edición ordinaria:** apertura y cierre inclusivos, control al guardar y actualización permitida sin convocatoria activa. La validación completa de presentación se mantiene como tarea posterior. Véase [[06-Interfaces/Items y edición por convocatoria]].

Reemplazar los bloqueos basados exclusivamente en `records.presented` por la regla del plazo de una Convocatoria activa. Sin convocatoria activa se permite actualizar. Presentar no bloquea por sí solo la edición ordinaria. Precisar qué fecha del proceso determina el permiso y comprobarlo también al guardar; mostrar el motivo cuando corresponda bloquear.

En presentación, resolver la facultad antes de listar sus convocatorias, identificar la convocatoria elegida y comprobar el plazo antes de registrar Postulacion.

### 4. CU01–CU02, CU05–CU06 y CU10–CU11: conservar evidencia versionada

Separar Documento de VersionDocumento y mantener su relación con RegistroMerito. Las actualizaciones posteriores no deben sustituir los archivos usados en una presentación o evaluación anterior. La consulta y previsualización deben recuperar la versión correspondiente al contexto. Registrar ValidacionDocumento sobre la versión efectivamente revisada y su evaluación.

### 5. CU03–CU04: agrupar observaciones y respuestas

ObservacionDocumental agrupa los problemas identificados en DetalleObservacion. Subsanacion agrupa los DetalleSubsanacion; cada detalle responde al problema correspondiente y puede incluir una versión documental. Admitir aclaraciones sin archivo. El borrador conserva un archivo opcional; al enviar se crea y vincula VersionDocumento solamente cuando hay archivo nuevo. Distinguir el envío de la aceptación o resolución. Mantener el plazo de subsanación como regla diferente de la actualización ordinaria del legajo.

### 6. CU06: identificar al autor y el objeto de cada validación

RegistroActividad debe identificar Usuario, operación, fecha y la validación u objeto afectado. El nombre se utiliza para mostrar a la persona; no reemplaza sus identificadores. Mantener la trazabilidad mediante Usuario–RegistroActividad, sin agregar una asociación directa MiembroComision–ValidacionDocumento.

## Ajustes de consultas y objetos al implementar

- CU05: resolver los legajos asignados a la comisión antes de ofrecer su consulta; recuperar Documento y VersionDocumento al revisar evidencias.
- CU07: asociar ValoracionMerito con RegistroMerito, CriterioCalificacion y EvaluacionLegajo. Consultar los criterios aplicables a los méritos disponibles, confirmar las condiciones del criterio elegido y registrar la valoración antes de calcular. Conservar AjustePuntaje con su justificación y recalcular PuntajeRubro y el total. Adaptar los objetos de los formularios actuales de valoración, clase y entrevista; no se está afirmando que falten esas pantallas.
- CU10: consultar explícitamente el historial de AjustePuntaje y sus justificaciones junto con las valoraciones y puntajes por rubro.
- CU11: consultar los resultados del docente vinculado al usuario. El detalle utiliza ValoracionMerito, RegistroMerito, AjustePuntaje, Documento y VersionDocumento; InformeEvaluacion es opcional.
- CU12: conservar los formularios de administración; adaptar la persistencia de Usuario, roles y permisos, sus restricciones y RegistroActividad al modelo de dominio.
- CU13: identificar separadamente TablaCalificaciones, Rubro y CriterioCalificacion; comprobar el vínculo con Convocatoria antes de persistir cambios y registrar la operación.
- CU14: conservar la diferencia entre registrar una convocatoria nueva y cambiar el estado de una existente; comprobar tabla y período y registrar responsable y transición.

## Decisión pendiente sobre disponibilidad de resultados

En CU11 se retiraron la entidad Publicacion y sus mensajes. La interfaz conserva una condición de disponibilidad/publicación. Antes de cambiarla, acordar si permanece como estado o fecha de EvaluacionLegajo o si cambia la regla de acceso. La retirada de esa entidad no implica mostrar automáticamente resultados que hoy están restringidos.

## Comportamientos que deben conservarse

- Guardar cada mérito por separado, sin exigir completar los once rubros para guardar.
- Mantener consulta y previsualización, cancelación y confirmaciones de eliminación.
- Mantener condiciones, topes y justificaciones de la valoración.
- Conservar los flujos acordados de CU08 y CU09.
- Conservar el contenido inicial y los menús de cada rol.

Estas indicaciones describen trabajo futuro; no declaran implementados los cambios en la interfaz.

## Referencias

- [[05-Diseño UML/Diagramas de colaboración]].
- [[04-Análisis/Clases]].
- [[06-Interfaces/Índice de interfaces]].
- [[07-Implementación/Frontend funcional con datos simulados]].
- `docs/Ajustes_interfaz_CU00.txt`: detalle de acceso y perfiles.
- `docs/Ajustes_interfaz_CU01_CU02.txt`: detalle de selección y plazos.
