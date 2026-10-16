# Ajustes pendientes de interfaz

Consolidado de los acuerdos de revisión de CU00–CU14 del 16/10/2026. Estado: **pendientes de implementación**. Esta nota es la fuente de `docs/Ajustes_interfaz_pendientes.txt`. No declara realizados estos cambios en la interfaz.

## Cambios sustanciales pendientes

1. **CU00: perfil según el rol activo.** Resolver Usuario y Sesion y cargar Docente o Administrador según corresponda. Para comisión, recorrer Usuario → MiembroComision → ComisionEvaluadora, considerando convocatoria y vigencia. Resolver nuevamente el contexto al cambiar de rol. Informar si falta un perfil sin cargar información de otra persona. Conservar el contenido inicial y los menús actuales.
2. **CU01: Item primero y Subítem cuando corresponda.** Mostrar el selector de Subítem solamente cuando el Item elegido tenga hijos. Ambos pertenecen al catálogo Item. Guardar el destino declarado en RegistroMerito y limpiar los hijos incompatibles al cambiar de padre.
3. **CU01–CU02: edición según plazo.** Sustituir los bloqueos basados exclusivamente en la presentación por la regla del plazo de una Convocatoria activa. Sin convocatoria activa se permite actualizar. Presentar no bloquea por sí solo la edición. Precisar la fecha que determina ese permiso y comprobarlo al guardar. Resolver la facultad antes de listar sus convocatorias y verificar el plazo antes de registrar Postulacion.
4. **Evidencia versionada.** Separar Documento de VersionDocumento. Conservar las versiones presentadas y evaluadas para que una actualización posterior no altere el historial. Consultar la versión correspondiente al contexto y registrar ValidacionDocumento sobre la versión efectivamente revisada y su evaluación.
5. **CU03–CU04: observaciones y respuestas agrupadas.** ObservacionDocumental agrupa DetalleObservacion; Subsanacion agrupa DetalleSubsanacion. Cada respuesta identifica el problema y puede incluir una versión documental. Admitir aclaraciones sin archivo. El borrador conserva un archivo opcional; al enviar se crea y vincula una versión solo si hay archivo nuevo. Enviar no equivale a aprobar. La subsanación tiene su propio plazo y se distingue de actualizar el legajo.
6. **CU06: autoría de validaciones.** RegistroActividad debe identificar Usuario, operación, fecha y validación u objeto afectado. El nombre sirve para mostrar al autor, sin sustituir los identificadores. No añadir una asociación directa MiembroComision–ValidacionDocumento.

## Ajustes de consultas y objetos

- CU05: resolver los legajos asignados a la comisión y consultar Documento y VersionDocumento al revisar evidencias.
- CU07: asociar ValoracionMerito con RegistroMerito, CriterioCalificacion y EvaluacionLegajo. Consultar criterios, confirmar condiciones y registrar la valoración antes de calcular. Conservar AjustePuntaje con justificación y recalcular PuntajeRubro y el total. Adaptar los objetos de los formularios existentes de valoración, clase y entrevista.
- CU10: consultar el historial de AjustePuntaje y sus justificaciones junto con valoraciones y puntajes por rubro.
- CU11: consultar los resultados del docente vinculado al usuario. El detalle utiliza ValoracionMerito, RegistroMerito, AjustePuntaje, Documento y VersionDocumento; InformeEvaluacion es opcional.
- CU12: conservar los formularios administrativos y adaptar Usuario, roles, permisos, restricciones y RegistroActividad al modelo de dominio.
- CU13: distinguir TablaCalificaciones, Rubro y CriterioCalificacion; comprobar el vínculo con Convocatoria antes de persistir y registrar la operación.
- CU14: distinguir el registro de una convocatoria nueva del cambio de estado de una existente; comprobar tabla y período y registrar responsable y transición.

## Decisión pendiente sobre resultados

Se acordó retirar de CU11 la entidad Publicacion y sus mensajes. Antes de cambiar la condición de disponibilidad/publicación de la interfaz, acordar si se conserva como estado o fecha de EvaluacionLegajo o si cambia la regla de acceso. La retirada de esa entidad no implica mostrar automáticamente resultados restringidos.

## Comportamientos que deben conservarse

- Guardar cada mérito por separado, sin exigir completar los once rubros.
- Mantener consulta, previsualización, cancelación y confirmaciones de eliminación.
- Mantener condiciones, topes y justificaciones de la valoración.
- Conservar los flujos acordados de CU08 y CU09.
- Conservar el contenido inicial, menús y estilo de cada rol.

La implementación queda pendiente de indicación de la usuaria. Este consolidado registra los acuerdos de la conversación; no afirma que se haya vuelto a comprobar el estado actual del frontend ni de los diagramas.
