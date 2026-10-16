# Integración funcional de presentación y evaluación

Actualización: **16/10/2026**. Estado: implementado en el frontend con datos simulados y almacenamiento local. No constituye una integración con un backend o una base de datos.

## Las diez tareas funcionales

1. **Item y Subítem:** catálogo con identificadores estables; selección de hijos únicamente cuando corresponde, limpieza del hijo incompatible y validación al guardar. Los datos antiguos reconocibles se migran sin eliminar los desconocidos.
2. **Edición ordinaria:** se comprueba el período inclusivo de convocatoria de la facultad, usando la fecha de Lima. Sin convocatoria activa se permite actualizar. Haber presentado no bloquea por sí solo; lo presentado se conserva como una copia independiente.
3. **Presentación:** comprueba facultad, convocatoria abierta, fechas, archivos y ausencia de una presentación anterior. Guarda Postulación y los identificadores de las versiones presentadas.
4. **Documento y VersionDocumento:** repositorio separado con identidad estable e historial. No se permite sobrescribir el contenido de una versión existente. La comisión consulta las versiones presentadas y las subsanaciones enviadas; las ediciones ordinarias posteriores no sustituyen lo presentado.
5. **Observaciones y subsanaciones:** la observación documental agrupa detalles por evaluación; cada envío agrupa sus respuestas y enlaza el detalle observado. Se permite una aclaración textual sin archivo. Si se adjunta archivo, la respuesta identifica su versión. Se exige respuesta y plazo vigente al guardar y enviar; enviar no equivale a resolver y una versión nueva requiere revisión.
6. **Autoría de validaciones:** la actividad guarda actorId, objectId y objectType para identificar al usuario autor y la validación. El nombre es una etiqueta histórica. Las validaciones antiguas sin autor registrado se muestran como tales, sin atribuirles un autor supuesto. Se comprueba asignación, permiso, evaluación abierta y versión perteneciente al expediente.
7. **Comisión:** la asignación se consulta mediante Usuario → MiembroComision → ComisionEvaluadora → Convocatoria y expedientes asignados. Se respeta la actividad de la membresía; el nombre de la cuenta no determina la asignación. La migración inicial utiliza los datos de departamento existentes para crear los enlaces.
8. **Valoración y puntaje:** se vinculan mérito presentado, Item, criterio, tabla, evaluación y versión aprobada. Se exige confirmar las condiciones; se conservan puntajes calculados y asignados por rubro e historial de ajustes con justificación.
9. **Resultados:** el detalle utiliza el contexto del docente, evaluación y rubro, con valoraciones, documentos, ajustes e informe relacionado cuando existe. Se conserva la disponibilidad de resultados del flujo existente.
10. **Administración:** catálogos internos de roles y permisos aplicados al acceso; tablas, rubros, criterios y convocatorias relacionados. Se protegen tablas vigentes o utilizadas y solo se permite cambiar el estado de convocatorias existentes. Esto no incorpora una pantalla nueva para editar permisos.

## Cambio visual autorizado

El campo «Subítem» al administrar criterios es un selector del catálogo del rubro, con el componente compartido y en la misma ubicación. Solo ofrece ítems finales; los subítems muestran también el nombre del padre. Guarda identificador y nombre. No se reorganizaron los demás campos.

## Verificación y límites

- **54 pruebas seleccionadas aprobadas**, incluidas cinco específicas en `frontend/tests/validation-corrections.test.ts` sobre autoría, acceso, versiones, aclaración textual, envío con archivo, plazo y protección del historial.
- Compilación y lint correctos después de introducir el selector de administración.
- Las pruebas son automatizadas sobre modelos y flujos locales; no equivalen a una comprobación interactiva completa en navegador ni a pruebas de servidor.
- La suite completa conserva una incidencia previamente detectada: una prueba de administración referencia el archivo eliminado `docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html`. Ese módulo no forma parte de las 54 pruebas seleccionadas; no se afirma que toda la suite esté aprobada.
- Queda pendiente una implementación real de servidor, autorización y persistencia de base de datos, además de la comprobación interactiva final por parte de la usuaria. Los catálogos de permisos y asignaciones existen en el modelo local; no se han añadido editores visuales nuevos para ellos.

Esta nota actualiza el estado de [[06-Interfaces/Ajustes pendientes de interfaz]] y es la fuente del cierre funcional añadido a `docs/Ajustes_interfaz_pendientes.txt`. Los acuerdos originales y las notas de etapas anteriores se conservan como antecedentes.
