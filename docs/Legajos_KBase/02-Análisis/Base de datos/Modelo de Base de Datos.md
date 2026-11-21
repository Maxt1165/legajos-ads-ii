# Modelo de Base de Datos

Documento sobre las clases, constraints, relaciones y cardinalidad del Diagrama de BD del sistema.

# Índice

- [[#Indicaciones|Indicaciones]]
- [[#Grupo: SEGURIDAD Y ACCESOS|Grupo: SEGURIDAD Y ACCESOS]]
- [[#Grupo: DOCENTE|Grupo: DOCENTE]]
- [[#Grupo: ASIGNACION|Grupo: ASIGNACION]]
- [[#Grupo: TABLA DE CALIFICACIONES|Grupo: TABLA DE CALIFICACIONES]]
- [[#Grupo: EVALUACION|Grupo: EVALUACION]]
- [[#Grupo: DOCUMENTACIÓN|Grupo: DOCUMENTACIÓN]]
- [[#Observaciones|Observaciones]]
- [[#Equivalencias de tipos|Equivalencias de tipos]]

## Indicaciones

Este documento describe el modelo relacional derivado del Diagrama de Clases, distribuido en 6 grupos. Cada clase persistente se representa como tabla que permite identificar el **tipo de dato** y **constraints (PK, FK, NOT NULL y UNIQUE)** de los atributos. Debajo de las clases de cada grupo se listan las relaciones mediante FK con su cardinalidad.

Se ha distribuido de tal manera que cada restricción tiene una columna. Ahora bien:

* En las columnas NOT NULL y UNIQUE, `1` indica que debe cumplir con lo señalado. Por tanto, `0` en NOT NULL significa que el dato admitirá valores nulos (NULL) y un `0` en UNIQUE que pueden haber registros que repitan el mismo valor de un determinado atributo.
* DEFAULT contiene propuestas de valores iniciales
* La cardinalidad se lee **padre : hija**. El primer intervalo indica cuántos padres puede tener una hija; el segundo, cuántas hijas puede tener un padre:
  - `1 : 0..N`: la hija requiere exactamente un padre; el padre puede tener ninguna o varias hijas.
  - `1 : 0..1`: la hija requiere exactamente un padre; el padre admite como máximo una hija.
  - `0..1 : 0..N`: la FK es opcional; el padre puede tener varias hijas.

## Grupo: SEGURIDAD Y ACCESOS

### Rol

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | SMALLINT     | 1        | 1      |         |       |
|     | nombre          | VARCHAR      | 1        | 1      |         |       |
|     | descripcion     | VARCHAR(100) | 0        | 0      |         |       |
|     | activo          | BOOLEAN      | 1        | 0      | FALSE   |       |

### **Permiso**

| *   | Atributo    | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ----------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id          | SMALLINT     | 1        | 1      |         |       |
|     | nombre      | VARCHAR(40)  | 1        | 1      |         |       |
|     | descripcion | VARCHAR      | 0        | 0      |         |       |
|     | activo      | BOOLEAN      | 1        | 0      | FALSE   |       |

### RolPermiso

| *   | Atributo  | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id        | SMALLINT     | 1        | 1      |         |       |
| FK  | idRol     | SMALLINT     | 1        | 0      |         |       |
| FK  | idPermiso | SMALLINT     | 1        | 0      |         |       |
|     | activo    | BOOLEAN      | 1        | 0      | FALSE   |       |

**Uniques compuestos

* `UNIQUE (idRol, idPermiso)`  |Evita asignar dos veces el mismo permiso al mismo rol

### Usuario

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | INT          | 1        | 1      |         |       |
| FK  | idRol           | SMALLINT     | 1        | 0      |         |       |
| FK  | idDocente       | INT          | 0        | 0      |         |       |
|     | nombre          | VARCHAR      | 1        | 0      |         |       |
|     | correoInstitucional | VARCHAR  | 1        | 1      |         |       |
|     | nombreUsuario   | VARCHAR      | 1        | 1      |         |       |
|     | contrasenaHash  | TEXT         | 1        | 0      |         |       |
|     | estadoCuenta    | CHAR(1)      | 1        | 0      |         |       |
**Uniques compuestos

* `UNIQUE (idDocente, idRol)`

* Considerando que un docente puede ser postulante y miembro de comisión, para permitir que un docente tenga más de un usuario se hace que idDocente no sea U.

### Administrador

| *      | Atributo             | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| ------ | -------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK, FK | idUsuario            | INT          | 1        | 1      |         |       |
|        | codigoAdministrador  | VARCHAR      | 1        | 1      |         |       |

### SesionUsuario

| *   | Atributo         | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ---------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id               | BIGINT         | 1        | 1      |         |       |
| FK  | idUsuario        | INT            | 1        | 0      |         |       |
|     | iniciadaEn       | TIMESTAMPTZ(0) | 1        | 0      |         |       |
|     | fechaExpiracion  | TIMESTAMPTZ(0) | 1        | 0      |         |       |
|     | cerradaEn        | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | rolActivo        | VARCHAR        | 1        | 0      |         |       |
|     | recordarSesion   | BOOLEAN        | 1        | 0      | FALSE   |       |
|     | detallesTecnicos | JSONB          | 0        | 0      |         |       |

**Uniques y checks compuestos
* `CHECK (cerradaEn IS NULL OR cerradaEn >= iniciadaEn)` | Permite sesiones abiertas e impide cerrar antes de iniciar.
* `UNIQUE (id, idUsuario)` | Clave candidata de soporte para la FK compuesta de Auditoria.

### Auditoria

| *   | Atributo        | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | --------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id              | BIGINT         | 1        | 1      |                       |       |
| FK  | idUsuario       | INT            | 1        | 0      |                       |       |
| FK  | idSesionUsuario | BIGINT         | 1        | 0      |                       |       |
| FK  | idVersionDoc    | INT            | 0        | 0      |                       |       |
|     | operacion       | VARCHAR        | 1        | 0      |                       |       |
|     | objetoAfectado  | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHora       | TIMESTAMPTZ(3) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | antes           | JSONB          | 0        | 0      |                       |       |
|     | despues         | JSONB          | 0        | 0      |                       |       |

### Relaciones del grupo

| Relación mediante FK                                   | Cardinalidad | Condición                                            |
| ------------------------------------------------------ | ------------ | ---------------------------------------------------- |
| Rol → Usuario.idRol                                    |   1 : 0..N   | Rol asignado al usuario                              |
| Docente → Usuario.idDocente                            | 0:1 : 0..N   | Docente vinculado al usuario                         |
| Rol → RolPermiso.idRol                                 | 1 : 0..N     | Permisos que otorga el rol                           |
| Permiso → RolPermiso.idPermiso                         | 1 : 0..N     | Rol que recibe el permiso                            |
| Usuario → SesionUsuario.idUsuario                      | 1 : 0..N     | Sesiones del usuario                                 |
| Usuario → Administrador.idUsuario                     | 1 : 0..1     | Identidad específica del administrador               |
| SesionUsuario → Auditoria.(idSesionUsuario, idUsuario) | 1 : 0..N     | FK compuesta; autor de la acción dentro de la sesión |
| VersionDocumento → Auditoria.idVersionDoc              | 0..1 : 0..N  | Documento afectado, si aplica                        |

## Grupo: DOCENTE

### Categoria

| Valor |
| --- |
| Auxiliar |
| Asociado |
| Principal |

### DepartamentoAcademico

| *   | Atributo   | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ---------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id         | SMALLINT     | 1        | 1      |         |       |
| FK  | idFacultad | SMALLINT     | 1        | 0      |         |       |
|     | nombre     | VARCHAR(80)  | 1        | 1      |         |       |

### Docente

| *   | Atributo            | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                  | INT          | 1        | 1      |         |       |
| FK  | idDepartamento      | SMALLINT     | 1        | 0      |         |       |
|     | categoria           | CATEGORIA    | 1        | 0      |         |       |
|     | dni                 | CHAR(8)      | 1        | 1      |         |       |
|     | nombres             | VARCHAR(70)  | 1        | 0      |         |       |
|     | apellidos           | VARCHAR(70)  | 1        | 0      |         |       |
|     | correoInstitucional | VARCHAR      | 1        | 1      |         |       |
|     | modalidad           | VARCHAR(80)  | 1        | 0      |         |       |
|     | regimen             | VARCHAR(80)  | 0        | 0      |         |       |
| NN  | fechaNombramiento   | DATE         | 0        | 0      |         |       |
|     | fechaAuxiliar       | DATE         | 0        | 0      |         |       |
|     | fechaAsociado       | DATE         | 0        | 0      |         |       |
|     | fechaPrincipal      | DATE         | 0        | 0      |         |       |

Las fechas de categoría registran el día en que el docente adquirió cada categoría. Son opcionales y no únicas.

### Legajo

| *   | Atributo      | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id            | INT          | 1        | 1      |         |       |
| FK  | idDocente     | INT          | 1        | 1      |         |       |
|     | codigoLegajo  | VARCHAR      | 1        | 1      |         |       |
|     | fechaApertura | DATE         | 1        | 0      |         |       |
|     | estado        | CHAR(1)      | 1        | 0      |         |       |

### RegistroMerito

| *   | Atributo         | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK                                                                                            |
| --- | ---------------- | ------------ | -------- | ------ | ------- | ------------------------------------------------------------------------------------------------ |
| PK  | id               | INT          | 1        | 1      |         |                                                                                                  |
| FK  | idLegajo         | INT          | 1        | 0      |         |                                                                                                  |
|     | descripcion      | VARCHAR      | 1        | 0      |         ||
|     | fechaMerito      | DATE         | 1        | 0      |         |                                                                                                  |
|     | fechaRegistro    | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | datosEspecíficos | JSON         | 0        | 0      |         |                                                                                                  |

### Relaciones del grupo

| Relación mediante FK                           | Cardinalidad | Condición                                                 |
| ---------------------------------------------- | ------------ | --------------------------------------------------------- |
| Facultad → DepartamentoAcademico.idFacultad    | 1 : 0..N     | Facultad a la que pertenece el departamento               |
| DepartamentoAcademico → Docente.idDepartamento | 1 : 0..N     | Cada docente pertenece obligatoriamente a un departamento |
| Docente → Legajo.idDocente                     | 1 : 0..1     | Legajo único del docente                                  |
| Legajo → RegistroMerito.idLegajo               | 1 : 0..N     | Méritos acumulados en el legajo                           |


## Grupo: ASIGNACION

### Facultad

| *   | Atributo       | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id             | SMALLINT     | 1        | 1      |         |       |
|     | codigoFacultad | CHAR(3)      | 1        | 1      |         |       |
|     | nombre         | VARCHAR(80)  | 1        | 1      |         |       |

### Convocatoria

| *   | Atributo      | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK      |
| --- | ------------- | -------------- | -------- | ------ | ------- | ---------- |
| PK  | id            | INT            | 1        | 1      |         |            |
| FK  | idFacultad    | SMALLINT       | 1        | 0      |         |            |
| FK  | idTablaCalificacion | SMALLINT | 1        | 0      |         |            |
|     | tipoProceso   | VARCHAR        | 1        | 0      |         |            |
|     | numeroResolucionAutorizacion | VARCHAR | 0        | 0      |         |            |
|     | fechaApertura | TIMESTAMPTZ(0) | 1        | 0      |         |            |
|     | fechaCierre   | TIMESTAMPTZ(0) | 0        | 0      |         |            |
|     | estado        | CHAR(1)        | 1        | 0      |         | IN (0,1,2) |


**Checks compuestos**

* `fechaCierre IS NULL OR fechaCierre > fechaApertura`
* `estado <> '1' OR fechaCierre IS NOT NULL`
* `estado <> '0' OR fechaCierre IS NULL`


### Postulacion

| *   | Atributo            | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK                                    |
| --- | ------------------- | -------------- | -------- | ------ | --------------------- | ---------------------------------------- |
| PK  | id                  | INT            | 1        | 1      |                       |                                          |
| FK  | idConvocatoria      | INT            | 1        | 0      |                       |                                          |
| FK  | idLegajo            | INT            | 1        | 0      |                       |                                          |
|     | fechaHora           | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |                                          |
|     | estado              | CHAR(1)        |          | 0      |                       | IN (0,1,2)                               |
|     | categoriaSolicitada | CATEGORIA      | 0        | 0      |                       | IS NULL OR  IN ('ASOCIADO', 'PRINCIPAL') |

**Uniques y Checks compuestos**

* `UNIQUE (idConvocatoria, idLegajo)`  | una postulación por legajo en cada convocatoria; no impide postular en convocatorias diferentes.

### ComisionEvaluadora

| *     | Atributo         | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| ----- | ---------------- | ------------ | -------- | ------ | ------- | ----- |
| PK    | id               | INT          | 1        | 1      |         |       |
| FK NN | idConvocatoria   | INT          | 1        | 0      |         |       |
| FK NN | idDepartamento   | SMALLINT     | 1        | 0      |         |       |
|       | fechaInstalacion | DATE         | 0        | 0      |         |       |

### AsignacionComision

| *   | Atributo      | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id            | INT          | 1        | 1      |         |       |
| FK  | idPostulacion | INT          | 1        | 0      |         |       |
| FK  | idComision    | INT          | 1        | 0      |         |       |
|     | fecha         | DATE         | 1        | 0      |         |       |


**Unique y Check compuestos**

 * `UNIQUE (idPostulacion, idComision)`

### MiembroComision

| *   | Atributo           | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------ | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                 | INT          | 1        | 1      |         |       |
| FK  | idComision         | INT          | 1        | 0      |         |       |
| FK  | idUsuario          | INT          | 1        | 0      |         |       |
|     | cargo              | VARCHAR      | 1        | 0      |         |       |
|     | fechaIncorporacion | DATE         | 1        | 0      |         |       |
|     | fechaTermino       | DATE         | 0        | 0      |         |       |

**Uniques y Checks compuestos**

* `CHECK(fechaTermino IS NULL OR fechaTermino>fechaIncorporacion)
* `UNIQUE (idComision, idUsuario, fechaIncorporacion)` | Permite reincorporaciones en fechas distintas sin duplicar el mismo ingreso.

**Indices

* `CREATE UNIQUE INDEX ux_miembro_vigente ON MiembroComision (idComision, idUsuario) WHERE fechaTermino IS NULL` | Evita dos membresías abiertas del mismo usuario en la misma comisión y permite conservar registro histórico

### Relaciones del grupo

| Relación mediante FK                                      | Cardinalidad | Condición                            |
| --------------------------------------------------------- | ------------ | ------------------------------------ |
| Facultad → Convocatoria.idFacultad                        | 1 : 0..N     | Facultad que convoca                 |
| TablaCalificaciones → Convocatoria.idTablaCalificacion    | 1 : 0..N     | Cada convocatoria utiliza una tabla de calificaciones; una tabla puede aplicarse a ninguna o varias convocatorias |
| Convocatoria → Postulacion.idConvocatoria                 | 1 : 0..N     | Postulaciones recibidas              |
| Legajo → Postulacion.idLegajo                             | 1 : 0..N     | Legajo que se postula                |
| Convocatoria → ComisionEvaluadora.idConvocatoria          | 1 : 0..N     | Comisión de la convocatoria          |
| DepartamentoAcademico → ComisionEvaluadora.idDepartamento | 1 : 0..N     | Departamento que integra la comisión |
| Postulacion → AsignacionComision.idPostulacion            | 1 : 0..N     | Postulación asignada a una comisión  |
| ComisionEvaluadora → AsignacionComision.idComision        | 1 : 0..N     | Comisión asignada a la postulación   |
| ComisionEvaluadora → MiembroComision.idComision           | 1 : 0..N     | Miembros de la comisión              |
| Usuario → MiembroComision.idUsuario                       | 1 : 0..N     | Usuario que actúa como miembro       |

## Grupo: TABLA DE CALIFICACIONES

### TablaCalificaciones

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | SMALLINT     | 1        | 1      |         |       |
|     | version         | VARCHAR      | 1        | 1      |         |       |
|     | vigencia        | DATERANGE    | 1        | 0      |         |       |
|     | puntajeMinimo   | DECIMAL(6,3) | 1        | 0      | 55      | >= 0  |
### Rubro

| *   | Atributo            | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                  | SMALLINT     | 1        | 1      |         |       |
| FK  | idTablaCalificacion | SMALLINT     | 1        | 0      |         |       |
|     | numero              | Integer      | 1        | 0      |         | BETWEEN 1 AND 11 |
|     | nombre              | VARCHAR(100) | 1        | 0      |         |       |
|     | puntajeMaximo       | DECIMAL(5,3) | 1        | 0      |         | >= 0  |
|     | instrucciones       | VARCHAR      | 0        | 0      |         |       |


**Uniques compuestos**

* `UNIQUE (idTablaCalificacion, numero)` | El número de rubro no se repite dentro de una versión de la tabla.

### Item

| *   | Atributo              | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK           |
| --- | --------------------- | ------------ | -------- | ------ | ------- | --------------- |
| PK  | id                    | SMALLINT     | 1        | 1      |         |                 |
| FK  | idRubro               | SMALLINT     | 0        | 0      |         |                 |
| FK  | idItemPadre           | SMALLINT     | 0        | 0      |         |                 |
|     | codigo                | VARCHAR      | 1        | 1      |         |                 |
|     | denominacion          | VARCHAR      | 1        | 0      |         |                 |
|     | orden                 | SMALLINT     | 1        | 0      |         | >0              |
|     | puntajeMaximo         | DECIMAL(5,3) | 0        | 0      |         | >=0             |
|     | permiteRegistro       | BOOLEAN      | 1        | 0      |         |                 |
|     | unidad                | CHAR(1)      | 1        | 0      |         | IN('0','1','2') |
|     | descripcion           | VARCHAR      | 1        | 0      |         |                 |
|     | puntajePorUnidad      | DECIMAL(5,3) | 1        | 0      |         | >=0             |
|     | limiteAplicable       | DECIMAL(5,3) | 0        | 0      |         | >=0             |
|     | bonificacionPorUnidad | DECIMAL(5,3) | 0        | 0      |         | >=0             |
|     | modoAcumulacion       | VARCHAR(10)  | 1        | 0      |         | IN('SUMA','MAXIMO') |
|     | documentacionRequerida| VARCHAR      | 0        | 0      |         |                 |
|     | datosRequeridos       | JSONB        | 0        | 0      |         |                 |
|     | instrucciones         | VARCHAR      | 0        | 0      |         |                 |

**Checks compuestos**

* `CHECK ((idRubro IS NOT NULL AND idItemPadre IS NULL) OR (idRubro IS NULL AND idItemPadre IS NOT NULL))` | Cada ítem pertenece directamente a un rubro o a otro ítem.
* La jerarquía de ítems debe validarse para impedir ciclos.

### CriterioCalificacion

| *   | Atributo             | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                   | INT          | 1        | 1      |         |       |
| FK  | idItem               | SMALLINT     | 1        | 0      |         |       |
|     | descripcion          | VARCHAR      | 1        | 0      |         |       |
|     | puntajeUnidad        | DECIMAL(5,3) | 1        | 0      |         | >=0   |
|     | unidadMedida         | VARCHAR      | 1        | 0      |         |       |
|     | limiteAplicable      | DECIMAL(5,3) | 0        | 0      |         | >=0   |
|     | bonificacionPorUnidad| DECIMAL(5,3) | 0        | 0      |         | >=0   |
|     | condicionAplicacion  | VARCHAR      | 0        | 0      |         |       |
|     | reglaExclusion       | VARCHAR      | 0        | 0      |         |       |
|     | reglaBonificacion    | VARCHAR      | 0        | 0      |         |       |


### Relaciones del grupo

| Relación mediante FK                            | Cardinalidad | Condición                     |
| ----------------------------------------------- | ------------ | ----------------------------- |
| TablaCalificaciones → Rubro.idTablaCalificacion | 1 : 0..N     | Rubros de la versión de tabla |
| Rubro → Item.idRubro                            | 0..1 : 0..N  | Ítems asociados directamente al rubro |
| Item → Item.idItemPadre                         | 0..1 : 0..N  | Jerarquía de ítems                    |
| Item → CriterioCalificacion.idItem               | 1 : 0..N     | Criterios aplicables al ítem  |

## Grupo: EVALUACION

### EvaluacionLegajo

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK      |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ---------- |
| PK  | id                 | INT            | 1        | 1      |         |            |
| FK  | idComisionAsignada | INT            | 1        | 0      |         |            |
|     | fechaInicio        | TIMESTAMPTZ(0) | 1        | 0      |         |            |
|     | fechaConclusion    | TIMESTAMPTZ(0) | 0        | 0      |         |            |
|     | estado             | CHAR(1)        | 1        | 0      |         | IN (0,1,2) |
|     | puntajeTotal       | DECIMAL(6,3)   | 0        | 0      |         | >=0        |
|     | cumpleMinimo       | BOOLEAN        | 0        | 0      |         |            |
|     | recomendacion      | VARCHAR(3000)  | 0        | 0      |         |            |

### PuntajeRubro

| *   | Atributo          | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ----------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                | INT          | 1        | 1      |         |       |
| FK  | idEvaluacionLegajo| INT          | 1        | 0      |         |       |
| FK  | idRubro           | SMALLINT     | 1        | 0      |         |       |
|     | puntajeCalculado  | DECIMAL(6,3) | 1        | 0      |         | >=0   |
|     | puntajeFinal      | DECIMAL(6,3) | 1        | 0      |         | >=0   |
|     | observaciones     | VARCHAR      | 0        | 0      |         |       |

**Unique compuesto**

* `UNIQUE (idEvaluacionLegajo, idRubro)` | Una evaluación registra un puntaje consolidado por rubro.

**Checks compuestos**

* `CHECK (fechaConclusion IS NULL OR fechaConclusion >= fechaInicio)`
* `CHECK (fechaConclusion IS NULL OR (puntajeTotal IS NOT NULL AND cumpleMinimo IS NOT NULL AND recomendacion IS NOT NULL))` | Una evaluación concluida debe registrar puntaje, resultado y recomendación

### PresentacionMerito

| *   | Atributo          | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK            |
| --- | ----------------- | -------------- | -------- | ------ | ------- | ---------------- |
| PK  | id                | INT            | 1        | 1      |         |                  |
| FK  | idPostulacion     | INT            | 1        | 0      |         |                  |
| FK  | idRegistroMerito  | INT            | 1        | 0      |         |                  |
| FK  | idVersionDoc      | INT            | 1        | 0      |         |                  |
| FK  | idItem            | SMALLINT       | 0        | 0      |         |                  |
|     | cantidadDeclarada | SMALLINT       | 1        | 0      |         | >0               |
|     | estado            | CHAR(1)        | 1        | 0      | '0'     | IN ('0','1','2') |
|     | fechaPresentacion | TIMESTAMPTZ(0) | 1        | 0      |         |                  |


**Unique y Check compuestos**

* `UNIQUE (idPostulacion, idRegistroMerito)` | Cada mérito se presenta una sola vez por postulación

### ValoracionMerito

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ----- |
| PK  | id                 | INT            | 1        | 1      |         |       |
| FK  | idEvaluacionLegajo | INT            | 1        | 0      |         |       |
| FK  | idPresentacionM    | INT            | 1        | 0      |         |       |
| FK  | idCriterioCalificacion | INT        | 0        | 0      |         |       |
|     | cantidadAcreditada | DECIMAL(8,3)   | 0        | 0      |         | >=0   |
|     | aplicaBonificacion | BOOLEAN        | 0        | 0      |         |       |
|     | ambitoAgrupacion   | VARCHAR        | 0        | 0      |         |       |
|     | puntajeCalculado   | DECIMAL(5,3)   | 0        | 0      |         | >=0   |
|     | puntajeAsignado    | DECIMAL(5,3)   | 0        | 0      |         | >=0   |
|     | fechaValoracion    | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | justificacion      | VARCHAR        | 0        | 0      |         |       |

**Unique y Check compuestos**

* `UNIQUE (idEvaluacionLegajo, idPresentacionM)` | Se permite una sola calificación por mérito en cada evaluación de legajo. Los cambios posteriores se registran en `AjustePuntaje`.
* `CHECK (fechaValoracion IS NULL OR (cantidadAcreditada IS NOT NULL AND aplicaBonificacion IS NOT NULL AND puntajeCalculado IS NOT NULL AND puntajeAsignado IS NOT NULL))` | Permite mantener una valoración pendiente, pero exige que sus resultados estén definidos al registrarla.

### InformeEvaluacion

| *     | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| ----- | ------------------ | -------------- | -------- | ------ | ------- | ----- |
| PK    | id                 | INT            | 1        | 1      |         |       |
| FK NN | idEvaluacionLegajo | INT            | 1        | 0      |         |       |
|       | numero             | VARCHAR        | 1        | 0      |         |       |
|       | version            | SMALLINT       | 1        | 0      |         | >0    |
|       | fechaEmision       | DATE           | 0        | 0      |         |       |
|       | referenciaContenido| VARCHAR        | 0        | 0      |         |       |
|       | estadoPublicacion  | VARCHAR        | 1        | 0      |         |       |
|       | fechaPublicacion   | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Uniques y Checks compuestos**

* `UNIQUE (idEvaluacionLegajo, version)` | Mas de un informe por evaluacion ante posibilidad de correcciones
* `CHECK (fechaPublicacion IS NULL OR (fechaEmision IS NOT NULL AND referenciaContenido IS NOT NULL AND (fechaPublicacion >= fechaEmision))` | La publicación requiere una fecha de emisión y una referencia al contenido.
* Validar que `estadoPublicacion` y `fechaPublicacion` representen estados coherentes de publicación, según los valores definidos para la enumeración del diagrama.
### PruebaEvaluacion

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK                                        |
| --- | ------------------ | -------------- | -------- | ------ | ------- | -------------------------------------------- |
| PK  | id                 | INT            | 1        | 1      |         |                                              |
| FK  | idEvaluacionLegajo | INT            | 1        | 0      |         |                                              |
|     | tipo               | VARCHAR        | 1        | 0      |         |                                              |
|     | fecha              | DATE           | 1        | 0      |         |                                              |
|     | observaciones      | VARCHAR        | 0        | 0      |         |                                              |
|     | puntaje            | DECIMAL(6,3)   | 0        | 0      |         | >=0                                          |

### AjustePuntaje

| *   | Atributo         | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | ---------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id               | INT            | 1        | 1      |                       |       |
| FK  | idPuntajeRubro   | INT            | 0        | 0      |                       |       |
| FK  | idValoracionMerito | INT          | 0        | 0      |                       |       |
|     | puntajeAnterior  | DECIMAL(5,3)   | 1        | 0      |                       | >=0   |
|     | puntajeNuevo     | DECIMAL(5,3)   | 1        | 0      |                       | >=0   |
|     | justificacion    | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHora        | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |


**Checks compuestos**

* `CHECK ((idPuntajeRubro IS NOT NULL AND idValoracionMerito IS NULL) OR (idPuntajeRubro IS NULL AND idValoracionMerito IS NOT NULL))` | Cada ajuste de puntaje debe estar asociado exclusivamente a un puntaje de rubro o a una valoración de mérito (XOR).
 * `CHECK (puntajeNuevo <> puntajeAnterior)` | Todo ajuste debe modificar el puntaje anterior. La justificación debe ser obligatoria y no estar vacía.
### Relaciones del grupo

| Relación mediante FK                                          | Cardinalidad | Condición                                                            |
| ------------------------------------------------------------- | ------------ | -------------------------------------------------------------------- |
| AsignacionComision → EvaluacionLegajo.idComisionAsignada      | 1 : 0..N     | Evaluación originada por la asignación                               |
| EvaluacionLegajo → PuntajeRubro.idEvaluacionLegajo            | 1 : 0..N     | Puntajes consolidados por rubro                                       |
| Rubro → PuntajeRubro.idRubro                                  | 1 : 0..N     | Rubro evaluado                                                        |
| Postulacion → PresentacionMerito.idPostulacion                | 1 : 0..N     | Presentación de la postulación                                       |
| RegistroMerito → PresentacionMerito.idRegistroMerito          | 1 : 0..N     | Mérito presentado                                                    |
| VersionDocumento → PresentacionMerito.idVersionDoc            | 1 : 0..N     | Versión documental que respalda la presentación                      |
| Item → PresentacionMerito.idItem                              | 0..1 : 0..N  | Ítem al que se declara el mérito                                      |
| PresentacionMerito → ValoracionMerito.idPresentacionM         | 1 : 0..N     | Evaluaciones del mérito presentado                                   |
| EvaluacionLegajo → ValoracionMerito.idEvaluacionLegajo        | 1 : 0..N     | Evaluación de legajo asociada                                        |
| CriterioCalificacion → ValoracionMerito.idCriterioCalificacion | 0..1 : 0..N | Criterio usado para valorar el mérito                                 |
| EvaluacionLegajo → PruebaEvaluacion.idEvaluacionLegajo        | 1 : 0..N     | Pruebas de la evaluación de legajo                                   |
| EvaluacionLegajo → InformeEvaluacion.idEvaluacionLegajo       | 1 : 0..N     | Una evaluación puede tener varias versiones de informe o ninguna al inicio; no se repite la versión dentro de la misma evaluación. |
| PuntajeRubro → AjustePuntaje.idPuntajeRubro                  | 0..1 : 0..N  | Ajustes del puntaje del rubro                                         |
| ValoracionMerito → AjustePuntaje.idValoracionMerito                 | 0..1 : 0..N  | Ajustes de puntaje de la evaluación sin documentos                   |

## Grupo: DOCUMENTACIÓN

### tipoDocumento

| *   | Atributo | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id       | SMALLINT     | 1        | 1      |         |       |
|     | nombre   | VARCHAR(100) | 1        | 1      |         |       |

### Documento

| *   | Atributo       | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id             | INT            | 1        | 1      |         |       |
| FK  | idRegistroMerito| INT           | 1        | 0      |         |       |
| FK  | idTipoDocumento| SMALLINT       | 1        | 0      |         |       |
|     | denominacion   | VARCHAR        | 1        | 0      |         |       |
|     | fechaRegistro  | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |

### VersionDocumento

| *   | Atributo          | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | ----------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id                | INT            | 1        | 1      |                       |       |
| FK  | idDocumento       | INT            | 1        | 0      |                       |       |
|     | numeroVersion     | SMALLINT       | 1        | 0      |                       | >0    |
|     | nombreArchivo     | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHoraEntrega | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | referenciaArchivo | VARCHAR        | 1        | 0      |                       |       |

**Uniques compuestos**

* `UNIQUE (idDocumento, numeroVersion)` | Impide repetir un número de versión dentro de un mismo documento.

### ValidacionDocumento

| *   | Atributo        | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id              | INT            | 1        | 1      |         |       |
| FK  | idPresentacionM | INT            | 1        | 0      |         |       |
|     | decision        | VARCHAR        | 0        | 0      |         |       |
|     | justificacion   | VARCHAR        | 0        | 0      |         |       |
|     | fechaHora       | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Unique y Check compuestos**

* `CHECK ((decision IS NULL AND fechaHora IS NULL) OR (decision IS NOT NULL AND fechaHora IS NOT NULL))` | Una validación pendiente no tiene decisión ni fecha de resolución. Ambos atributos deben registrarse conjuntamente.
* `UNIQUE (idPresentacionM)` | Permite una única validación por presentación de mérito. Las revisiones se realizan actualizando el registro y conservando los cambios mediante auditoría.

### ObservacionDocumental

| *   | Atributo      | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id            | INT            | 1        | 1      |         |       |
| FK  | idValidacion  | INT            | 1        | 1      |         |       |
|     | descripcionOmision | VARCHAR     | 1        | 0      |         |       |
|     | fechaLimite   | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | estado        | VARCHAR        | 1        | 0      |         |       |

### DetalleObservacion

| *   | Atributo       | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id             | INT          | 1        | 1      |         |       |
| FK  | idObservacion  | INT          | 1        | 0      |         |       |
|     | descripcionProblema | VARCHAR | 1        | 0      |         |       |
|     | estado         | VARCHAR      | 1        | 0      |         |       |

### Subsanacion

| *   | Atributo                | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | ----------------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id                      | INT            | 1        | 1      |                       |       |
| FK  | idVersionDocumento      | INT            | 1        | 1      |                       |       |
| FK  | idObservacionDocumental | INT            | 1        | 1      |                       |       |
|     | descripcionRespuesta    | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHoraPresentacion   | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | estadoRevision          | VARCHAR        | 1        | 0      |         |       |

### DetalleSubsanacion

| *   | Atributo             | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                   | INT          | 1        | 1      |         |       |
| FK  | idSubsanacion        | INT          | 1        | 0      |         |       |
|     | descripcionRespuesta | VARCHAR      | 1        | 0      |         |       |
|     | estadoRevision       | VARCHAR      | 1        | 0      |         |       |

### Relaciones del grupo

| Relación mediante FK                                        | Cardinalidad | Condición                          |
| ----------------------------------------------------------- | ------------ | ---------------------------------- |
| RegistroMerito → Documento.idRegistroMerito                 | 1 : 0..N     | Documentos asociados al mérito     |
| tipoDocumento → Documento.idTipoDocumento                   | 1 : 0..N     | Tipo del documento                 |
| Documento → VersionDocumento.idDocumento                    | 1 : 0..N     | Versiones del documento            |
| PresentacionMerito → ValidacionDocumento.idPresentacionM    | 1 : 0..1     | Validación de la presentación      |
| ValidacionDocumento → ObservacionDocumental.idValidacion    | 1 : 0..1     | Observaciones de la validación     |
| ObservacionDocumental → Subsanacion.idObservacionDocumental | 1 : 0..1     | Subsanación de la observación      |
| ObservacionDocumental → DetalleObservacion.idObservacion    | 1 : 1..N     | Problemas específicos observados    |
| Subsanacion → DetalleSubsanacion.idSubsanacion              | 1 : 1..N     | Respuestas y revisión por detalle   |
| VersionDocumento → Subsanacion.idVersionDocumento           | 1 : 0..1     | Entregar un documento corregido    |


## Reglas entre tablas pendientes de implementación

### Seguridad y accesos

- **Usuario y Docente:** `UNIQUE (idDocente, idRol)` No garantiza el máximo de dos cuentas por docente ni que estas correspondan exclusivamente a los roles de docente y miembro de comisión. Validar los roles permitidos durante la creación y modificación de usuarios.
- **MiembroComision:** el índice `ux_miembro_vigente` impide duplicar membresías abiertas de un mismo usuario en una comisión, pero no evita períodos históricos superpuestos. Validar estos intervalos si se exige exclusividad temporal.
- **Auditoria y SesionUsuario:** Validar que `fechaHora` corresponda temporalmente a la sesión, considerando que esta puede permanecer abierta.

### Postulaciones y asignaciones

- **Postulacion y Convocatoria:** `fechaHora` debe encontrarse dentro del período permitido para postular. `categoriaSolicitada` debe ser `NULL` en procesos de ratificación y obligatoria en procesos de promoción, conforme a la interpretación definitiva de `tipoProceso`.
- **AsignacionComision:** la comisión asignada y la postulación deben pertenecer a la misma convocatoria.
- **ComisionEvaluadora:** asegurar que el departamento académico asociado corresponda a la facultad de la convocatoria.

### Presentación y evaluación de méritos

- **PresentacionMerito y Postulacion:** `RegistroMerito.idLegajo` debe coincidir con `Postulacion.idLegajo`, evitando presentar méritos pertenecientes a otro docente.
- **PresentacionMerito y VersionDocumento:** garantizar que `idVersionDoc` corresponda a un `Documento` vinculado al mismo `RegistroMerito` de la presentación. Puede validarse con una FK compuesta entre `PresentacionMerito`, `VersionDocumento` y `Documento` o mediante validación transaccional.
- **ValoracionMerito:** la presentación evaluada debe pertenecer a la misma postulación vinculada a `EvaluacionLegajo` mediante `AsignacionComision`.
- **Cantidad acreditada:** no debe superar `cantidadDeclarada` cuando esta última represente el máximo solicitado.

### Tabla de calificaciones y pruebas

- **TablaCalificaciones:** verificar la continuidad temporal entre las versiones usando el período de vigencia registrado.
- **Tabla aplicable:** los ítems presentados y los criterios de calificación deben pertenecer a la versión de `TablaCalificaciones` asociada a la convocatoria. Debe garantizarse la pertenencia mediante FK o validación equivalente.
- **Cálculo de puntajes:** verificar máximos, bonificaciones, límites y modos de acumulación definidos en `Rubro`, `Item` y `CriterioCalificacion`. Los puntajes totales deben ser coherentes con `PuntajeRubro` y sus ajustes, y `cumpleMinimo` debe calcularse usando el `puntajeMinimo` de la tabla correspondiente.

### Ajustes de puntaje

- **Historial de ajustes:** `puntajeAnterior` debe coincidir con el puntaje vigente antes de aplicar el ajuste. Registrar el cambio y actualizar de forma atómica el `PuntajeRubro` o la `ValoracionMerito` correspondiente.

### Documentación, validaciones y subsanaciones

- **ValidacionDocumento:** la restricción `UNIQUE (idPresentacionM)` permite una única validación por presentación. Las decisiones posteriores se actualizan en el mismo registro y sus cambios deben conservarse mediante auditoría.
- **ObservacionDocumental:** una observación debe corresponder a una validación existente. Si se exige que las observaciones se originen exclusivamente por rechazos, verificar que `ValidacionDocumento.decision = FALSE`.
- **Plazos:** `ObservacionDocumental.fechaLimite` no debe ser anterior a la fecha de la validación que la origina. El modelo no registra una fecha propia de creación de la observación.
- **Subsanacion:** la versión documental aportada debe corresponder al mismo mérito de la presentación observada. La subsanación no debe registrarse antes de la observación y debe respetar el plazo establecido, si corresponde.

### Informes de evaluación

- **Publicación:** Falta definir la correspondencia entre `estadoPublicacion` y `fechaPublicacion` para evitar estados contradictorios.

