# Diagramas de colaboración — Legajos

Actualizado el **16/10/2026** desde los editables `docs/Diagramas/Diagramas_Colaboracion.drawio` y `docs/Diagramas/Diagramas_Secuencia.drawio`, contrastados con `docs/Diagramas/DiagramaClases.drawio`.

## Alcance y fuentes

El documento de colaboración contiene **15 páginas, CU00–CU14**. El de secuencia contiene **18 páginas**: CU01 distingue registro inicial y actualización; CU07 distingue valoración y ajuste, clase magistral y entrevista. En colaboración, las variantes se agrupan en la página de su caso de uso.

Las entidades usan los nombres del modelo de dominio documentado en [[02-Análisis/Clases]]. Las interfaces y los controles describen la interacción BCE y no se agregan por ello al diagrama de clases de dominio. Un enlace de colaboración representa comunicación; no implica una asociación persistente ni una clave foránea adicional.

Los SVG se exportarán manualmente después de esta revisión. Los existentes en `docs/assets/` no se consideran actualizados por haber modificado los editables. Los antecedentes DOT y Mermaid de CU11–CU14 están en `docs/Diagramas/Fuentes_CU11_CU14/`; los editables Draw.io son la referencia actual.

## Convención visual

- Símbolos de actor, interfaz, control y entidad según el estilo acordado y la referencia `docs/S6_Diagrama de Colaboraciones.pptx`.
- Conexiones continuas entre participantes, con segmentos rectos y sin punta; flechas cortas de mensaje próximas a la conexión correspondiente. Los mensajes del mismo sentido pueden agruparse, conservando su numeración.
- Etiquetas transparentes y orientadas a lo largo del segmento. En secuencia, el texto se coloca sobre la línea del mensaje.
- En CU01–CU05, CU07 y CU11–CU13, la separación vertical entre entidades pasó de 230 a 184 unidades, una reducción del 20 %, sin reducir símbolos ni tipografía.
- CU00 conserva la distribución organizada por la usuaria. Los flujos de CU08 y CU09 se conservan; no se añadieron participantes ni actividades.

## Reglas y decisiones reflejadas

| Caso | Decisión |
| --- | --- |
| CU00 | Autenticar Usuario, crear Sesion y resolver el perfil y el inicio según rol: Docente, ComisionEvaluadora o Administrador. El perfil de comisión se resuelve mediante su membresía; el mensaje resumido no crea una asociación directa Usuario–ComisionEvaluadora. |
| CU01 | Consultar Rubro e Item. La consulta de subítems precarga el catálogo; el selector se ofrece únicamente al elegir un Item con hijos. Guardar cada RegistroMerito con su destino y conservar Documento y VersionDocumento. |
| CU01–CU02 | Presentar no bloquea por sí solo la edición. La edición ordinaria depende del plazo de una Convocatoria activa; sin convocatoria activa se permite actualizar. La fecha concreta que determina ese permiso se precisará en la implementación. |
| CU02 | Obtener la facultad antes de consultar sus convocatorias; comprobar el plazo antes de registrar Postulacion e identificar las versiones documentales presentadas. |
| CU03 | ObservacionDocumental es la agrupación; DetalleObservacion devuelve los problemas, documentos afectados y justificaciones. |
| CU04 | Subsanacion agrupa respuestas DetalleSubsanacion a DetalleObservacion. El borrador admite un archivo opcional; al enviar se crea y vincula VersionDocumento solamente si se aportó un archivo nuevo. Presentar una respuesta no equivale a aprobarla. |
| CU05 | Consultar legajos asignados a ComisionEvaluadora y recuperar Documento y VersionDocumento al revisar evidencias. |
| CU06 | Obtener desde Documento la VersionDocumento vigente y registrar ValidacionDocumento sobre la versión efectivamente revisada. |
| CU07 | Consultar RegistroMerito y CriterioCalificacion; registrar ValoracionMerito antes de calcular. Los ajustes se registran en AjustePuntaje; PuntajeRubro y EvaluacionLegajo reflejan el recálculo. Clase y entrevista se registran mediante PruebaEvaluacion. |
| CU08 | Conservar el registro de recomendaciones sobre EvaluacionLegajo. |
| CU09 | Conservar la generación de InformeEvaluacion con los participantes existentes, sin incorporar PuntajeRubro ni ValidacionDocumento. |
| CU10 | Consultar explícitamente AjustePuntaje además de ValoracionMerito, PuntajeRubro y EvaluacionLegajo. |
| CU11 | Consultar los resultados propios y su detalle: valoraciones, méritos, ajustes y evidencias versionadas. InformeEvaluacion es opcional. Se retiraron la entidad Publicacion y sus mensajes; no se añadió esa clase al modelo de dominio. |
| CU12 | Administrar Usuario, validar restricciones y registrar la operación en RegistroActividad. |
| CU13 | Consultar TablaCalificaciones, Rubro, CriterioCalificacion y el vínculo con Convocatoria; validar antes de persistir y registrar la operación. |
| CU14 | Administrar Convocatoria según la tabla vigente; distinguir el registro de una convocatoria nueva del cambio de estado de una existente y registrar la transición. |

La autoría de operaciones se implementará mediante Usuario y RegistroActividad, identificando inequívocamente el objeto afectado. No se introduce una relación adicional MiembroComision–ValidacionDocumento. Los diagramas de interacción no sustituyen las restricciones de integridad, de acceso ni las validaciones transaccionales del futuro modelo de datos.

## Comprobación lógica del 16/10/2026

Se cotejaron **370 mensajes de CU01–CU14** entre colaboración y secuencia: número y texto, participantes de dominio, conexiones entre participantes y origen/destino de los mensajes de las secuencias regeneradas. Se verificó el orden temporal de estas últimas y la correspondencia de sus entidades con las clases actuales. En CU08 y CU09 se compararon los mensajes con las secuencias existentes, conservando sus flujos.

CU00 se comprobó funcionalmente: acceso, Usuario, Sesion, perfiles y pantallas por rol. Su secuencia incluye respuestas y excepciones que la colaboración resume; por ello no se exige igualdad literal de cantidad ni numeración entre ambas vistas de CU00.

La revisión corrigió el orden facultad–convocatoria de CU02, la respuesta agrupada de CU03 y la diferencia entre archivo de borrador y versión enviada en CU04. También explicitó la precarga de subítems de CU01 y la consulta de criterios para los méritos disponibles de CU07. En CU10 se fijaron los extremos del vínculo con AjustePuntaje para que permanezca conectado al mover los objetos.

Resultado: **correspondencia lógica comprobada para CU00–CU14**. La usuaria validó visualmente la distribución. La exportación de SVG queda a cargo de la usuaria. Esta comprobación corresponde al modelo; no certifica que la interfaz haya implementado los cambios.

Los ajustes pendientes de interfaz se entregan en `docs/Ajustes_interfaz_pendientes.txt`. No se modificó el frontend durante esta revisión.

## Opciones de texto de Draw.io

Se comprobaron los siete archivos `.drawio` de `docs/Diagramas/`: todos sus elementos gráficos tienen activados **Texto formateado** (`html=1`) y **Convertir a etiquetas SVG** (`convertToSvg=1`). Se conservan símbolos, mensajes y distribución. Este ajuste configura las etiquetas; no genera ni sustituye archivos SVG.

## Catálogo de participantes y mensajes

Las tablas registran los participantes y mensajes de cada caso. En CU00, los números corresponden a la colaboración; la secuencia conserva sus respuestas y excepciones adicionales.

### 00 — CU00 - Iniciar sesión

Actor: Usuario (docente, comisión o administrador). Interfaces: FormularioInicioSesion, InicioDocente, InicioComision e InicioAdministrador. Control: ControlAutenticacion. Entidades: Usuario, Sesion, Docente, ComisionEvaluadora y Administrador.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Usuario (actor) | FormularioInicioSesion | abrirAcceso() |
| 2 | Usuario (actor) | FormularioInicioSesion | ingresarCredenciales(correo, contraseña, recordar) |
| 3 | FormularioInicioSesion | ControlAutenticacion | iniciarSesion(correo, contraseña, recordar) |
| 3.1 | ControlAutenticacion | Usuario | buscarPorCorreo(correo) |
| 3.2 | ControlAutenticacion | Usuario | verificarContraseña() |
| 3.3 | ControlAutenticacion | Usuario | consultarEstadoYRoles() |
| 3.4 | ControlAutenticacion | Sesion | [válido y autorizado] crearSesion(usuario, rol, recordar) |
| 4 | ControlAutenticacion | FormularioInicioSesion | mostrarInicioSegunRol(rol) |
| — | ControlAutenticacion | FormularioInicioSesion | [error]: mostrarMensaje() |
| 4.1.1 | ControlAutenticacion | Docente |  [Docente]obtenerPerfil(usuario) |
| 4.1.2 | Docente | ControlAutenticacion | Docente vinculado |
| 4.1.3 | ControlAutenticacion | InicioDocente |  [Docente]mostrar InicioDocente |
| 4.2.1 | ControlAutenticacion | ComisionEvaluadora |  [Comision]obtenerPerfil(usuario) |
| 4.2.2 | ComisionEvaluadora | ControlAutenticacion | ComisionEvaluadora vinculado |
| 4.2.3 | ControlAutenticacion | InicioComision |  [Comision]mostrar InicioComision |
| 4.3.1 | ControlAutenticacion | Administrador |  [Administrador]obtenerPerfil(usuario) |
| 4.3.2 | Administrador | ControlAutenticacion | Administrador vinculado |
| 4.3.3 | ControlAutenticacion | InicioAdministrador |  [Administrador]mostrar InicioAdministrador |

La secuencia conserva credenciales inválidas, cuenta/rol no autorizado, campos incompletos y fallo de servicio, sin crear una sesión válida en esos recorridos.

### 01 — CU01

#### Registro inicial

**Actor:** Docente.

**Interfaces:** FormularioLegajo.

**Controles:** ControlGestionLegajo.

**Entidades:** Rubro, LegajoDocente, RegistroMerito, Documento, VersionDocumento, Item, Convocatoria.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | FormularioLegajo | iniciarRegistro() |
| 2 | FormularioLegajo | ControlGestionLegajo | consultarRubros() |
| 3 | ControlGestionLegajo | Rubro | obtenerRubrosEInstrucciones() |
| 4 | Rubro | ControlGestionLegajo | rubrosEInstrucciones |
| 4.1 | ControlGestionLegajo | Item | consultarItemsDelRubro() |
| 4.2 | Item | ControlGestionLegajo | items |
| 4.3 | ControlGestionLegajo | Item | consultarSubitemsDeItemsConHijos() |
| 4.4 | Item | ControlGestionLegajo | subitemsPorItem |
| 5 | ControlGestionLegajo | FormularioLegajo | mostrarRubro() |
| 6 | Docente | FormularioLegajo | ingresarDatosYArchivos(item, subitemOpcional) |
| 7 | Docente | FormularioLegajo | previsualizarArchivo() |
| 8 | Docente | FormularioLegajo | avanzarORetroceder() |
| 9 | FormularioLegajo | ControlGestionLegajo | conservarBorradorYNavegar() |
| 10 | ControlGestionLegajo | FormularioLegajo | mostrarRubroDestino() |
| 10.1 | ControlGestionLegajo | Convocatoria | consultarConvocatoriaActivaYPlazoEdicion() |
| 10.2 | Convocatoria | ControlGestionLegajo | convocatoriaActivaYPlazo |
| 11 | Docente | FormularioLegajo | guardarMerito() |
| 12 | FormularioLegajo | ControlGestionLegajo | registrarMerito() |
| 13 | ControlGestionLegajo | RegistroMerito | registrarMeritoEnItemSeleccionado() |
| 14 | ControlGestionLegajo | Documento | [con evidencia] asociarDocumentoAlMerito() |
| 15 | ControlGestionLegajo | VersionDocumento | [con evidencia] registrarVersionInicial() |
| 16 | ControlGestionLegajo | LegajoDocente | incorporarMerito(merito) |
| 17 | ControlGestionLegajo | FormularioLegajo | mostrarConfirmacion() |

#### Actualización

**Actor:** Docente.

**Interfaces:** FormularioLegajo.

**Controles:** ControlGestionLegajo.

**Entidades:** Rubro, LegajoDocente, RegistroMerito, Documento, VersionDocumento, Item, Convocatoria.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | FormularioLegajo | seleccionarRubro() |
| 2 | FormularioLegajo | ControlGestionLegajo | consultarLegajo() |
| 3 | ControlGestionLegajo | LegajoDocente | obtenerLegajoEditable() |
| 4 | LegajoDocente | ControlGestionLegajo | legajoEditable |
| 5 | ControlGestionLegajo | Rubro | obtenerInstrucciones() |
| 6 | Rubro | ControlGestionLegajo | instrucciones |
| 6.1 | ControlGestionLegajo | Item | consultarItemsDelRubro() |
| 6.2 | Item | ControlGestionLegajo | items |
| 6.3 | ControlGestionLegajo | Item | consultarSubitemsDeItemsConHijos() |
| 6.4 | Item | ControlGestionLegajo | subitemsPorItem |
| 7 | ControlGestionLegajo | RegistroMerito | consultarMeritosRegistrados() |
| 8 | RegistroMerito | ControlGestionLegajo | datosMeritosEItemDeclarado |
| 8.1 | ControlGestionLegajo | Documento | consultarEvidenciasDelMerito() |
| 8.2 | Documento | ControlGestionLegajo | documentos |
| 9 | ControlGestionLegajo | FormularioLegajo | mostrarRubro() |
| 10 | Docente | FormularioLegajo | previsualizarDocumento() |
| 11 | FormularioLegajo | ControlGestionLegajo | solicitarArchivo() |
| 12 | ControlGestionLegajo | Documento | obtenerVersionVigente() |
| 12.1 | Documento | VersionDocumento | obtenerArchivoDeVersion(version) |
| 12.2 | VersionDocumento | Documento | archivoDeVersion |
| 13 | Documento | ControlGestionLegajo | archivoVigente |
| 14 | ControlGestionLegajo | FormularioLegajo | mostrarArchivo() |
| 15 | Docente | FormularioLegajo | modificarDatosYArchivos(item, subitemOpcional) |
| 16 | Docente | FormularioLegajo | guardarCambios() |
| 17 | FormularioLegajo | ControlGestionLegajo | actualizarMerito() |
| 18 | ControlGestionLegajo | Convocatoria | consultarConvocatoriaActivaYPlazoEdicion() |
| 19 | Convocatoria | ControlGestionLegajo | convocatoriaActivaYPlazo |
| 20 | ControlGestionLegajo | RegistroMerito | actualizarDatosEItemDelMerito() |
| 21 | ControlGestionLegajo | VersionDocumento | [si hay archivo nuevo] guardarNuevaVersion() |
| 22 | ControlGestionLegajo | Documento | aplicarCambiosDocumentales() |
| 23 | ControlGestionLegajo | FormularioLegajo | mostrarConfirmacion() |

### 02 — CU02

**Actor:** Docente.

**Interfaces:** PresentarLegajo.

**Controles:** ControlPresentacion.

**Entidades:** Docente, LegajoDocente, Rubro, Postulacion, Convocatoria, RegistroMerito, Documento, VersionDocumento.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | PresentarLegajo | solicitarPresentacion() |
| 2 | PresentarLegajo | ControlPresentacion | comprobarDocumentacion() |
| 2.1 | ControlPresentacion | Docente | obtenerFacultad() |
| 2.2 | Docente | ControlPresentacion | facultad |
| 2.3 | ControlPresentacion | Convocatoria | consultarConvocatoriasActivas(facultad) |
| 2.4 | Convocatoria | ControlPresentacion | convocatoriasYPlazos |
| 3 | ControlPresentacion | LegajoDocente | obtenerLegajoParaPresentar() |
| 3.1 | ControlPresentacion | RegistroMerito | consultarMeritosDelLegajo() |
| 3.2 | RegistroMerito | ControlPresentacion | meritos |
| 3.3 | ControlPresentacion | Documento | consultarEvidenciasDeMeritos() |
| 3.4 | Documento | ControlPresentacion | documentos |
| 3.5 | ControlPresentacion | VersionDocumento | obtenerVersionesPresentadas() |
| 3.6 | VersionDocumento | ControlPresentacion | versionesDocumentales |
| 4 | LegajoDocente | ControlPresentacion | datosLegajo |
| 5 | ControlPresentacion | Rubro | obtenerDocumentosRequeridos() |
| 6 | Rubro | ControlPresentacion | documentosRequeridos |
| 7 | ControlPresentacion | PresentarLegajo | mostrarResumenYAdvertencias() |
| 8 | Docente | PresentarLegajo | confirmarPresentacion(convocatoria) |
| 9 | PresentarLegajo | ControlPresentacion | presentarLegajo() |
| 9.1 | ControlPresentacion | Convocatoria | comprobarPlazoPresentacion() |
| 9.2 | Convocatoria | ControlPresentacion | estadoDelPlazo |
| 10 | ControlPresentacion | Postulacion | registrarPresentacion(fechaHora, convocatoria) |
| 11 | ControlPresentacion | LegajoDocente | actualizarEstadoDePresentacion() |
| 12 | ControlPresentacion | PresentarLegajo | mostrarConfirmacion() |

### 03 — CU03

**Actor:** Docente.

**Interfaces:** ConsultarLegajo, VistaDetalleObservacion.

**Controles:** ControlConsultaLegajo.

**Entidades:** LegajoDocente, ObservacionDocumental, DetalleObservacion.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | ConsultarLegajo | consultarEstadoYObservaciones() |
| 2 | ConsultarLegajo | ControlConsultaLegajo | consultarLegajo() |
| 3 | ControlConsultaLegajo | LegajoDocente | obtenerEstado() |
| 4 | LegajoDocente | ControlConsultaLegajo | estadoLegajo |
| 5 | ControlConsultaLegajo | ObservacionDocumental | obtenerObservacionesDelLegajo() |
| 6 | ObservacionDocumental | ControlConsultaLegajo | observaciones |
| 7 | ControlConsultaLegajo | ConsultarLegajo | mostrarEstadoYObservaciones() |
| 8 | Docente | ConsultarLegajo | seleccionarObservacion() |
| 9 | ConsultarLegajo | ControlConsultaLegajo | consultarDetalleObservacion() |
| 10 | ControlConsultaLegajo | ObservacionDocumental | obtenerDetalle() |
| 10.1 | ControlConsultaLegajo | DetalleObservacion | obtenerDetallesDeObservacion() |
| 10.2 | DetalleObservacion | ControlConsultaLegajo | problemasDocumentosYJustificaciones |
| 11 | ObservacionDocumental | ControlConsultaLegajo | datosObservacionAgrupada |
| 12 | ControlConsultaLegajo | VistaDetalleObservacion | mostrarDetalle() |

### 04 — CU04

**Actor:** Docente.

**Interfaces:** FormularioSubsanacion.

**Controles:** ControlSubsanacion.

**Entidades:** ObservacionDocumental, Subsanacion, Documento, VersionDocumento, DetalleObservacion, DetalleSubsanacion.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | FormularioSubsanacion | abrirSubsanacion() |
| 2 | FormularioSubsanacion | ControlSubsanacion | consultarObservacionesYPlazo() |
| 3 | ControlSubsanacion | ObservacionDocumental | obtenerObservacionesYFechaRegistro() |
| 4 | ObservacionDocumental | ControlSubsanacion | observacionesYFechaRegistro |
| 4.1 | ControlSubsanacion | DetalleObservacion | consultarProblemasPendientes() |
| 4.2 | DetalleObservacion | ControlSubsanacion | detallesObservacion |
| 5 | ControlSubsanacion | FormularioSubsanacion | mostrarObservacionesYPlazo() |
| 6 | Docente | FormularioSubsanacion | adjuntarCorrecciones() |
| 7 | Docente | FormularioSubsanacion | guardarCorrecciones() |
| 8 | FormularioSubsanacion | ControlSubsanacion | guardarBorrador() |
| 9 | ControlSubsanacion | Subsanacion | guardarCorreccionesPendientes() |
| 9.1 | ControlSubsanacion | DetalleSubsanacion | guardarRespuesta(problema, archivoOpcional) |
| 9.2 | DetalleSubsanacion | ControlSubsanacion | detallesRespuesta |
| 10 | ControlSubsanacion | FormularioSubsanacion | mostrarBorradorGuardado() |
| 11 | Docente | FormularioSubsanacion | enviarSubsanacion() |
| 12 | FormularioSubsanacion | ControlSubsanacion | confirmarEnvio() |
| 13 | ControlSubsanacion | ObservacionDocumental | obtenerFechaRegistro() |
| 14 | ObservacionDocumental | ControlSubsanacion | fechaRegistro |
| 15 | ControlSubsanacion | VersionDocumento | [si hay archivo nuevo] guardarVersionesCorregidas() |
| 16 | ControlSubsanacion | Documento | [si hay archivo nuevo] vincularVersionesCorregidas() |
| 17 | ControlSubsanacion | Subsanacion | registrarEnvio(fechaHora) |
| 17.1 | ControlSubsanacion | DetalleSubsanacion | incluirEnSubsanacionYVincularVersionOpcional() |
| 18 | ControlSubsanacion | FormularioSubsanacion | mostrarConfirmacionEnvio() |

### 05 — CU05

**Actor:** Comisión de Evaluación.

**Interfaces:** BuscarDocente, ConsultarLegajo.

**Controles:** ControlConsultaLegajo.

**Entidades:** ComisionEvaluadora, Docente, LegajoDocente, Documento, VersionDocumento.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comisión de Evaluación | BuscarDocente | buscarPorNombre() |
| 2 | BuscarDocente | ControlConsultaLegajo | consultarDocentesAsignados() |
| 3 | ControlConsultaLegajo | ComisionEvaluadora | obtenerLegajosAsignados() |
| 4 | ComisionEvaluadora | ControlConsultaLegajo | legajosAsignados |
| 5 | ControlConsultaLegajo | Docente | buscarPorNombreEnAsignados() |
| 6 | Docente | ControlConsultaLegajo | docentesEncontrados |
| 7 | ControlConsultaLegajo | BuscarDocente | mostrarDocentes() |
| 8 | Comisión de Evaluación | BuscarDocente | seleccionarDocente() |
| 9 | BuscarDocente | ControlConsultaLegajo | abrirLegajoAsignado() |
| 10 | ControlConsultaLegajo | LegajoDocente | obtenerLegajo() |
| 11 | LegajoDocente | ControlConsultaLegajo | datosLegajo |
| 11.1 | ControlConsultaLegajo | Documento | consultarDocumentosDeMeritosDelLegajo() |
| 11.2 | Documento | ControlConsultaLegajo | documentos |
| 11.3 | ControlConsultaLegajo | VersionDocumento | obtenerVersionVigente(documento) |
| 11.4 | VersionDocumento | ControlConsultaLegajo | archivoYVersion |
| 12 | ControlConsultaLegajo | ConsultarLegajo | mostrarLegajo() |

### 06 — CU06-C

**Actor:** Comité evaluador.

**Interfaces:** BuscarDocente, ConsultarLegajo, ValidarDocumento.

**Controles:** ControlConsultaLegajo, ControlValidacion Documento.

**Entidades:** Docente, LegajoDocente, Documento, ValidacionDocumento, VersionDocumento.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comité evaluador | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlConsultaLegajo | consultarDocente() |
| 3 | ControlConsultaLegajo | Docente | buscarDocente() |
| 4 | Docente | ControlConsultaLegajo | datosDocente |
| 5 | ControlConsultaLegajo | BuscarDocente | mostrarDocente() |
| 6 | Comité evaluador | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlConsultaLegajo | abrirLegajo() |
| 8 | ControlConsultaLegajo | LegajoDocente | obtenerLegajo() |
| 9 | LegajoDocente | ControlConsultaLegajo | datosLegajo |
| 10 | ControlConsultaLegajo | ConsultarLegajo | mostrarLegajo() |
| 11 | Comité evaluador | ConsultarLegajo | seleccionarDocumento() |
| 12 | ConsultarLegajo | ControlConsultaLegajo | solicitarDocumento() |
| 13 | ControlConsultaLegajo | Documento | obtenerDocumento() |
| 13.1 | Documento | VersionDocumento | obtenerVersionVigente(documento) |
| 13.2 | VersionDocumento | Documento | versionYArchivoParaValidacion |
| 14 | Documento | ControlConsultaLegajo | datosDocumento |
| 15 | ControlConsultaLegajo | ConsultarLegajo | mostrarDocumento() |
| 16 | Comité evaluador | ValidarDocumento | registrarVeredicto() |
| 17 | ValidarDocumento | ControlValidacion Documento | enviarValidacion() |
| 18 | ControlValidacion Documento | ValidacionDocumento | registrarValidacion(versionRevisada) |
| 19 | ValidacionDocumento | ControlValidacion Documento | confirmacionRegistro |
| 20 | ControlValidacion Documento | Documento | actualizarEstado() |
| 21 | Documento | ControlValidacion Documento | confirmacionActualizacion |
| 22 | ControlValidacion Documento | ValidarDocumento | mostrarConfirmacion() |

### 07 — CU07

#### Valoración, cálculo y ajustes

**Actor:** Comisión de Evaluación.

**Interfaces:** BuscarDocente, FormularioCalificacion.

**Controles:** ControlCalificacion.

**Entidades:** Docente, EvaluacionLegajo, TablaCalificaciones, ValoracionMerito, AjustePuntaje, PuntajeRubro, RegistroMerito, CriterioCalificacion.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comisión de Evaluación | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlCalificacion | consultarDocente() |
| 3 | ControlCalificacion | Docente | buscarPorNombre() |
| 4 | Docente | ControlCalificacion | datosDocente |
| 5 | ControlCalificacion | BuscarDocente | mostrarDocente() |
| 6 | Comisión de Evaluación | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlCalificacion | consultarEvaluacion() |
| 8 | ControlCalificacion | TablaCalificaciones | obtenerReglasVigentes() |
| 9 | TablaCalificaciones | ControlCalificacion | reglasYRestricciones |
| 9.1 | ControlCalificacion | RegistroMerito | consultarMeritosAprobados(evaluacion) |
| 9.2 | RegistroMerito | ControlCalificacion | meritosDisponibles |
| 9.3 | ControlCalificacion | CriterioCalificacion | consultarCriteriosAplicables(meritos, tabla) |
| 9.4 | CriterioCalificacion | ControlCalificacion | criteriosYCondiciones |
| 9.5 | ControlCalificacion | FormularioCalificacion | mostrarMeritosYCriterios() |
| 9.6 | Comisión de Evaluación | FormularioCalificacion | seleccionarMeritoCriterioYConfirmarCondiciones() |
| 9.7 | FormularioCalificacion | ControlCalificacion | guardarValoracion(datos) |
| 9.8 | ControlCalificacion | ValoracionMerito | registrarValoracion(merito, criterio, cantidad) |
| 9.9 | ValoracionMerito | ControlCalificacion | valoracionGuardada |
| 10 | ControlCalificacion | EvaluacionLegajo | calcularPuntajes() |
| 11 | EvaluacionLegajo | ControlCalificacion | puntajesActuales |
| 12 | ControlCalificacion | FormularioCalificacion | mostrarPuntajes() |
| 13 | Comisión de Evaluación | FormularioCalificacion | ajustarPuntajeYJustificar() |
| 14 | FormularioCalificacion | ControlCalificacion | guardarAjuste() |
| 15 | ControlCalificacion | ValoracionMerito | actualizarPuntajeDentroDeLimites() |
| 16 | ControlCalificacion | AjustePuntaje | registrarAjusteYJustificacion() |
| 17 | ControlCalificacion | PuntajeRubro | recalcularPuntajesPorRubro() |
| 18 | ControlCalificacion | EvaluacionLegajo | recalcularTotalYComprobarMinimo() |
| 19 | EvaluacionLegajo | ControlCalificacion | totalYCumplimientoMinimo |
| 20 | ControlCalificacion | FormularioCalificacion | mostrarPuntajesActualizados() |

#### Clase magistral

**Actor:** Comisión de Evaluación.

**Interfaces:** BuscarDocente, FormularioClase Magistral.

**Controles:** ControlCalificacion.

**Entidades:** Docente, LegajoDocente, CriterioCalificacion, PruebaEvaluacion, PuntajeRubro, EvaluacionLegajo.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comisión de Evaluación | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlCalificacion | consultarDocente() |
| 3 | ControlCalificacion | Docente | buscarPorNombre() |
| 4 | Docente | ControlCalificacion | datosDocente |
| 5 | ControlCalificacion | BuscarDocente | mostrarDocente() |
| 6 | Comisión de Evaluación | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlCalificacion | abrirLegajo() |
| 8 | ControlCalificacion | LegajoDocente | obtenerLegajo() |
| 9 | LegajoDocente | ControlCalificacion | datosLegajo |
| 10 | ControlCalificacion | BuscarDocente | mostrarLegajo() |
| 11 | Comisión de Evaluación | FormularioClase Magistral | abrirFormularioClaseMagistral() |
| 12 | FormularioClase Magistral | ControlCalificacion | consultarCriteriosClaseMagistral() |
| 13 | ControlCalificacion | CriterioCalificacion | obtenerCriteriosYLimites() |
| 14 | CriterioCalificacion | ControlCalificacion | criteriosYLimites |
| 15 | ControlCalificacion | FormularioClase Magistral | mostrarFormulario() |
| 16 | Comisión de Evaluación | FormularioClase Magistral | registrarCalificaciones() |
| 17 | FormularioClase Magistral | ControlCalificacion | guardarClaseMagistral() |
| 18 | ControlCalificacion | PruebaEvaluacion | registrarClaseMagistralDentroDeLimites() |
| 19 | ControlCalificacion | PuntajeRubro | actualizarPuntajeDelRubro() |
| 20 | ControlCalificacion | EvaluacionLegajo | recalcularTotalYComprobarMinimo() |
| 21 | EvaluacionLegajo | ControlCalificacion | totalYCumplimientoMinimo |
| 22 | ControlCalificacion | FormularioClase Magistral | mostrarConfirmacionYPuntaje() |

#### Entrevista personal

**Actor:** Comisión de Evaluación.

**Interfaces:** BuscarDocente, FormularioEntrevista.

**Controles:** ControlCalificacion.

**Entidades:** Docente, LegajoDocente, CriterioCalificacion, PruebaEvaluacion, PuntajeRubro, EvaluacionLegajo.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comisión de Evaluación | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlCalificacion | consultarDocente() |
| 3 | ControlCalificacion | Docente | buscarPorNombre() |
| 4 | Docente | ControlCalificacion | datosDocente |
| 5 | ControlCalificacion | BuscarDocente | mostrarDocente() |
| 6 | Comisión de Evaluación | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlCalificacion | abrirLegajo() |
| 8 | ControlCalificacion | LegajoDocente | obtenerLegajo() |
| 9 | LegajoDocente | ControlCalificacion | datosLegajo |
| 10 | ControlCalificacion | BuscarDocente | mostrarLegajo() |
| 11 | Comisión de Evaluación | FormularioEntrevista | abrirFormularioEntrevista() |
| 12 | FormularioEntrevista | ControlCalificacion | consultarCriteriosEntrevista() |
| 13 | ControlCalificacion | CriterioCalificacion | obtenerCriteriosYLimites() |
| 14 | CriterioCalificacion | ControlCalificacion | criteriosYLimites |
| 15 | ControlCalificacion | FormularioEntrevista | mostrarFormulario() |
| 16 | Comisión de Evaluación | FormularioEntrevista | registrarPuntaje() |
| 17 | FormularioEntrevista | ControlCalificacion | guardarEntrevista() |
| 18 | ControlCalificacion | PruebaEvaluacion | registrarEntrevistaDentroDeLimites() |
| 19 | ControlCalificacion | PuntajeRubro | actualizarPuntajeDelRubro() |
| 20 | ControlCalificacion | EvaluacionLegajo | recalcularTotalYComprobarMinimo() |
| 21 | EvaluacionLegajo | ControlCalificacion | totalYCumplimientoMinimo |
| 22 | ControlCalificacion | FormularioEntrevista | mostrarConfirmacionYPuntaje() |

### 08 — CU08-C

**Actor:** Comité evaluador.

**Interfaces:** BuscarDocente, FormularioRecomendacion.

**Controles:** ControlRecomendacion.

**Entidades:** Docente, EvaluacionLegajo.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comité evaluador | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlRecomendacion | consultarDocente() |
| 3 | ControlRecomendacion | Docente | buscarDocente() |
| 4 | Docente | ControlRecomendacion | datosDocente |
| 5 | ControlRecomendacion | BuscarDocente | mostrarDocente() |
| 6 | Comité evaluador | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlRecomendacion | consultarRatificacion() |
| 8 | ControlRecomendacion | EvaluacionLegajo | obtenerEvaluacion() |
| 9 | EvaluacionLegajo | ControlRecomendacion | datosEvaluacion |
| 10 | ControlRecomendacion | BuscarDocente | mostrarRatificacion() |
| 11 | Comité evaluador | BuscarDocente | abrirFormulario() |
| 12 | BuscarDocente | ControlRecomendacion | solicitarFormulario() |
| 13 | ControlRecomendacion | FormularioRecomendacion | mostrarFormulario() |
| 14 | Comité evaluador | FormularioRecomendacion | emitirRecomendacion() |
| 15 | FormularioRecomendacion | ControlRecomendacion | registrarRecomendacion() |
| 16 | ControlRecomendacion | EvaluacionLegajo | guardarRecomendacion() |

### 09 — CU09-C

**Actor:** Comité evaluador.

**Interfaces:** BuscarDocente, ConsultarLegajo, FormularioInforme.

**Controles:** ControlInformeEvaluacion.

**Entidades:** Docente, LegajoDocente, EvaluacionLegajo, InformeEvaluacion.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Comité evaluador | BuscarDocente | buscarDocente() |
| 2 | BuscarDocente | ControlInformeEvaluacion | consultarDocente() |
| 3 | ControlInformeEvaluacion | Docente | buscarDocente() |
| 4 | Docente | ControlInformeEvaluacion | datosDocente |
| 5 | ControlInformeEvaluacion | BuscarDocente | mostrarDocente() |
| 6 | Comité evaluador | BuscarDocente | seleccionarDocente() |
| 7 | BuscarDocente | ControlInformeEvaluacion | solicitarLegajo() |
| 8 | ControlInformeEvaluacion | LegajoDocente | obtenerLegajo() |
| 9 | LegajoDocente | ControlInformeEvaluacion | datosLegajo |
| 10 | ControlInformeEvaluacion | ConsultarLegajo | mostrarLegajo() |
| 11 | Comité evaluador | ConsultarLegajo | configurarInforme() |
| 12 | ConsultarLegajo | ControlInformeEvaluacion | solicitarFormularioParametros() |
| 13 | ControlInformeEvaluacion | FormularioInforme | mostrarFormulario() |
| 14 | Comité evaluador | FormularioInforme | definirParametros() |
| 15 | FormularioInforme | ControlInformeEvaluacion | generarInforme(parametros) |
| 16 | ControlInformeEvaluacion | EvaluacionLegajo | obtenerEvaluacion() |
| 17 | EvaluacionLegajo | ControlInformeEvaluacion | datosEvaluacion |
| 18 | ControlInformeEvaluacion | InformeEvaluacion | registrarInforme(parametros, datosEvaluacion) |

### 10 — CU10-C

**Actor:** Docente.

**Interfaces:** ConsultarLegajo, DetalleEvaluacion.

**Controles:** ControlConsulta Evaluacion.

**Entidades:** LegajoDocente, EvaluacionLegajo, PuntajeRubro, ValoracionMerito, AjustePuntaje.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | ConsultarLegajo | abrirLegajo() |
| 2 | ConsultarLegajo | ControlConsulta Evaluacion | solicitarLegajo() |
| 3 | ControlConsulta Evaluacion | LegajoDocente | obtenerLegajo() |
| 4 | LegajoDocente | ControlConsulta Evaluacion | datosLegajo |
| 5 | ControlConsulta Evaluacion | ConsultarLegajo | mostrarLegajo() |
| 6 | Docente | ConsultarLegajo | abrirDetalleEvaluacion() |
| 7 | ConsultarLegajo | ControlConsulta Evaluacion | consultarEvaluacion() |
| 8 | ControlConsulta Evaluacion | EvaluacionLegajo | obtenerEvaluacion() |
| 9 | EvaluacionLegajo | ControlConsulta Evaluacion | datosEvaluacion |
| 10 | ControlConsulta Evaluacion | PuntajeRubro | obtenerPuntajes() |
| 11 | PuntajeRubro | ControlConsulta Evaluacion | puntajesPorRubro |
| 12 | ControlConsulta Evaluacion | ValoracionMerito | obtenerCalificaciones() |
| 13 | ValoracionMerito | ControlConsulta Evaluacion | detalleCalificaciones |
| 13.1 | ControlConsulta Evaluacion | AjustePuntaje | consultarAjustesDeLaEvaluacionPorRubro() |
| 13.2 | AjustePuntaje | ControlConsulta Evaluacion | historialDeAjustesYJustificaciones |
| 14 | ControlConsulta Evaluacion | DetalleEvaluacion | mostrarDetalleEvaluacion() |

### 11 — CU11 - Consultar resultados

**Actor:** Docente.

**Interfaces:** Consultar resultados.

**Controles:** ControlConsultaResultados.

**Entidades:** Usuario, Docente, EvaluacionLegajo, InformeEvaluacion, PuntajeRubro, ValoracionMerito, RegistroMerito, AjustePuntaje, Documento, VersionDocumento.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Docente | Consultar resultados | abrirMisResultados() |
| 2 | Consultar resultados | ControlConsultaResultados | solicitarConsulta(cuentaActual) |
| 3 | ControlConsultaResultados | Usuario | verificarCuentaActivaYRol() |
| 4 | Usuario | ControlConsultaResultados | datosCuenta / roles |
| 5 | ControlConsultaResultados | Docente | obtenerDocenteVinculado() |
| 6 | Docente | ControlConsultaResultados | docente propio |
| 7 | ControlConsultaResultados | EvaluacionLegajo | consultarEstadoYPuntajes(docente) |
| 8 | EvaluacionLegajo | PuntajeRubro | consultarPuntajesPorRubro() |
| 9 | PuntajeRubro | EvaluacionLegajo | puntajesPorRubro |
| 10 | EvaluacionLegajo | ControlConsultaResultados | evaluación y puntajes |
| 11 | ControlConsultaResultados | InformeEvaluacion | obtenerInformeFinal(docente) [si existe] |
| 12 | InformeEvaluacion | ControlConsultaResultados | instantánea del informe |
| 13 | ControlConsultaResultados | Consultar resultados | mostrar resultados / estado |
| 14 | Docente | Consultar resultados | abrirDetalle(rubro) |
| 15 | Consultar resultados | ControlConsultaResultados | solicitarDetalle(rubro) |
| 16 | ControlConsultaResultados | EvaluacionLegajo | consultarDetalleEvaluacion() |
| 16.1 | ControlConsultaResultados | ValoracionMerito | consultarValoraciones(evaluacion) |
| 16.2 | ValoracionMerito | ControlConsultaResultados | valoraciones |
| 16.3 | ControlConsultaResultados | RegistroMerito | consultarMeritosValorados() |
| 16.4 | RegistroMerito | ControlConsultaResultados | meritos |
| 16.5 | ControlConsultaResultados | AjustePuntaje | consultarAjustesPorRubro(evaluacion) |
| 16.6 | AjustePuntaje | ControlConsultaResultados | ajustesYJustificaciones |
| 16.7 | ControlConsultaResultados | Documento | consultarEvidenciasDeMeritos() |
| 16.8 | Documento | ControlConsultaResultados | documentos |
| 16.9 | ControlConsultaResultados | VersionDocumento | obtenerVersionesDeLasEvidencias() |
| 16.10 | VersionDocumento | ControlConsultaResultados | versionesYArchivos |
| 17 | EvaluacionLegajo | ControlConsultaResultados | detalle disponible |
| 18 | ControlConsultaResultados | Consultar resultados | mostrar detalle |

### 12 — CU12 - Administrar usuarios y roles

**Actor:** Administrador.

**Interfaces:** Usuarios y roles.

**Controles:** ControlUsuarios, ValidadorUsuario.

**Entidades:** Usuario, RegistroActividad.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Administrador | Usuarios y roles | abrir / filtrar usuarios |
| 2 | Usuarios y roles | ControlUsuarios | buscarUsuarios(filtro, rol) |
| 3 | ControlUsuarios | Usuario | filtrar() |
| 4 | Usuario | ControlUsuarios | coincidencias |
| 5 | ControlUsuarios | Usuarios y roles | mostrar resultados |
| 6 | Administrador | Usuarios y roles | nuevoUsuario() / editarUsuario(id) |
| 7 | Usuarios y roles | ControlUsuarios | cargarUsuario(id) [si edición] |
| 8 | ControlUsuarios | Usuario | obtenerUsuario(id) |
| 9 | Usuario | ControlUsuarios | datos actuales |
| 10 | ControlUsuarios | Usuarios y roles | mostrar formulario |
| 11 | Administrador | Usuarios y roles | guardar(datos) |
| 12 | Usuarios y roles | ControlUsuarios | guardarUsuario(datos) |
| 13 | ControlUsuarios | ValidadorUsuario | validar campos y restricciones |
| 14 | ValidadorUsuario | ControlUsuarios | errores o validación correcta |
| 15 | ControlUsuarios | Usuario | insertar / reemplazar usuario [válido] |
| 16 | Usuario | ControlUsuarios | resultado |
| 17 | ControlUsuarios | RegistroActividad | registrar(actor, operación, objeto, fecha) |
| 18 | ControlUsuarios | Usuarios y roles | confirmar o mostrar errores |

### 13 — CU13 - Configurar tabla de calificaciones

**Actor:** Administrador.

**Interfaces:** Tabla de calificaciones.

**Controles:** ControlTabla, ValidadorTabla.

**Entidades:** TablaCalificaciones, Convocatoria, RegistroActividad, CriterioCalificacion, Rubro.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Administrador | Tabla de calificaciones | consultarVersiones() |
| 2 | Tabla de calificaciones | ControlTabla | listarVersiones() |
| 3 | ControlTabla | TablaCalificaciones | obtener versiones, vigencia y criterios |
| 3.1 | ControlTabla | Rubro | consultarRubrosDeTabla(version) |
| 3.2 | Rubro | ControlTabla | rubrosYTopes |
| 4 | TablaCalificaciones | ControlTabla | datos de tabla |
| 5 | ControlTabla | Tabla de calificaciones | mostrar versión y rubros |
| 6 | Administrador | Tabla de calificaciones | seleccionarRubro() / editarCriterio() |
| 7 | Tabla de calificaciones | ControlTabla | solicitar criterios y topes |
| 8 | ControlTabla | TablaCalificaciones | obtenerCriteriosYTopes() |
| 8.1 | TablaCalificaciones | CriterioCalificacion | consultarCriteriosDeLaTabla() |
| 8.2 | CriterioCalificacion | TablaCalificaciones | criteriosYLimites |
| 9 | TablaCalificaciones | ControlTabla | criterios y topes |
| 10 | ControlTabla | Tabla de calificaciones | mostrar criterios |
| 11 | Administrador | Tabla de calificaciones | crearNuevaVersion() [si bloqueada] |
| 12 | Tabla de calificaciones | ControlTabla | duplicarVersion() |
| 13 | ControlTabla | TablaCalificaciones | copiar como borrador |
| 14 | TablaCalificaciones | ControlTabla | nueva versión |
| 15 | Administrador | Tabla de calificaciones | guardar borrador / publicar |
| 16 | Tabla de calificaciones | ControlTabla | guardarConfiguración(datos, acción) |
| 17 | ControlTabla | Convocatoria | comprobar vínculo con convocatoria |
| 18 | Convocatoria | ControlTabla | estado de vínculo |
| 19 | ControlTabla | ValidadorTabla | validar vigencia, criterios y máximos |
| 20 | ValidadorTabla | ControlTabla | errores o válido |
| 21 | ControlTabla | TablaCalificaciones | persistir borrador o versión vigente [válido] |
| 22 | TablaCalificaciones | ControlTabla | resultado |
| 23 | ControlTabla | RegistroActividad | registrar operación |
| 24 | ControlTabla | Tabla de calificaciones | confirmar o mostrar errores |

### 14 — CU14 - Gestionar convocatorias

**Actor:** Administrador.

**Interfaces:** Convocatorias.

**Controles:** ControlConvocatorias, ValidadorConvocatoria.

**Entidades:** Convocatoria, TablaCalificaciones, RegistroActividad.

| N.º | Origen | Destino | Mensaje |
| --- | --- | --- | --- |
| 1 | Administrador | Convocatorias | buscar por código, facultad o estado |
| 2 | Convocatorias | ControlConvocatorias | buscarConvocatorias(filtro) |
| 3 | ControlConvocatorias | Convocatoria | filtrar() |
| 4 | Convocatoria | ControlConvocatorias | coincidencias |
| 5 | ControlConvocatorias | Convocatorias | mostrar convocatorias |
| 6 | Administrador | Convocatorias | registrarNueva() / seleccionarExistente() |
| 7 | Convocatorias | ControlConvocatorias | enviar datos / cargar(id) |
| 8 | ControlConvocatorias | TablaCalificaciones | comprobar tabla vigente y período |
| 9 | TablaCalificaciones | ControlConvocatorias | tabla y vigencia |
| 10 | ControlConvocatorias | ValidadorConvocatoria | validar convocatoria nueva |
| 11 | ValidadorConvocatoria | ControlConvocatorias | errores o válido |
| 12 | ControlConvocatorias | Convocatoria | insertar nueva convocatoria [válida] |
| 13 | Administrador | Convocatorias | cambiarEstado(id, estado) [existente] |
| 14 | Convocatorias | ControlConvocatorias | cambiarEstado(id, estado) |
| 15 | ControlConvocatorias | Convocatoria | actualizar solo estado |
| 16 | Convocatoria | ControlConvocatorias | resultado |
| 17 | ControlConvocatorias | RegistroActividad | registrar responsable, transición, objeto y fecha |
| 18 | ControlConvocatorias | Convocatorias | confirmar o mostrar errores |

## Documentación relacionada

- [[03-Diseño UML/Índice de diagramas]].
- [[02-Análisis/Clases]].
- [[04-Implementación/Interfaces/Evolución funcional#Ajustes pendientes de interfaz (acuerdos originales)]].
