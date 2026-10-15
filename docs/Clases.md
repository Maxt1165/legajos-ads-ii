Aquí tienes el modelo transformado a Markdown, con una tabla por clase, listo para pegar en Obsidian.

> Nota: en las relaciones, `OtraClase (m)` indica la multiplicidad del lado de `OtraClase`; `en EstaClase: m` indica la multiplicidad del lado de la clase actual.

\---

# Modelo de clases — Legajos

## Facultad

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|codigoFacultad|
|Atributo|String|private|nombre|
|Método|void|public|asignarDepartamento(depto: DepartamentoAcademico)|
|Relación|Asociación|—|DepartamentoAcademico (1..\*); en Facultad: 1|
|Relación|Asociación|—|Convocatoria (0..\*); en Facultad: 1|

## DepartamentoAcademico

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|nombre|
|Método|void|public|adscribirDocente(docente: Docente)|
|Relación|Asociación|—|Facultad (1); en DepartamentoAcademico: 1..\*|
|Relación|Asociación|—|Docente (1..\*); en DepartamentoAcademico: 1|
|Relación|Asociación|—|ComisionEvaluadora (0..\*); en DepartamentoAcademico: 1|

## Docente

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|nombresApellidos|
|Atributo|Categoria|private|categoria|
|Atributo|Modalidad|private|modalidad|
|Atributo|Regimen|private|regimenDedicacion|
|Atributo|Date|private|fechaNombramiento|
|Método|void|public|actualizarDatos(datos: DatosDocente)|
|Relación|Asociación|—|DepartamentoAcademico (1); en Docente: 1..\*|
|Relación|Asociación|—|Usuario (0..1); en Docente: 1|
|Relación|Asociación|—|MiembroComision (0..\*); en Docente: 0..1|
|Relación|Asociación|—|Postulacion (0..\*); en Docente: 1|
|Relación|Asociación|—|LegajoDocente (1); en Docente: 1|

## Usuario

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|nombre|
|Atributo|String|private|correoInstitucional|
|Atributo|EstadoCuenta|private|estadoCuenta|
|Método|void|public|activar()|
|Método|void|public|desactivar()|
|Relación|Asociación|—|Docente (1); en Usuario: 0..1|
|Relación|Asociación|—|Rol (1..*); en Usuario: 0..*|
|Relación|Asociación|—|RegistroActividad (0..\*); en Usuario: 1|
|Relación|Asociación|—|MiembroComision (0..1); en Usuario: —|

## Rol

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|NombreRol|private|nombre|
|Atributo|Set<Permiso>|private|permisos|
|Método|Boolean|public|concede(permiso: Permiso)|
|Relación|Asociación|—|Usuario (0..*); en Rol: 1..*|
|Relación|Asociación|—|Permiso (1..*); en Rol: 0..*|

## RegistroActividad

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|DateTime|private|fechaHora|
|Atributo|String|private|operacion|
|Atributo|String|private|objetoAfectado|
|Método|void|public|registrarCambio()|
|Relación|Asociación|—|Usuario (1); en RegistroActividad: 0..\*|

## Convocatoria

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|TipoProceso|private|tipoProceso|
|Atributo|Date|private|fechaApertura|
|Atributo|Date|private|fechaCierre|
|Atributo|String|private|numeroResolucionAutorizacion|
|Atributo|EstadoConvocatoria|private|estado|
|Método|void|public|abrir()|
|Método|void|public|cerrar()|
|Relación|Asociación|—|Facultad (1); en Convocatoria: 0..\*|
|Relación|Asociación|—|Postulacion (0..\*); en Convocatoria: 1|
|Relación|Asociación|—|ComisionEvaluadora (1..\*); en Convocatoria: 1|
|Relación|Asociación|—|TablaCalificaciones (1); en Convocatoria: 0..\*|

## Postulacion

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|DateTime|private|fechaHoraPresentacion|
|Atributo|EstadoPostulacion|private|estado|
|Atributo|Categoria?|private|categoriaSolicitada|
|Método|void|public|presentar()|
|Método|void|public|cambiarEstado(nuevo: EstadoPostulacion)|
|Relación|Asociación|—|Convocatoria (1); en Postulacion: 0..\*|
|Relación|Asociación|—|Docente (1); en Postulacion: 0..\*|
|Relación|Asociación|—|LegajoDocente (1); en Postulacion: 0..\*|
|Relación|Asociación|—|Subsanacion (0..1); en Postulacion: 1|
|Relación|Asociación|—|EvaluacionLegajo (0..1); en Postulacion: 1|

## LegajoDocente

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|codigoLegajo|
|Atributo|Date|private|fechaApertura|
|Atributo|EstadoLegajo|private|estado|
|Método|void|public|incorporarDocumento(doc: Documento)|
|Método|Lista|public|consultarFaltantes(tabla: TablaCalificaciones)|
|Relación|Asociación|—|Docente (1); en LegajoDocente: 1|
|Relación|Asociación|—|Postulacion (0..\*); en LegajoDocente: 1|
|Relación|Asociación|—|Documento (0..\*); en LegajoDocente: 1|
|Relación|Asociación|—|RegistroMerito (0..\*); en LegajoDocente: 1|

## ComisionEvaluadora

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Date|private|fechaInstalacion|
|Método|void|public|instalar(fecha: Date)|
|Método|InformeEvaluacion|public|emitirInforme()|
|Relación|Asociación|—|Convocatoria (1); en ComisionEvaluadora: 1..\*|
|Relación|Asociación|—|DepartamentoAcademico (1); en ComisionEvaluadora: 0..\*|
|Relación|Asociación|—|MiembroComision (1..\*); en ComisionEvaluadora: 1|
|Relación|Asociación|—|InformeEvaluacion (0..\*); en ComisionEvaluadora: 1|

## MiembroComision

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|CargoComision|private|cargo|
|Atributo|Date|private|fechaIncorporacion|
|Atributo|Date?|private|fechaTermino|
|Método|void|public|registrarParticipacion()|
|Relación|Asociación|—|ComisionEvaluadora (1); en MiembroComision: 1..\*|
|Relación|Asociación|—|Docente (0..1); en MiembroComision: 0..\*|
|Relación|Asociación|—|ValidacionDocumento (0..\*); en MiembroComision: 1|
|Relación|Asociación|—|Usuario (0..1); en MiembroComision: —|

## TablaCalificaciones

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|version|
|Atributo|Periodo|private|vigencia|
|Atributo|Decimal|private|puntajeMinimo = 55|
|Método|Decimal|public|calcularPuntaje(evaluacion: EvaluacionLegajo)|
|Método|Boolean|public|cumpleMinimo(puntaje: Decimal)|
|Relación|Asociación|—|Convocatoria (0..\*); en TablaCalificaciones: 1|
|Relación|Asociación|—|Rubro (1..\*); en TablaCalificaciones: 1|

## Rubro

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Integer {1..11}|private|numero|
|Atributo|String|private|nombre|
|Atributo|Decimal|private|puntajeMaximo|
|Atributo|String|private|instrucciones|
|Método|Decimal|public|limitarPuntaje(valor: Decimal)|
|Relación|Asociación|—|TablaCalificaciones (1); en Rubro: 1..\*|
|Relación|Asociación|—|Subitem (1..\*); en Rubro: 1|
|Relación|Asociación|—|PuntajeRubro (0..\*); en Rubro: 1|

## Subitem

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|denominacion|
|Atributo|String|private|documentacionRequerida|
|Atributo|String|private|datosRequeridos|
|Atributo|Decimal?|private|puntajeMaximo|
|Atributo|String|private|instrucciones|
|Método|Boolean|public|exigeEvidencia()|
|Relación|Asociación|—|Rubro (1); en Subitem: 1..\*|
|Relación|Asociación|—|CriterioCalificacion (1..\*); en Subitem: 1|

## CriterioCalificacion

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|descripcion|
|Atributo|Decimal|private|puntajeUnidad|
|Atributo|Decimal?|private|limiteAplicable|
|Atributo|String?|private|reglaExclusion|
|Atributo|String?|private|reglaBonificacion|
|Método|Decimal|public|calcular(merito: RegistroMerito)|
|Relación|Asociación|—|Subitem (1); en CriterioCalificacion: 1..\*|
|Relación|Asociación|—|CalificacionItem (0..\*); en CriterioCalificacion: 1|

## EvaluacionLegajo

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|DateTime|private|fechaInicio|
|Atributo|DateTime?|private|fechaConclusion|
|Atributo|EstadoEvaluacion|private|estado|
|Atributo|Decimal|private|puntajeTotal|
|Atributo|Boolean|private|cumpleMinimo|
|Atributo|String?|private|recomendacion|
|Método|Decimal|public|calcularTotal()|
|Método|void|public|registrarConclusion(resultado: Resultado, texto: String)|
|Relación|Asociación|—|Postulacion (1); en EvaluacionLegajo: 0..1|
|Relación|Asociación|—|PuntajeRubro (0..11); en EvaluacionLegajo: 1|
|Relación|Asociación|—|PruebaEvaluacion (0..2); en EvaluacionLegajo: 1|
|Relación|Asociación|—|InformeEvaluacion (0..1); en EvaluacionLegajo: 1..\*|
|Relación|Asociación|—|ValidacionDocumento (0..\*); en EvaluacionLegajo: 1|
|Relación|Asociación|—|ObservacionDocumental (0..\*); en EvaluacionLegajo: 1|

## PuntajeRubro

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Decimal|private|puntajeCalculado|
|Atributo|Decimal|private|puntajeFinal|
|Atributo|String?|private|observaciones|
|Método|Decimal|public|consolidar()|
|Método|AjustePuntaje|public|ajustar(valor: Decimal, motivo: String)|
|Relación|Asociación|—|Rubro (1); en PuntajeRubro: 0..\*|
|Relación|Asociación|—|AjustePuntaje (0..\*); en PuntajeRubro: 1|
|Relación|Asociación|—|CalificacionItem (0..\*); en PuntajeRubro: 1|
|Relación|Asociación|—|EvaluacionLegajo (1); en PuntajeRubro: 0..11|

## CalificacionItem

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Decimal|private|puntajeAsignado|
|Método|void|public|asignarPuntaje(valor: Decimal)|
|Relación|Asociación|—|CriterioCalificacion (1); en CalificacionItem: 0..\*|
|Relación|Asociación|—|PuntajeRubro (1); en CalificacionItem: 0..\*|

## AjustePuntaje

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Decimal|private|puntajeAnterior|
|Atributo|Decimal|private|puntajeNuevo|
|Atributo|String|private|justificacion|
|Atributo|DateTime|private|fechaHora|
|Método|Decimal|public|diferencia()|
|Relación|Asociación|—|PuntajeRubro (1); en AjustePuntaje: 0..\*|

## PruebaEvaluacion

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|TipoPrueba|private|tipo|
|Atributo|Date|private|fecha|
|Atributo|String?|private|observaciones|
|Atributo|Decimal|private|puntaje|
|Método|void|public|calificar(puntaje: Decimal)|
|Relación|Asociación|—|EvaluacionLegajo (1); en PruebaEvaluacion: 0..2|

## InformeEvaluacion

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|numero|
|Atributo|Integer|private|version|
|Atributo|Date|private|fechaEmision|
|Atributo|URI|private|referenciaContenido|
|Atributo|EstadoPublicacion|private|estadoPublicacion|
|Atributo|DateTime?|private|fechaPublicacion|
|Método|void|public|generar()|
|Relación|Asociación|—|EvaluacionLegajo (1..\*); en InformeEvaluacion: 0..1|
|Relación|Asociación|—|ComisionEvaluadora (1); en InformeEvaluacion: 0..\*|

## ValidacionDocumento

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|DecisionValidacion|private|decision|
|Atributo|String|private|justificacion|
|Atributo|DateTime|private|fechaHora|
|Método|void|public|emitir(decision: DecisionValidacion, motivo: String)|
|Relación|Asociación|—|EvaluacionLegajo (1); en ValidacionDocumento: 0..\*|
|Relación|Asociación|—|VersionDocumento (1); en ValidacionDocumento: 0..\*|
|Relación|Asociación|—|MiembroComision (1); en ValidacionDocumento: 0..\*|

## ObservacionDocumental

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|descripcionOmision|
|Atributo|Date|private|fechaLimite|
|Atributo|EstadoObservacion|private|estado|
|Método|void|public|marcarSubsanada()|
|Método|Boolean|public|estaDentroPlazo(fecha: Date)|
|Relación|Asociación|—|EvaluacionLegajo (1); en ObservacionDocumental: 0..\*|
|Relación|Asociación|—|Documento (0..1); en ObservacionDocumental: 0..\*|
|Relación|Asociación|—|Subsanacion (1); en ObservacionDocumental: 0..\*|

## Subsanacion

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|DateTime|private|fechaHoraPresentacion|
|Atributo|EstadoRevision|private|estadoRevision|
|Método|void|public|presentar()|
|Método|void|public|adjuntar(doc: Documento)|
|Relación|Asociación|—|Postulacion (1); en Subsanacion: 0..1|
|Relación|Asociación|—|Documento (0..1); en Subsanacion: 0..\*|
|Relación|Asociación|—|ObservacionDocumental (0..\*); en Subsanacion: 1|

## Documento

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|denominacion|
|Atributo|TipoDocumento|private|tipoDocumento|
|Atributo|DateTime|private|fechaRegistro|
|Método|VersionDocumento|public|agregarVersion(archivo: Archivo)|
|Método|VersionDocumento|public|obtenerVersionVigente()|
|Relación|Asociación|—|LegajoDocente (1); en Documento: 0..\*|
|Relación|Asociación|—|VersionDocumento (1..\*); en Documento: 1|
|Relación|Asociación|—|Subsanacion (0..1); en Documento: 0..\*|
|Relación|Asociación|—|ObservacionDocumental (0..\*); en Documento: 0..1|

## VersionDocumento

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|Integer|private|numeroVersion|
|Atributo|String|private|nombreArchivo|
|Atributo|DateTime|private|fechaHoraEntrega|
|Atributo|URI|private|referenciaArchivo|
|Método|Archivo|public|previsualizar()|
|Relación|Asociación|—|ValidacionDocumento (0..\*); en VersionDocumento: 1|
|Relación|Asociación|—|Documento (1); en VersionDocumento: 1..\*|

## RegistroMerito

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Atributo|String|private|descripcion|
|Atributo|Date|private|fechaMerito|
|Método|void|public|asociarEvidencia(doc: Documento)|
|Relación|Asociación|—|LegajoDocente (1); en RegistroMerito: 0..\*|

## «enumeration» Permiso

|Elemento|Tipo|Visibilidad|Detalle|
|-|-|-|-|
|Valor|enum|public|descripcion|
|Relación|Asociación|—|Rol (0..*); en Permiso: 1..*|



