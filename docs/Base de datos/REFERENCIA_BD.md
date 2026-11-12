# Referencia de la base de datos

Documentación consolidada de los cuatro SQL que contenían exclusivamente comentarios. Los ejemplos usan identificadores ilustrativos; no forman parte de las migraciones. La sección de historial conserva las verificaciones y decisiones de versiones anteriores.

## Uso de los procedimientos

REFERENCIA DE LLAMADAS. Todo está comentado; no es una migración.
Implementación: BD/05_procedimientos_almacenados.sql.
Orden de instalación: 00, 01, 02, 03, 04_datos_tabla_calificaciones, 05.
Usar IDs reales y cuentas activas con sesión abierta. Los tipos de Rust se
eligen al integrar: INT -> i32, BIGINT -> i64, JSONB -> tipo JSON habilitado.
El resultado de CALL es una fila con columna p_resultado; no hace falta cursor.
No hay COMMIT internos. Varios CALL pueden formar una única transacción.

REGISTRAR LEGAJO DE UN DOCENTE EXISTENTE (titular o administrador)

```sql
CALL app.sp_registrar_legajo_completo(1,DATE '2026-11-12',
  '[{"descripcion":"Ponencia","fechaMerito":"2025-05-10",
     "tipoDocumento":null,
     "datosEspecificos":{"evento":{"extranjero":false,"caracter_internacional":true}},
     "versiones":[{"nombreArchivo":"ponencia.pdf","rutaArchivo":"documentos/ponencia.pdf"}]}]',
  1,1,NULL);
```

Resultado: idLegajo y IDs de méritos/versiones. No crea postulación.
No guarda el contenido de los archivos en PostgreSQL; registra sus rutas.
Las versiones pueden ser un array vacío si el mérito aún no tiene documentos.
El alta repetida del mismo legajo se rechaza por UNIQUE, no duplica ni actualiza.

PROPONER UN PUNTAJE (miembro vigente de la comisión de la evaluación)

```sql
CALL app.sp_calcular_puntaje_rubro(1,2,1,1,NULL,
  '{"meritos":[{"idPresentacion":1,"cantidadAcreditada":1}]}');
```

p_rubro es el NUMERO del rubro dentro del catálogo, no su ID generado.
La propuesta queda en puntajeCalculado. No se acepta sin aceptar:true.
Si falta información: motivo y puntajeCalculado NULL; no se inventa cero.
Para cargos: datosEspecificos.cargo.meses_acreditados (entero >=0),
cantidadAcreditada 1; tasa anual del catálogo por meses/12.
Las condiciones documentales de elegibilidad se comprueban al validar.
El ítem de capacitación se selecciona previamente; no se deduce por texto libre.
Para investigación se informa cantidad real de trabajos distintos por mérito;
se calcula el tramo global (1 ->3.5, 2 ->7, >=3 ->10), sin sumarlo por documento.
Tesis/tesinas se presentan al ítem del subrubro 3.2; tasa y límite se leen de Item.
Ambos subrubros juntos respetan el máximo 10 del rubro.

### ACEPTAR LA PROPUESTA

```sql
CALL app.sp_calcular_puntaje_rubro(1,2,1,1,NULL,
  '{"meritos":[{"idPresentacion":1,"aceptar":true}]}');
```

CAMBIAR EL PUNTAJE (AjustePuntaje y Auditoria, dentro de la misma operación)

```sql
CALL app.sp_calcular_puntaje_rubro(1,2,1,1,NULL,
  '{"meritos":[{"idPresentacion":1,"aceptar":true,
     "puntajeAsignado":1.0,"justificacion":"Motivo de la comisión"}]}');
```

Conserva puntajeCalculado. El cambio se aplica mediante el trigger de ajustes.
Para valoración departamental inferior a 100%, indicar porcentaje en el JSON
del mérito y puntajeAsignado con justificación; se registra como valoración inicial.
No se aceptan porcentajes/resultados ausentes. Resultado de encuesta <55 ->0.
Encuesta decimal: 65.5 da 2; los intervalos terminan antes de 66, 76 y 86.

CLASE Y ENTREVISTA: crear primero EvaluacionPrueba con la denominación del modelo.
La clase usa los cuatro idItem del subrubro 5.1; entrevista usa idSubRubro 5.2.

```sql
CALL app.sp_calcular_puntaje_rubro(1,5,1,1,NULL,
  '{"pruebas":[{"idPrueba":1,"idItem":20,"puntaje":1},
               {"idPrueba":2,"idSubRubro":8,"puntaje":2}]}');
```

IDs anteriores meramente ilustrativos: consultar el catálogo antes de llamar.
Es una nota por criterio, registrada por un miembro. Cambios: justificacion obligatoria.
Las pruebas incompletas bloquean el cierre; no se inventan criterios faltantes.

### RECALCULAR EL TOTAL ACEPTADO Y EL DESGLOSE

```sql
CALL app.sp_recalcular_total_evaluacion(1,1,1,NULL);
```

Rubros sin presentaciones: SIN MERITOS, sin insertar notas cero.
Propuestas/documentos/pruebas pendientes: no se declara cumpleMinimo.

CERRAR CON INFORME (sin publicar por defecto)

```sql
CALL app.sp_cerrar_evaluacion_con_acta(1,1,'Recomendación de la comisión',
  '{"observaciones":"Texto del informe"}',1,1,NULL);
```

Publicación simultánea explícita: último argumento TRUE.
El nombre se conserva por compatibilidad con lo solicitado; no crea Acta.
Número de informe aportado por la comisión; versión se calcula bajo bloqueo.
Contenido contiene copia del resultado, rúbricas, méritos y recomendación.
Cierre requiere todos los registros resueltos y ambas pruebas completas.
Un total >=55 no sustituye los demás requisitos de ratificación/promoción.
Una evaluación concluida no se reabre implícitamente con estos procedimientos.

### AUDITAR OTRA OPERACIÓN YA REALIZADA EN LA MISMA TRANSACCIÓN

```sql
CALL app.sp_auditar_operacion(1,1,'ACCION_REAL','{"id":1}', '{"id":1,"campo":"nuevo"}',NULL);
```

idVersionDoc es opcional (último argumento después de p_resultado).

CONSULTAS (titular/admin, o miembro para sus evaluaciones asignadas)

```sql
CALL app.sp_obtener_resultados_docente(1,'EVALUACIONES',1,1,NULL);
```

```sql
CALL app.sp_obtener_resultados_docente(1,'INFORMES_PUBLICADOS',1,1,NULL);
```

Los informes publicados leen el desglose guardado, sin recalcular la historia.

### VALIDACIÓN AUTOMÁTICA DE PROPUESTAS

Para escrituras directas, dentro de la transacción autenticada:

```sql
SELECT set_config('legajos.id_usuario','1',true);
```

```sql
SELECT set_config('legajos.id_sesion','1',true);
```

```sql
UPDATE app.ValidacionDocumento SET decision=true,fechaHora=CURRENT_TIMESTAMP WHERE id=1;
```

La propuesta se calcula si existe evaluación y hay cantidad/datos suficientes.
La misma generación ocurre al insertar/cambiar cantidadAcreditada con contexto.
Si cambian otros metadatos del mérito, llamar de nuevo a sp_calcular_puntaje_rubro.
Si existen ajustes y cambia el cálculo original, se exige rectificación explícita.
El cálculo no manipula widgets ni muestra pantallas: devuelve JSON a quien llama.

### LÍMITES DE ESTA API

No sustituye permisos SQL: escribir directamente en tablas puede eludir partes
del flujo; el servidor debe usar los procedimientos y establecer permisos adecuados.
No crea usuarios, sesiones, convocatorias, postulaciones, comisiones ni pruebas
implícitamente. Esas operaciones siguen utilizando las tablas del modelo.

Cargos: fecha_inicio y fecha_fin obligatorias para revisar superposiciones.
Cargos superpuestos y certificados del mismo idioma/nivel: estado observado,
ObservacionDocumental y Auditoria; no se aceptan ni puntúan hasta resolver.

## Origen de los datos del cálculo

REVISIÓN DEL SCRIPT 05. Referencia, no migración.
Grados y títulos: SubRubro.puntajeMaximo.
Eventos/capacitaciones: Item.puntajePorUnidad, bonificacionPorUnidad y
limiteAplicable; máximos de SubRubro y Rubro.
Investigación: tasas de los ítems del subrubro, ordenadas por puntaje para
los tramos consecutivos 1/2/3; último tramo para cantidades superiores.
Informe departamental al 100%: límite del ítem o máximo del subrubro.
Cargos: tasa anual de Item; meses ingresados en RegistroMerito.datosEspecíficos.
Idiomas: tasa/límite de Item, mayor nivel por idioma y máximo de Rubro/SubRubro.
Consejería al 100%: SubRubro.puntajeMaximo, sin repetir 4 en el procedimiento.
Encuesta: tasa del Item seleccionado; resultado ingresado en datosEspecíficos.
Pruebas: criterios definidos por Item/SubRubro, sin fijar cuatro en el código;
sus máximos salen del catálogo y las notas de PruebaEvaluacionDetalle.
Total y cumpleMinimo: suma limitada por catálogo y TablaCalificaciones.puntajeMinimo.
Tabla aplicable: Convocatoria.idTablaCalificacion; no la tabla activa actual.
Estado y autoría: tablas del modelo; no se duplican en los datos específicos.

### DATOS NORMATIVOS TODAVÍA SIN REPRESENTACIÓN ESTRUCTURADA EN EL MODELO

1. Encuesta: inicio/fin de cada intervalo, incluido el inicio de puntuación,
 solo constan como texto en Item.descripcion/instrucciones. La versión actual
 conserva la regla <55 ->0 y usa la tasa del ítem previamente seleccionado.
 No verifica automáticamente que resultado e intervalo seleccionado coincidan.
 No se extraen números de las descripciones mediante expresiones regulares.
Tesis/tesinas: resuelto mediante Item, con tasa 1 y límite 10 en la carga.
Para parametrizar los intervalos de encuesta, la responsable debe definir su ubicación
en el modelo o en metadatos estructurados aprobados. No se añaden columnas ni
se altera la estructura JSON de instrucciones por iniciativa del script.

### CONSTANTES DE OPERACIÓN QUE NO SON PUNTAJES DEL CATÁLOGO

12 meses por año; 100 como cumplimiento completo/escala porcentual;
cero como ausencia de puntuación; tres decimales según los tipos del modelo;
códigos de rubro/subrubro, estados y denominaciones de prueba del modelo.

Prueba ejecutada: modificar temporalmente tasa/límite de encuesta a 2.3 hace
que propuesta_merito devuelva 2.3. La transacción se revierte al finalizar.

## Reglas de cálculo

### REGLAS VIGENTES PARA EL CÁLCULO DE PUNTAJES

Fuente: Tabla_de_Calificaciones.md, Reglamento.pdf y decisiones de la
responsable de BD. Este archivo conserva criterios; no instala un motor.
La implementación se realizará en 05_procedimientos_almacenados.sql.
El catálogo se registra mediante BD/04_datos_tabla_calificaciones.sql.

Se retiró la implementación anterior porque dependía de tablas auxiliares
descartadas y de un catálogo incompatible con la carga actual.
Editar este archivo no elimina objetos que ya existan en una base instalada.

### 1. DATOS DEL MODELO

La tabla aplicable se obtiene de Convocatoria.idTablaCalificacion a través
de EvaluacionLegajo -> AsignacionComision -> Postulacion -> Convocatoria.
Verificar que el ítem o subrubro presentado pertenece a esa tabla.
Las fechas de adquisición de categoría se obtienen de Docente.fechaAuxiliar,
fechaAsociado o fechaPrincipal, según la categoría evaluada.
Las características del mérito se almacenan en RegistroMerito.datosEspecíficos.
La propuesta de estructura está en Propuesta_datos_especificos.md.
No se requieren ReglaCalculoItem, ConfiguracionCalculoEvaluacion ni
DatosCalculoMerito. No se exige declarar rubrosSinMeritos.

### 2. VALIDACIÓN, PROPUESTA Y AJUSTE

La validación favorable confirma la admisibilidad documental.
Con el concepto identificado, cantidad acreditada y datos suficientes,
calcular la propuesta en EvaluacionMerito.puntajeCalculado.
No sustituir cantidad acreditada por cantidad declarada automáticamente.
Si faltan datos o la regla es ambigua, mantener pendiente e indicar el motivo.
La interfaz muestra la propuesta; la BD no implementa el campo de texto.
Conservar puntajeAsignado como resultado aceptado. Una modificación del
puntaje se registra en AjustePuntaje, con anterior, nuevo y justificación.
Confirmar una propuesta sin modificarla no constituye un ajuste.
Auditar el registro y los cambios con usuario, sesión y datos afectados.
El disparo automático tras validar se implementará con los procedimientos
y triggers correspondientes; este archivo no instala ese comportamiento.

### 3. ACUMULACIÓN Y AUSENCIA DE MÉRITOS

modoAcumulacion TRUE = suma; FALSE = mayor puntaje.
Aplicar límites del concepto y máximos de subrubro y rubro.
Si un rubro no tiene presentaciones, no insertar méritos ni notas en cero.
No aporta puntos al total y puede mostrarse como 'sin méritos'.
Una presentación existente sin calificar permanece pendiente.
No exigir una declaración adicional para cada rubro ausente.
Los detalles de pruebas se revisan por separado de los méritos documentales.
Umbral: 55 de 100, sin redondear para alcanzarlo. Superarlo no acredita
automáticamente todos los requisitos de promoción.

### 4. REGLAS POR RUBRO

Grados y títulos: mayor grado acreditado, excluyente; máximo 25.
Eventos: cantidad por tasa; bono único de 0.5 por evento extranjero O
internacional, sin duplicarlo por cumplir ambas condiciones; máximo 4.
Capacitaciones: tasa según concepto; posteriores a adquisición de categoría.
Exactamente tres meses se incluye en b; c requiere más de tres meses.
Por decisión de la responsable, se asume que las capacitaciones no duran
exactamente un año académico; no se requiere una regla adicional para ese caso.
Bono de 0.5 si fue en el extranjero e implica calificación en institución
pública o universidad acreditada; respetar límites incluyendo el bono.
Semestres: máximo 3 con bonificación incluida; máximo del subrubro 6.
Investigación: los tramos 1/2/3 trabajos dan 3.5/7/10; no son acumulables
entre sí ni se multiplican por cada documento. Contar trabajos distintos.
Subrubro Trabajo de investigación: FALSE, tomar el mayor ítem, máximo 10.
Tres o más investigaciones mantienen 10 puntos, según confirmación de la responsable.
Tesis/tesinas: subrubro sin ítems, 1 por cada una. El rubro suma ambos
subrubros (TRUE), sin superar 10. No se crea una columna de tasa en SubRubro.
El máximo propio del subrubro Tesis o tesinas también es 10, confirmado.
Solo trabajos desde la adquisición de la categoría evaluada.
Informe departamental: cumplimiento 100% otorga máximo 1.2 por criterio;
el usuario declara porcentaje; los miembros de comisión valoran porcentajes
menores dentro de los máximos. No se calcula una proporción automática.
Cargos: tasa por año y fracciones proporcionales, dentro de la categoría;
máximo 5. Organización de eventos en la categoría: 0.5 por evento, máximo 2.
Registrar meses acreditados; puntos = (meses / 12) * tasa anual del ítem.
La unidad del catálogo sigue siendo años; meses es el detalle del dato de entrada.
No convertir días ni calcular fracciones de mes automáticamente.
Materiales: módulo 1, libro 3; acumulativos hasta 3. Verificar el circuito
documental de módulos descrito en las instrucciones del catálogo.
Idiomas: niveles básico/intermedio/avanzado 1/2/3 por idioma distinto al
materno, certificado por instituto UNP o acreditado; máximo 3 por idioma,
máximo 6 total. No duplicar certificados sin controlar ese límite.
Tomar solo el nivel más alto acreditado por idioma; rechazar certificados
de niveles inferiores del mismo idioma, según decisión de la responsable.
Consejería: 100% y constancia del Jefe de Departamento; 4 puntos.
Patrocinio/copatrocinio de tesis sustentada: 1; jurado: 0.2; máximo 5.
Encuesta: intervalos 55-65 -> 2, 66-75 -> 4, 76-85 -> 6, 86-100 -> 8.
Resultado inferior a 55: cero puntos. Exigir que se ingrese el resultado;
un resultado ausente permanece pendiente, no se interpreta como cero.
Responsabilidad social universitaria: 1 por actividad, máximo 6.

### 5. CLASE MAGISTRAL Y ENTREVISTA

Una sola calificación por criterio, registrada por cualquiera de los tres
miembros de la comisión asignada. Verificar su pertenencia a la comisión.
No se crean notas individuales por evaluador ni se aplican promedios.
Registrar autor y modificaciones en Auditoria; identificar el detalle
afectado en los datos anteriores/posteriores. idVersionDoc puede ser NULL.
Las modificaciones del puntaje también requieren AjustePuntaje.
Clase: cuatro criterios con máximos 1, 3, 3, 1; subtotal máximo 8.
Entrevista: valoración directa del subrubro 5.2; máximo 2.
No exigir un ítem artificial de entrevista: el catálogo actual no lo crea.
El reglamento no establece rúbricas intermedias; son valoraciones de comisión.

### 6. CRITERIOS AÚN NO DEFINIDOS POR LAS FUENTES

Cargos simultáneos: enviar a observación, sin puntuar mientras no se resuelvan.
Encuestas: recibir el resultado decimal ingresado; 65.5 pertenece a [55,66).
No convertir estos casos en cero ni decidirlos automáticamente.

## Historial de revisión y verificaciones

INFORME DE REVISIÓN. Archivo de comentarios, NO es una migración.
ACTUALIZACIÓN DEL CATÁLOGO: resolución 'Resolución Nº 218-CU 2015', vigencia
2015-04-15, sin cese, activa y mínimo 55 confirmados por la responsable.
Rubro 1 corregido a tres subrubros sin ítems: 15/20/25, excluyentes.
Propuesta actual: 11 rubros, 18 subrubros y 38 ítems. La prueba descrita
más abajo con 11/15/42 corresponde a la versión anterior de la propuesta.
El catálogo completo fue aprobado por la responsable; 04 ya forma parte de la secuencia.
Alcance: únicamente archivos SQL dentro de BD. No se modificó Rust,
configuración de SQLx, contenedores, database ni migrations del backend.

### SECUENCIA LISTA PARA INTEGRAR, POR ORDEN

00_configuracion_inicial.sql: crea app antes de cualquier objeto dependiente.
01_creacion_bd_con_tablas.sql: enum, 32 tablas del modelo y tabla técnica
ControlReglasImplementacion ya presente en las reglas anteriores.
02_indices.sql: tres índices únicos parciales adicionales.
03_reglas_de_implementacion.sql: cinco funciones y cuarenta triggers.
La fila técnica de control se inicializa dentro de 03, antes de los triggers.
Se retiró 04_datos_iniciales.sql; no se requiere una migración separada.

04_datos_tabla_calificaciones.sql: carga aprobada, con metadatos oficiales.
Se retiró el bloqueo de aprobación. No quedan variables sin completar.
referencia/ y verificaciones/ no son directorios de migraciones.

### PROCEDIMIENTOS

05_procedimientos_almacenados.sql contiene los seis procedimientos solicitados,
cinco funciones auxiliares y dos triggers de propuestas automáticas.
No crea tablas ni columnas. Contratos y ejemplos: referencia/REFERENCIA_BD.md (Uso de los procedimientos).
Pruebas: verificaciones/02_procedimientos_almacenados.sql, con rollback.

### CAMBIOS Y JUSTIFICACIÓN

1. Se retiraron CREATE DATABASE, conexión, encoding y comandos de psql.
 El migrador opera sobre una base existente; no crea ni selecciona bases.
 Mantener estos archivos en UTF-8. No hay necesidad de un paso psql previo.
2. Todos los objetos persistentes usan app y todas las FK están calificadas.
 Los índices y triggers pertenecen al esquema de su tabla en PostgreSQL.
 Las funciones fijan search_path=pg_catalog,app,pg_temp y califican tablas
 y funciones propias, incluidos los triggers generados por SQL dinámico.
3. TablaCalificaciones se crea antes de Convocatoria para declarar su FK
 dentro de CREATE TABLE, conservando nombre, tipo y obligatoriedad.
4. La UNIQUE (VersionDocumento.id,idRegistroMerito) y la FK compuesta de
 PresentacionMerito se trasladaron de 03 al CREATE TABLE correspondiente.
 Se conserva DEFERRABLE INITIALLY DEFERRED; no se retiró la FK simple.
5. La tabla técnica está en 01 y su fila inicial en 03 junto a sus funciones
 y triggers. Se conserva la inicialización sin un archivo separado.
6. Se retiraron transacciones de nivel superior y SET LOCAL de instalación.
 Se conservaron BEGIN/END de PL/pgSQL y ejemplos comentados de uso posterior.
 La transacción corresponde al migrador; las pruebas usan su propio rollback.
7. La carga usa variables PL/pgSQL e INSERT RETURNING INTO; se eliminaron
 prompts, interpolaciones de psql, tabla temporal, ON COMMIT DROP y consulta
 final que dependía de la variable de resolución de psql.
8. Los id de los datos se obtienen de las identidades generadas; no se fuerzan
 ids ni se reinician secuencias. Se mantienen todas las columnas y tipos,
 nulabilidad, UNIQUE, CHECK y cardinalidades del modelo actual de BD.
9. Se separaron los SQL de referencia y el borrador pendiente para evitar
 versiones numéricas duplicadas y cargas accidentales al integrar archivos.

### DEPENDENCIAS RELEVANTES

Rol/Permiso -> RolPermiso; Facultad -> DepartamentoAcademico -> Docente.
Docente/Rol -> Usuario -> SesionUsuario; Docente -> Legajo -> RegistroMerito.
tipoDocumento -> RegistroMerito -> VersionDocumento; sesión/versión -> Auditoria.
Facultad/TablaCalificaciones -> Convocatoria; convocatoria/legajo -> Postulacion.
Convocatoria/departamento -> ComisionEvaluadora -> AsignacionComision y miembros.
TablaCalificaciones -> Rubro -> SubRubro -> Item.
AsignacionComision -> EvaluacionLegajo -> EvaluacionMerito, InformeEvaluacion,
EvaluacionPrueba -> PruebaEvaluacionDetalle. Mérito/prueba -> AjustePuntaje.
Postulacion/mérito/versión/subrubro o ítem -> PresentacionMerito -> ValidacionDocumento
-> ObservacionDocumental -> Subsanacion (también referencia una versión).
Las funciones requieren tablas; los triggers requieren sus funciones.
La carga de catálogo inserta padre, rubros, subrubros e ítems en ese orden.

### HALLAZGOS QUE REQUIEREN DECISIÓN, NO CORREGIDOS ALTERANDO EL MODELO

D. Las fechas opcionales de categoría no incluyen nuevas reglas cronológicas;
 tampoco se agregan restricciones no aprobadas sobre cantidades o roles.
E. El script 03 conserva sus validaciones y auditoría documental. El script 05
 incorpora propuestas automáticas, auditoría de sus operaciones y cierre con
 informe. Los permisos para impedir escrituras directas se definen aparte.
F. Se revisaron los seis SQL de migrations y database/datos_demo.sql solo en
 lectura: corresponden a otro modelo (UUID, legajo por convocatoria,
 UsuarioRol, CriterioCalificacion). No pueden concatenarse con estos SQL.
 Además, el archivo antiguo 5 referencia ComisionEvaluadora creada en 6.
 No se modificaron ni se trasladaron: quedan fuera del alcance autorizado.

### VERIFICACIONES EJECUTADAS CON POSTGRESQL 18

Se crearon dos bases NUEVAS de prueba en la instancia temporal local,
sin borrar, recrear ni alterar ninguna base que ya existiera.
Instalación original 00-04, antes de integrar la fila de 04 en 03:
correcta en una transacción conjunta y correcta con una
transacción por archivo, usando search_path limitado a pg_catalog.
Catálogo instalado: 33 tablas, 32 secuencias, 66 índices, cinco funciones,
cuarenta triggers de usuario y enum Categoria, todos en app; sin objetos
propios creados en public. La tabla de control contiene una fila.
verificaciones/01_instalacion_y_reglas.sql pasó: auditoría con/sin contexto,
ajuste atómico, rechazo de puntaje anterior incorrecto e historial inmutable,
legajo único, tabla activa única, CHECK de cantidad negativa, GENERATED ALWAYS,
revisión temporal entre tablas y ejecución de triggers diferidos.
Carga 05: rechazo esperado mientras no se aprueban metadatos. Copia en memoria
con metadatos FICTICIOS: ejecución correcta, 11/15/42 y suma de máximos 100.
Esa prueba se revirtió; quedaron cero catálogos y cero docentes de prueba.
La comprobación es con PostgreSQL directo; no se configuró ni ejecutó SQLx.
Las bases nuevas de prueba se conservaron; no se ejecutó DROP DATABASE.

ESTADO: secuencia actual consecutiva 00, 01, 02, 03, 04 y 05.
04 cuenta con confirmación funcional y metadatos definitivos.
Los procedimientos están implementados y probados; no se modificó código del backend.

### VERIFICACIÓN DE LOS PROCEDIMIENTOS

Instalación desde cero y flujo probado en PostgreSQL 18: alta atómica de legajo,
propuestas sin aceptar, aceptación, ajuste justificado con historial, meses/12,
investigación acumulada por tramo con máximo 10 y suma de tesis hasta el máximo,
selección del idioma superior, valoración departamental, clase y entrevista,
total 53.3 sin alcanzar mínimo, cierre con informe y consultas con desglose.
Incluye rechazo de sesión inválida, acceso ajeno, falta de resultado de encuesta,
decisiones duplicadas, entrevista por encima del máximo y cambios tras el cierre.
Los registros de prueba se revierten; no se eliminan bases existentes.
