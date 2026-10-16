# Ajustes visuales mínimos

> Etapa posterior: Item/Subítem y edición ordinaria por plazo ya se implementaron funcionalmente. El detalle actual está en [[06-Interfaces/Items y edición por convocatoria]]; esta nota conserva el alcance de la etapa visual inicial.

Actualización del **16/10/2026**, a partir de [[06-Interfaces/Ajustes pendientes de interfaz]] y las anotaciones de la usuaria en `docs/Ajustes_interfaz_pendientes.txt`. Alcance autorizado: presentación con cambios mínimos; la integración funcional se realizará después.

## Cambios aplicados a las vistas

- CU01: el selector principal se denomina **Ítem**. Se ofrece **Subítem** cuando hay hijos en la agrupación de presentación. Se conserva el catálogo existente; en Asesoría a alumnos, Asesoría de tesis agrupa Patrocinio de tesis y Jurado de tesis. Al cambiar de selección se utiliza una opción válida del grupo. El guardado sigue usando el campo `subitem` actual, sin introducir relaciones ni migrar el modelo.
- Archivos: se muestran nombre, número de versión y fecha disponibles; se conservan previsualización, descarga y acciones existentes.
- Expediente docente: se muestran código, estado y período de la convocatoria que ya está asociada al registro. No se presenta este período como un permiso de edición calculado.
- CU03–CU04: las observaciones se organizan visualmente por rubro con grupos accesibles. Se identifica el documento observado y la respuesta a la observación. Una respuesta enviada se muestra como pendiente de revisión. Esta agrupación de presentación no crea todavía ObservacionDocumental, Subsanacion ni sus detalles en la persistencia.
- CU06: la vista muestra la versión disponible y la versión en revisión. El formulario identifica a la persona que está revisando mediante la sesión actual. No se atribuyen decisiones históricas a ese usuario: registrar autoría por validación sigue pendiente.
- CU10–CU11: los ajustes disponibles se presentan bajo **Historial de ajustes**, con puntajes anterior y posterior, justificación y fecha. Las evidencias indican su versión disponible. Se conserva la condición de acceso a resultados y el informe opcional.

Los inicios por perfil, menús, textos iniciales, colores y componentes compartidos se conservan. No se añaden componentes compartidos ni se cambia el catálogo visual. Las pantallas administrativas y los flujos de CU08 y CU09 permanecen como estaban.

## Trabajo funcional que continúa pendiente

- Aplicar permisos de edición y presentación según fechas de convocatoria, en lugar de basarse exclusivamente en presentación o estado.
- Integrar el catálogo jerárquico de Item y sus identificadores con RegistroMerito y criterios.
- Separar y conservar Documento, VersionDocumento y las versiones de cada postulación/evaluación.
- Persistir las agrupaciones de observaciones y respuestas y admitir el envío de aclaraciones sin archivo. Las validaciones actuales todavía exigen adjunto; no se rotula ese campo como opcional antes de implementar la regla.
- Registrar el identificador del usuario y el objeto afectado en cada validación/actividad.
- Completar las relaciones y consultas del resto de casos, conservando las restricciones actuales de disponibilidad de resultados.

No se modificaron los modelos de datos, reglas de negocio, autenticación, persistencia ni controladores de guardado. El cambio de selección de Item/Subítem es interacción local de la vista sobre los valores que ya admite el formulario.

## Verificación

- Compilación TypeScript/Vite y lint.
- Renderizado React de nueve vistas sin errores: los tres inicios, registro, presentación, seguimiento, subsanaciones, revisión documental y resultados personales. Comprobada la presencia del selector inicial, agrupación de observaciones, versión y responsable de revisión. Esta comprobación no sustituye la revisión interactiva en navegador.
- Pruebas existentes: **41 de 42 aprobadas**. La restante intenta abrir el antecedente eliminado `docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html`; no corresponde a una regresión de estas vistas. No se recreó ese archivo histórico ni se cambiaron las pruebas para ocultar el fallo.

Relacionados: [[06-Interfaces/Identidad visual]] · [[06-Interfaces/Índice de interfaces]].
