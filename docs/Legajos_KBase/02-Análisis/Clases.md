# Modelo de clases — Legajos

Actualizado el **16/10/2026** desde `docs/Diagramas/DiagramaClases.drawio`. Esta nota describe el editable actual; sustituye las propuestas y antecedentes desactualizados de esta misma nota. El diagrama sigue siendo de clases, con atributos, operaciones y asociaciones; las claves foráneas se definirán al elaborar el modelo relacional.

## Acuerdos de diseño

- Cada docente tiene un legajo y puede presentar varias postulaciones. Cada postulación tiene cero o una evaluación; cada evaluación tiene una comisión responsable y cero o un informe propio.
- Docentes y miembros de comisión pueden existir sin cuenta. Se conserva Docente–MiembroComision para identificar al docente integrante sin depender de Usuario. Los roles de acceso se asignan a Usuario.
- Item representa tanto ítems como subítems mediante una jerarquía. Cada Item tiene Rubro directo o Item padre, exactamente uno. No se permiten ciclos en esa jerarquía.
- RegistroMerito identifica el Item declarado antes de valorarlo. ValoracionMerito identifica mérito, criterio y evaluación. El criterio debe corresponder al Item declarado y a la tabla de la convocatoria.
- PuntajeRubro identifica su Rubro y EvaluacionLegajo. La comisión debe pertenecer a la misma convocatoria que la postulación evaluada.
- Documento es la evidencia de un mérito; VersionDocumento identifica cada archivo entregado. ValidacionDocumento revisa una versión concreta dentro de una evaluación.
- Subsanacion agrupa una presentación de respuestas. No tiene relación directa con ObservacionDocumental ni con VersionDocumento: llega a ellas mediante DetalleSubsanacion y DetalleObservacion. Cada detalle de respuesta puede identificar cero o una versión, permitiendo aclaraciones textuales sin archivo. Subsanar es distinto de actualizar el legajo; presentar no implica aceptación.
- La autoría se seguirá mediante Usuario–RegistroActividad, sin asociación directa MiembroComision–ValidacionDocumento. Para trazabilidad inequívoca, la actividad debe identificar la validación afectada y el usuario; el nombre sirve para mostrarlo. La interfaz actual registra una operación genérica y aún no ofrece ese vínculo exacto.

## Clases y operaciones

### Facultad

```text
- codigoFacultad: String
- nombre: String
+ asignarDepartamento(depto: DepartamentoAcademico): void
```

### DepartamentoAcademico

```text
- nombre: String
+ adscribirDocente(docente: Docente): void
```

### Docente

```text
- nombresApellidos: String
- categoria: Categoria
- modalidad: Modalidad
- regimenDedicacion: Regimen
- fechaNombramiento: Date
+ actualizarDatos(datos: DatosDocente): void
```

### Usuario

```text
- nombre: String
- correoInstitucional: String
- estadoCuenta: EstadoCuenta
+ activar(): void
+ desactivar(): void
```

### Rol

```text
- nombre: NombreRol
- permisos: Set<Permiso>
+ concede(permiso: Permiso): Boolean
```

### RegistroActividad

```text
- fechaHora: DateTime
- operacion: String
- objetoAfectado: String
+ registrarCambio(): void
```

### Convocatoria

```text
- tipoProceso: TipoProceso
- fechaApertura: Date
- fechaCierre: Date
- numeroResolucionAutorizacion: String
- estado: EstadoConvocatoria
+ abrir(): void
+ cerrar(): void
```

### Postulacion

```text
- fechaHoraPresentacion: DateTime
- estado: EstadoPostulacion
- categoriaSolicitada: Categoria?
+ presentar(): void
+ cambiarEstado(nuevo: EstadoPostulacion): void
```

### LegajoDocente

```text
- codigoLegajo: String
- fechaApertura: Date
- estado: EstadoLegajo
+ incorporarMerito(merito: RegistroMerito): void
+ consultarFaltantes(tabla: TablaCalificaciones): Lista
```

### ComisionEvaluadora

```text
- fechaInstalacion: Date
+ instalar(fecha: Date): void
+ emitirInforme(): InformeEvaluacion
```

### MiembroComision

```text
- cargo: CargoComision
- fechaIncorporacion: Date
- fechaTermino: Date?
+ registrarParticipacion(): void
```

### TablaCalificaciones

```text
- version: String
- vigencia: Periodo
- puntajeMinimo: Decimal = 55
+ calcularPuntaje(evaluacion: EvaluacionLegajo): Decimal
+ cumpleMinimo(puntaje: Decimal): Boolean
```

### Rubro

```text
- numero: Integer {1..11}
- nombre: String
- puntajeMaximo: Decimal
- instrucciones: String
+ limitarPuntaje(valor: Decimal): Decimal
```

### Item

```text
- codigo: String- denominacion: String- orden: Integer- puntajeMaximo: Decimal?- permiteRegistro: Boolean- modoAcumulacion: String {SUMA, MAXIMO}- documentacionRequerida: String- datosRequeridos: String- instrucciones: String
+ exigeEvidencia(): Boolean
```

### CriterioCalificacion

```text
- descripcion: String- puntajeUnidad: Decimal- unidadMedida: String- limiteAplicable: Decimal?- bonificacionPorUnidad: Decimal?- condicionAplicacion: String?- reglaExclusion: String?- reglaBonificacion: String?
+ calcular(merito: RegistroMerito): Decimal
```

### EvaluacionLegajo

```text
- fechaInicio: DateTime
- fechaConclusion: DateTime?
- estado: EstadoEvaluacion
- puntajeTotal: Decimal
- cumpleMinimo: Boolean
- recomendacion: String?
+ calcularTotal(): Decimal
+ registrarConclusion(resultado: Resultado,
   texto: String): void
```

### PuntajeRubro

```text
- puntajeCalculado: Decimal
- puntajeFinal: Decimal
- observaciones: String?
+ consolidar(): Decimal
+ ajustar(valor: Decimal, motivo: String):
   AjustePuntaje
```

### ValoracionMerito

```text
- cantidadAcreditada: Decimal- aplicaBonificacion: Boolean- ambitoAgrupacion: String?- puntajeCalculado: Decimal- puntajeAsignado: Decimal- fechaValoracion: DateTime- justificacion: String?
+ asignarPuntaje(valor: Decimal): void
```

### AjustePuntaje

```text
- puntajeAnterior: Decimal
- puntajeNuevo: Decimal
- justificacion: String
- fechaHora: DateTime
+ diferencia(): Decimal
```

### PruebaEvaluacion

```text
- tipo: TipoPrueba
- fecha: Date
- observaciones: String?
- puntaje: Decimal
+ calificar(puntaje: Decimal): void
```

### InformeEvaluacion

```text
- numero: String
- version: Integer
- fechaEmision: Date
- referenciaContenido: URI
- estadoPublicacion: EstadoPublicacion
- fechaPublicacion: DateTime?
+ generar(): void
```

### ValidacionDocumento

```text
- decision: DecisionValidacion
- justificacion: String
- fechaHora: DateTime
+ emitir(decision: DecisionValidacion,
   motivo: String): void
```

### ObservacionDocumental

```text
- descripcionOmision: String
- fechaLimite: Date
- estado: EstadoObservacion
+ marcarSubsanada(): void
+ estaDentroPlazo(fecha: Date): Boolean
```

### Subsanacion

```text
- fechaHoraPresentacion: DateTime
- descripcionRespuesta: String
- estadoRevision: EstadoRevision
+ presentar(): void
+ agregarDetalle(detalle: DetalleSubsanacion): void
```

### Documento

```text
- denominacion: String
- tipoDocumento: TipoDocumento
- fechaRegistro: DateTime
+ agregarVersion(archivo: Archivo): VersionDocumento
+ obtenerVersionVigente(): VersionDocumento
```

### VersionDocumento

```text
- numeroVersion: Integer
- nombreArchivo: String
- fechaHoraEntrega: DateTime
- referenciaArchivo: URI
+ previsualizar(): Archivo
```

### RegistroMerito

```text
- descripcion: String
- fechaMerito: Date
- fechaRegistro: DateTime
- datosEspecificos: Map<String, ValorDato>
+ asociarEvidencia(doc: Documento): void
```

### Permiso

```text
- descripcion: String
```

### Administrador

```text
- codigoAdministrador: String
+ administrarUsuarios(): void
+ configurarTablaCalificaciones(): void
+ administrarConvocatorias(): void
```

### DetalleObservacion

```text
- descripcionProblema: String
- estado: EstadoObservacion
+ marcarSubsanado(): void
```

### DetalleSubsanacion

```text
- descripcionRespuesta: String
- estadoRevision: EstadoRevision
+ registrarRevision(estado: EstadoRevision): void
```

### Sesion

```text
- fechaInicio: DateTime
- fechaExpiracion: DateTime
- fechaCierre: DateTime?
- rolActivo: NombreRol
- recordarSesion: Boolean
+ estaVigente(fecha: DateTime): Boolean
+ cerrar(): void
```

Representa el acceso iniciado de un Usuario. Un usuario puede no tener sesiones o acumular varias; cada sesión pertenece a un único usuario. El rol activo debe estar entre los roles asignados al usuario. La sesión está vigente mientras no haya sido cerrada ni haya expirado. Recordar la sesión no implica almacenar la contraseña. Estos atributos son una definición del modelo, no una afirmación de persistencia implementada.

## Asociaciones dibujadas

Las multiplicidades se indican en su extremo: `A (1) — B (0..*)` significa que cada B corresponde a un A y cada A puede tener varios B. Los compartimentos de atributos u operaciones se interpretan como parte de su clase.

| Clase A | Multiplicidad en A | Clase B | Multiplicidad en B |
| --- | --- | --- | --- |
| Item | 0..* | Item | 0..1 |
| RegistroMerito | 1 | ValoracionMerito | 0..* |
| Facultad | 1 | DepartamentoAcademico | 1..* |
| DepartamentoAcademico | 1 | Docente | 1..* |
| Docente | 0..1 | Usuario | 0..1 |
| Usuario | 0..* | Rol | 1..* |
| Usuario | 1 | RegistroActividad | 0..* |
| Usuario | 1 | Sesion | 0..* |
| Facultad | 1 | Convocatoria | 0..* |
| Convocatoria | 1 | Postulacion | 0..* |
| Convocatoria | 1 | ComisionEvaluadora | 0..* |
| Convocatoria | 0..* | TablaCalificaciones | 1 |
| DepartamentoAcademico | 1 | ComisionEvaluadora | 0..* |
| ComisionEvaluadora | 1 | MiembroComision | 1..* |
| Docente | 0..1 | MiembroComision | 0..* |
| Docente | 1 | Postulacion | 0..* |
| Docente | 1 | LegajoDocente | 1 |
| TablaCalificaciones | 1 | Rubro | 1..* |
| Rubro | 0..1 | Item | 1..* |
| Item | 1 | CriterioCalificacion | 0..* |
| CriterioCalificacion | 1 | ValoracionMerito | 0..* |
| PuntajeRubro | 1 | AjustePuntaje | 0..* |
| EvaluacionLegajo | 1 | ValoracionMerito | 0..1 |
| Postulacion | 1 | EvaluacionLegajo | 0..1 |
| EvaluacionLegajo | 1 | PuntajeRubro | 0..11 |
| EvaluacionLegajo | 1 | PruebaEvaluacion | 0..2 |
| EvaluacionLegajo | 1 | InformeEvaluacion | 0..1 |
| EvaluacionLegajo | 1 | ValidacionDocumento | 0..* |
| VersionDocumento | 1 | ValidacionDocumento | 0..* |
| ObservacionDocumental | 0..* | EvaluacionLegajo | 1 |
| LegajoDocente | 1 | RegistroMerito | 0..* |
| Documento | 1 | VersionDocumento | 1..* |
| Rol | 0..* | Permiso | 1..* |
| Usuario | 0..1 | MiembroComision | 0..* |
| Usuario | 1 | Administrador | 0..1 |
| ComisionEvaluadora | 1 | EvaluacionLegajo | 0..* |
| RegistroMerito | 1 | Documento | 0..* |
| RegistroMerito | 0..* | Item | 1 |
| Rubro | 1 | PuntajeRubro | 0..* |
| ObservacionDocumental | 1 | DetalleObservacion | 1..* |
| Subsanacion | 1 | DetalleSubsanacion | 1..* |
| DetalleObservacion | 1 | DetalleSubsanacion | 0..* |
| VersionDocumento | 0..1 | DetalleSubsanacion | 0..* |
| ValidacionDocumento | 0..1 | DetalleObservacion | 0..* |

## Notas del lienzo

- La autorrelación de Item está rotulada con los roles `padre` e `hijo`.
- Restricción textual del diagrama: «Cada Item pertenece directamente a un Rubro o a otro Item, exactamente uno; sin ciclos en la jerarquía».

## Restricciones y pendientes

- Todos los DetalleSubsanacion de una presentación deben responder a problemas de una misma ObservacionDocumental. Esta agrupación se obtiene mediante Subsanacion → DetalleSubsanacion → DetalleObservacion → ObservacionDocumental, sin FK o asociación directa entre las dos agrupaciones.
- Si un DetalleObservacion referencia una validación de origen, esa validación debe pertenecer a la misma evaluación de la observación agrupada.
- Una observación agrupada se resuelve solo cuando todos sus problemas están resueltos. Se permite aceptación parcial de respuestas; los estados globales se obtienen a partir de los detalles.
- Las versiones entregadas se conservan aunque se rechace la respuesta. Una nueva entrega no reemplaza el historial anterior.

- Las reglas de aplicación y cálculo se definen mediante CriterioCalificacion. Al implementar el modelo relacional se definirán los controles de duplicidad aplicables y la unicidad del consolidado por evaluación y rubro. Para una sola prueba de cada tipo por evaluación, usar unicidad de (evaluación, tipo); las valoraciones históricas deberán distinguirse de la valoración vigente si se conserva más de una.
- El documento validado y las versiones entregadas como subsanación deben corresponder al legajo del docente evaluado.
- En la autorrelación Item, el extremo padre tiene 0..1 y el extremo hijo 0..*.
- Permiso es una clase de catálogo administrable con descripcion: String. Cada Rol tiene 1..* permisos; un Permiso puede estar asignado a 0..* roles. Las multiplicidades están adheridas al conector.
- ObservacionDocumental agrupa 1..* DetalleObservacion. Cada detalle identifica un problema y su estado; opcionalmente referencia una ValidacionDocumento de origen. La referencia es opcional para permitir documentos faltantes. Una validación puede originar varios problemas.
- La identificación exacta del autor y de la validación en RegistroActividad requiere completar la implementación de auditoría; esta actualización solo modifica el diagrama y su documentación.

## Verificación

XML válido, identificadores únicos y todos los conectores con extremos existentes. Esta sincronización documental no modifica el Draw.io, la interfaz ni las exportaciones SVG/PDF. El editable actual contiene 32 clases y 44 asociaciones.

## Distinción entre dominio e interacción

Las interfaces y controles BCE permanecen en colaboración/secuencia, sin incorporarse como clases de dominio. En CU03, la pantalla se denomina VistaDetalleObservacion; DetalleObservacion sigue siendo la entidad que identifica cada problema observado. Se conserva el contenido de sus mensajes de interacción.
