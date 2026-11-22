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
- [[#Reglas entre tablas e implementación|Reglas entre tablas e implementación]]

## Indicaciones

Este documento describe el modelo relacional derivado del Diagrama de Base de Datos (`docs/Diagramas/DiagramaBaseDatos.drawio`), distribuido en 6 grupos. Cada clase persistente se representa como tabla que permite identificar el **tipo de dato** y **constraints (PK, FK, NOT NULL y UNIQUE)** de los atributos. Debajo de las clases de cada grupo se listan las relaciones mediante FK con su cardinalidad.

Se ha distribuido de tal manera que cada restricción tiene una columna. Ahora bien:

* En las columnas NOT NULL y UNIQUE, `1` indica que debe cumplir con lo señalado. Por tanto, `0` en NOT NULL significa que el dato admitirá valores nulos (NULL) y un `0` en UNIQUE que pueden haber registros que repitan el mismo valor de un determinado atributo.
* DEFAULT contiene propuestas de valores iniciales.
* La cardinalidad se lee **padre : hija**. El primer intervalo indica cuántos padres puede tener una hija; el segundo, cuántas hijas puede tener un padre:
  - `1 : 0..N`: la hija requiere exactamente un padre; el padre puede tener ninguna o varias hijas.
  - `1 : 0..1`: la hija requiere exactamente un padre; el padre admite como máximo una hija.
  - `0..1 : 0..N`: la FK es opcional; el padre puede tener varias hijas.

## Grupo: SEGURIDAD Y ACCESOS

### Rol

| *   | Atributo    | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ----------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id          | SMALLINT     | 1        | 1      |         |       |
|     | nombre      | VARCHAR      | 1        | 1      |         |       |
|     | descripcion | VARCHAR(100) | 0        | 0      |         |       |
|     | activo      | BOOLEAN      | 1        | 0      | FALSE   |       |

### Permiso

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

**Uniques compuestos**

* `UNIQUE (idRol, idPermiso)` | Evita asignar dos veces el mismo permiso al mismo rol.

### Usuario

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | INT          | 1        | 1      |         |       |
| FK  | idRol           | SMALLINT     | 1        | 0      |         |       |
| FK  | idDocente       | INT          | 0        | 0      |         |       |
|     | nombreUsuario   | VARCHAR      | 1        | 1      |         |       |
|     | contrasenaHash  | TEXT         | 1        | 0      |         |       |
|     | activo          | BOOLEAN      | 1        | 0      | FALSE   |       |
|     | esAdministrador | BOOLEAN      | 1        | 0      | FALSE   |       |

**Uniques compuestos**

* `UNIQUE (idDocente, idRol)` | Considerando que un docente puede ser postulante y miembro de comisión, para permitir que un docente tenga más de un usuario se hace que `idDocente` no sea único de forma individual.

**Índices**

* `CREATE UNIQUE INDEX ux_usuario_admin_activo ON Usuario (esAdministrador) WHERE esAdministrador = TRUE AND activo = TRUE` | Garantiza que exista como máximo un usuario administrador activo en el sistema.

### SesionUsuario

| *   | Atributo         | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ---------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id               | BIGINT         | 1        | 1      |         |       |
| FK  | idUsuario        | INT            | 1        | 0      |         |       |
|     | iniciadaEn       | TIMESTAMPTZ(0) | 1        | 0      |         |       |
|     | cerradaEn        | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | detallesTecnicos | JSONB          | 0        | 0      |         |       |

**Uniques y Checks compuestos**

* `CHECK (cerradaEn IS NULL OR cerradaEn >= iniciadaEn)` | Permite sesiones abiertas e impide cerrar antes de iniciar.
* `UNIQUE (id, idUsuario)` | Clave candidata de soporte para la FK compuesta de `Auditoria`.

### Auditoria

| *   | Atributo        | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | --------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id              | BIGINT         | 1        | 1      |                       |       |
| FK  | idUsuario       | INT            | 1        | 0      |                       |       |
| FK  | idSesionUsuario | BIGINT         | 1        | 0      |                       |       |
| FK  | idVersionDoc    | INT            | 0        | 0      |                       |       |
|     | accion          | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHora       | TIMESTAMPTZ(3) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | antes           | JSONB          | 0        | 0      |                       |       |
|     | despues         | JSONB          | 0        | 0      |                       |       |

**Claves foráneas compuestas**

* `FOREIGN KEY (idSesionUsuario, idUsuario) REFERENCES SesionUsuario (id, idUsuario)` | Vincula cada registro de auditoría con la sesión y el usuario que ejecutó la acción.

### Relaciones del grupo

| Relación mediante FK                                   | Cardinalidad | Condición                                            |
| ------------------------------------------------------ | ------------ | ---------------------------------------------------- |
| Rol → Usuario.idRol                                    | 1 : 0..N     | Rol asignado al usuario                              |
| Docente → Usuario.idDocente                            | 0..1 : 0..N  | Docente vinculado al usuario                         |
| Rol → RolPermiso.idRol                                 | 1 : 0..N     | Permisos que otorga el rol                           |
| Permiso → RolPermiso.idPermiso                         | 1 : 0..N     | Rol que recibe el permiso                            |
| Usuario → SesionUsuario.idUsuario                      | 1 : 0..N     | Sesiones del usuario                                 |
| SesionUsuario → Auditoria.(idSesionUsuario, idUsuario) | 1 : 0..N     | FK compuesta; autor de la acción dentro de la sesión |
| VersionDocumento → Auditoria.idVersionDoc              | 0..1 : 0..N  | Versión documental afectada, si aplica               |

## Grupo: DOCENTE

### Categoria

| Valor     |
| --------- |
| Auxiliar  |
| Asociado  |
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
|     | fechaNombramiento   | DATE         | 1        | 0      |         |       |
|     | fechaAuxiliar       | DATE         | 0        | 0      |         |       |
|     | fechaAsociado       | DATE         | 0        | 0      |         |       |
|     | fechaPrincipal      | DATE         | 0        | 0      |         |       |

Las fechas de categoría registran el día en que el docente adquirió cada categoría. Son opcionales y no únicas.

### Legajo

| *   | Atributo      | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id            | INT          | 1        | 1      |         |       |
| FK  | idDocente     | INT          | 1        | 1      |         |       |
|     | fechaApertura | DATE         | 1        | 0      |         |       |

### RegistroMerito

| *   | Atributo         | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ---------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id               | INT          | 1        | 1      |         |       |
| FK  | idLegajo         | INT          | 1        | 0      |         |       |
|     | descripcion      | VARCHAR      | 1        | 0      |         |       |
|     | fechaMerito      | DATE         | 1        | 0      |         |       |
| FK  | tipoDocumento    | SMALLINT     | 0        | 0      |         |       |
|     | datosEspecíficos | JSON         | 0        | 0      |         |       |

### Relaciones del grupo

| Relación mediante FK                           | Cardinalidad | Condición                                                 |
| ---------------------------------------------- | ------------ | --------------------------------------------------------- |
| Facultad → DepartamentoAcademico.idFacultad    | 1 : 0..N     | Facultad a la que pertenece el departamento               |
| DepartamentoAcademico → Docente.idDepartamento | 1 : 0..N     | Cada docente pertenece obligatoriamente a un departamento |
| Docente → Legajo.idDocente                     | 1 : 0..1     | Legajo único del docente                                  |
| Legajo → RegistroMerito.idLegajo               | 1 : 0..N     | Méritos acumulados en el legajo                           |
| tipoDocumento → RegistroMerito.tipoDocumento   | 0..1 : 0..N  | Tipo de documento asociado al registro de mérito          |

## Grupo: ASIGNACION

### Facultad

| *   | Atributo       | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id             | SMALLINT     | 1        | 1      |         |       |
|     | codigoFacultad | CHAR(3)      | 1        | 1      |         |       |
|     | nombre         | VARCHAR(80)  | 1        | 1      |         |       |

### Convocatoria

| *   | Atributo            | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK            |
| --- | ------------------- | -------------- | -------- | ------ | ------- | ---------------- |
| PK  | id                  | INT            | 1        | 1      |         |                  |
| FK  | idFacultad          | SMALLINT       | 1        | 0      |         |                  |
| FK  | idTablaCalificacion | SMALLINT       | 1        | 0      |         |                  |
|     | tipoProceso         | BOOLEAN        | 1        | 0      |         |                  |
|     | numResolucion       | VARCHAR        | 0        | 0      |         |                  |
|     | fechaApertura       | TIMESTAMPTZ(0) | 1        | 0      |         |                  |
|     | fechaCierre         | TIMESTAMPTZ(0) | 0        | 0      |         |                  |
|     | estado              | CHAR(1)        | 1        | 0      |         | IN ('0','1','2') |

**Checks compuestos**

* `CHECK (fechaCierre IS NULL OR fechaCierre > fechaApertura)`
* `CHECK (estado <> '1' OR fechaCierre IS NOT NULL)`
* `CHECK (estado <> '0' OR fechaCierre IS NULL)`

### Postulacion

| *   | Atributo            | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK                                   |
| --- | ------------------- | -------------- | -------- | ------ | --------------------- | --------------------------------------- |
| PK  | id                  | INT            | 1        | 1      |                       |                                         |
| FK  | idConvocatoria      | INT            | 1        | 0      |                       |                                         |
| FK  | idLegajo            | INT            | 1        | 0      |                       |                                         |
|     | fechaHora           | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |                                         |
|     | estado              | CHAR(1)        | 0        | 0      |                       | IN ('0','1','2')                        |
|     | categoriaSolicitada | CATEGORIA      | 0        | 0      |                       | IS NULL OR IN ('ASOCIADO', 'PRINCIPAL') |

**Uniques compuestos**

* `UNIQUE (idConvocatoria, idLegajo)` | Una postulación por legajo en cada convocatoria; no impide postular en convocatorias diferentes.

### ComisionEvaluadora

| *   | Atributo         | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ---------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id               | INT          | 1        | 1      |         |       |
| FK  | idConvocatoria   | INT          | 1        | 0      |         |       |
| FK  | idDepartamento   | SMALLINT     | 1        | 0      |         |       |
|     | fechaInstalacion | DATE         | 0        | 0      |         |       |

### AsignacionComision

| *   | Atributo      | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id            | INT          | 1        | 1      |         |       |
| FK  | idPostulacion | INT          | 1        | 0      |         |       |
| FK  | idComision    | INT          | 1        | 0      |         |       |
|     | fecha         | DATE         | 1        | 0      |         |       |

**Uniques compuestos**

* `UNIQUE (idPostulacion, idComision)` | Evita asignar más de una vez la misma comisión a la misma postulación.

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

* `CHECK (fechaTermino IS NULL OR fechaTermino > fechaIncorporacion)`
* `UNIQUE (idComision, idUsuario, fechaIncorporacion)` | Permite reincorporaciones en fechas distintas sin duplicar el mismo ingreso.

**Índices**

* `CREATE UNIQUE INDEX ux_miembro_vigente ON MiembroComision (idComision, idUsuario) WHERE fechaTermino IS NULL` | Evita dos membresías abiertas del mismo usuario en la misma comisión y permite conservar registro histórico.

### Relaciones del grupo

| Relación mediante FK                                      | Cardinalidad | Condición                                                                                                        |
| --------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------- |
| Facultad → Convocatoria.idFacultad                        | 1 : 0..N     | Facultad que convoca                                                                                             |
| TablaCalificaciones → Convocatoria.idTablaCalificacion    | 1 : 0..N     | Cada convocatoria utiliza una tabla de calificaciones; una tabla puede aplicarse a ninguna o varias convocatorias |
| Convocatoria → Postulacion.idConvocatoria                 | 1 : 0..N     | Postulaciones recibidas                                                                                          |
| Legajo → Postulacion.idLegajo                             | 1 : 0..N     | Legajo que se postula                                                                                            |
| Convocatoria → ComisionEvaluadora.idConvocatoria          | 1 : 0..N     | Comisión de la convocatoria                                                                                      |
| DepartamentoAcademico → ComisionEvaluadora.idDepartamento | 1 : 0..N     | Departamento que integra la comisión                                                                             |
| Postulacion → AsignacionComision.idPostulacion            | 1 : 0..N     | Postulación asignada a una comisión                                                                              |
| ComisionEvaluadora → AsignacionComision.idComision        | 1 : 0..N     | Comisión asignada a la postulación                                                                               |
| ComisionEvaluadora → MiembroComision.idComision           | 1 : 0..N     | Miembros de la comisión                                                                                          |
| Usuario → MiembroComision.idUsuario                       | 1 : 0..N     | Usuario que actúa como miembro                                                                                   |

## Grupo: TABLA DE CALIFICACIONES

### TablaCalificaciones

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | SMALLINT     | 1        | 1      |         |       |
|     | resolucion      | VARCHAR      | 1        | 1      |         |       |
|     | fechaEnVigencia | DATE         | 1        | 1      |         |       |
|     | fechaCese       | DATE         | 0        | 1      |         |       |
|     | Activa          | BOOLEAN      | 1        | 0      |         |       |
|     | puntajeMinimo   | DECIMAL(6,3) | 1        | 0      |         | >= 0  |

**Checks compuestos**

* `CHECK (fechaCese IS NULL OR fechaCese > fechaEnVigencia)`
* `CHECK (NOT Activa OR fechaCese IS NULL)`
* `CHECK (Activa OR fechaCese IS NOT NULL)`

**Índices**

* `CREATE UNIQUE INDEX ux_tabla_activa ON TablaCalificaciones (Activa) WHERE Activa = TRUE` | Garantiza que exista a lo sumo una tabla de calificaciones activa a la vez.

### Rubro

| *   | Atributo            | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id                  | SMALLINT     | 1        | 1      |         |       |
| FK  | idTablaCalificacion | SMALLINT     | 1        | 0      |         |       |
|     | numero              | Integer      | 1        | 0      |         | > 0   |
|     | denominacion        | VARCHAR(100) | 1        | 0      |         |       |
|     | puntajeMaximo       | DECIMAL(5,3) | 1        | 0      |         | >= 0  |
|     | modoAcumulacion     | BOOLEAN      | 1        | 0      |         |       |
|     | instrucciones       | JSONB        | 0        | 0      |         |       |

**Uniques compuestos**

* `UNIQUE (idTablaCalificacion, numero)` | El número de rubro no se repite dentro de una misma tabla de calificaciones.

### SubRubro

| *   | Atributo        | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id              | SMALLINT     | 1        | 1      |         |       |
| FK  | idRubro         | SMALLINT     | 1        | 0      |         |       |
|     | descripcion     | VARCHAR(250) | 1        | 0      |         |       |
|     | orden           | SMALLINT     | 1        | 0      |         | > 0   |
|     | puntajeMaximo   | DECIMAL(5,3) | 1        | 0      |         | >= 0  |
|     | modoAcumulacion | BOOLEAN      | 1        | 0      |         |       |
|     | instrucciones   | JSONB        | 0        | 0      |         |       |

**Uniques compuestos**

* `UNIQUE (idRubro, orden)` | El orden del subrubro es único dentro de cada rubro.

En `Rubro` y `SubRubro`, el atributo `instrucciones` sigue la estructura JSON indicada en el diagrama:

```json
{
  "instrucciones": {
    "generales": "",
    "documentacion": "",
    "regla_exclusion": "",
    "regla_bonificacion": ""
  }
}
```

### Item

| *   | Atributo              | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK            |
| --- | --------------------- | ------------ | -------- | ------ | ------- | ---------------- |
| PK  | id                    | SMALLINT     | 1        | 1      |         |                  |
| FK  | idSubRubro            | SMALLINT     | 1        | 0      |         |                  |
|     | unidad                | CHAR(1)      | 1        | 0      |         | IN ('0','1','2') |
|     | descripcion           | VARCHAR      | 1        | 0      |         |                  |
|     | puntajePorUnidad      | DECIMAL(5,3) | 1        | 0      |         | >= 0             |
|     | limiteAplicable       | DECIMAL(5,3) | 0        | 0      |         | >= 0             |
|     | bonificacionPorUnidad | DECIMAL(5,3) | 0        | 0      |         | >= 0             |

### Relaciones del grupo

| Relación mediante FK                            | Cardinalidad | Condición                     |
| ----------------------------------------------- | ------------ | ----------------------------- |
| TablaCalificaciones → Rubro.idTablaCalificacion | 1 : 0..N     | Rubros de la versión de tabla |
| Rubro → SubRubro.idRubro                        | 1 : 0..N     | Subrubros asociados al rubro  |
| SubRubro → Item.idSubRubro                      | 1 : 0..N     | Ítems asociados al subrubro   |

## Grupo: EVALUACION

### EvaluacionLegajo

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK            |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ---------------- |
| PK  | id                 | INT            | 1        | 1      |         |                  |
| FK  | idComisionAsignada | INT            | 1        | 0      |         |                  |
|     | fechaInicio        | TIMESTAMPTZ(0) | 1        | 0      |         |                  |
|     | fechaConclusion    | TIMESTAMPTZ(0) | 0        | 0      |         |                  |
|     | estado             | CHAR(1)        | 1        | 0      |         | IN ('0','1','2') |
|     | puntajeTotal       | DECIMAL(6,3)   | 0        | 0      |         | >= 0             |
|     | cumpleMinimo       | BOOLEAN        | 0        | 0      |         |                  |
|     | puntajePorRubro    | JSONB          | 0        | 0      |         |                  |
|     | recomendacion      | VARCHAR(3000)  | 0        | 0      |         |                  |

**Checks compuestos**

* `CHECK (fechaConclusion IS NULL OR fechaConclusion >= fechaInicio)`
* `CHECK (fechaConclusion IS NULL OR (puntajeTotal IS NOT NULL AND cumpleMinimo IS NOT NULL AND recomendacion IS NOT NULL))` | Una evaluación concluida debe registrar puntaje total, resultado y recomendación.

### PresentacionMerito

| *   | Atributo          | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK            |
| --- | ----------------- | -------------- | -------- | ------ | ------- | ---------------- |
| PK  | id                | INT            | 1        | 1      |         |                  |
| FK  | idPostulacion     | INT            | 1        | 0      |         |                  |
| FK  | idRegistroMerito  | INT            | 1        | 0      |         |                  |
| FK  | idVersionDoc      | INT            | 1        | 0      |         |                  |
| FK  | idSubRubro        | SMALLINT       | 0        | 0      |         |                  |
| FK  | idItem            | SMALLINT       | 0        | 0      |         |                  |
|     | cantidadDeclarada | SMALLINT       | 1        | 0      |         | > 0              |
|     | estado            | CHAR(1)        | 1        | 0      | '0'     | IN ('0','1','2') |
|     | fechaPresentacion | TIMESTAMPTZ(0) | 1        | 0      |         |                  |

**Uniques, FKs y Checks compuestos**

* `UNIQUE (idPostulacion, idRegistroMerito)` | Cada mérito se presenta una sola vez por postulación.
* `CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL) OR (idItem IS NULL AND idSubRubro IS NOT NULL))` | La presentación se declara exclusivamente a un ítem o a un subrubro (XOR).
* `FOREIGN KEY (idVersionDoc, idRegistroMerito) REFERENCES VersionDocumento (id, idRegistroMerito) DEFERRABLE INITIALLY DEFERRED` | Garantiza que la versión documental respalde el mismo registro de mérito presentado.

### EvaluacionMerito

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ----- |
| PK  | id                 | INT            | 1        | 1      |         |       |
| FK  | idEvaluacionLegajo | INT            | 1        | 0      |         |       |
| FK  | idPresentacionM    | INT            | 1        | 0      |         |       |
|     | cantidadAcreditada | SMALLINT       | 0        | 0      |         | >= 0  |
|     | aplicaBonificacion | BOOLEAN        | 0        | 0      |         |       |
|     | puntajeCalculado   | DECIMAL(5,3)   | 0        | 0      |         | >= 0  |
|     | puntajeAsignado    | DECIMAL(5,3)   | 0        | 0      |         | >= 0  |
|     | fechaEvaluacion    | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Uniques y Checks compuestos**

* `UNIQUE (idEvaluacionLegajo, idPresentacionM)` | Se permite una sola calificación por mérito en cada evaluación de legajo. Los cambios posteriores se registran en `AjustePuntaje`.
* `CHECK (fechaEvaluacion IS NULL OR (cantidadAcreditada IS NOT NULL AND aplicaBonificacion IS NOT NULL AND puntajeCalculado IS NOT NULL AND puntajeAsignado IS NOT NULL))` | Permite mantener una evaluación de mérito pendiente, pero exige que sus resultados estén definidos al registrarla.

### InformeEvaluacion

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ----- |
| PK  | id                 | INT            | 1        | 1      |         |       |
| FK  | idEvaluacionLegajo | INT            | 1        | 0      |         |       |
|     | numero             | SMALLINT       | 1        | 0      |         | > 0   |
|     | version            | SMALLINT       | 1        | 0      |         | > 0   |
|     | fechaEmision       | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | contenido          | JSONB          | 0        | 0      |         |       |
|     | estadoPublicacion  | BOOLEAN        | 1        | 0      | FALSE   |       |
|     | fechaPublicacion   | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Uniques y Checks compuestos**

* `UNIQUE (idEvaluacionLegajo, version)` | Permite más de una versión de informe por evaluación ante posibilidad de correcciones, sin repetir versión.
* `CHECK (fechaPublicacion IS NULL OR (fechaEmision IS NOT NULL AND contenido IS NOT NULL AND fechaPublicacion >= fechaEmision))` | La publicación requiere fecha de emisión y contenido definido.
* `CHECK (estadoPublicacion = (fechaPublicacion IS NOT NULL))` | Mantiene la coherencia entre el indicador booleano de publicación y la fecha de publicación.

### ReclamoEvaluacion

| *   | Atributo            | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id                  | INT            | 1        | 1      |         |       |
| FK  | idInformeEvaluacion | INT            | 1        | 1      |         |       |
|     | argumento           | VARCHAR        | 1        | 0      |         |       |
|     | evidencias          | JSONB          | 0        | 0      |         |       |
|     | fechaReclamo        | TIMESTAMPTZ(0) | 0        | 0      |         |       |

El atributo `evidencias` almacena las rutas de respaldo según el formato JSON indicado en el diagrama:

```json
{
  "rutaEvidencia1": "...",
  "rutaEvidenciaN": "..."
}
```

### EvaluacionPrueba

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK                                         |
| --- | ------------------ | -------------- | -------- | ------ | ------- | --------------------------------------------- |
| PK  | id                 | INT            | 1        | 1      |         |                                               |
| FK  | idEvaluacionLegajo | INT            | 1        | 0      |         |                                               |
|     | denominacion       | VARCHAR        | 1        | 0      |         | IN ('CLASE MAGISTRAL', 'ENTREVISTA PERSONAL') |
|     | puntajeTotal       | DECIMAL(6,3)   | 0        | 0      |         | >= 0                                          |
|     | fechaEvaluacion    | TIMESTAMPTZ(0) | 0        | 0      |         |                                               |

### PruebaEvaluacionDetalle

| *   | Atributo           | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------------ | -------------- | -------- | ------ | ------- | ----- |
| PK  | id                 | INT            | 1        | 1      |         |       |
| FK  | idSubRubro         | SMALLINT       | 0        | 0      |         |       |
| FK  | idItem             | SMALLINT       | 0        | 0      |         |       |
| FK  | idPruebaEvaluacion | INT            | 1        | 0      |         |       |
|     | denominacion       | VARCHAR        | 1        | 0      |         |       |
|     | puntaje            | DECIMAL(6,3)   | 0        | 0      |         | >= 0  |
|     | fechaRegistro      | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Checks compuestos**

* `CHECK (fechaRegistro IS NULL OR puntaje IS NOT NULL)` | Exige que el puntaje esté definido al registrar la fecha de calificación del detalle.
* `CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL) OR (idItem IS NULL AND idSubRubro IS NOT NULL))` | Cada detalle de prueba referencia exclusivamente a un ítem o a un subrubro (XOR).

### AjustePuntaje

| *   | Atributo         | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK                   |
| --- | ---------------- | -------------- | -------- | ------ | --------------------- | ----------------------- |
| PK  | id               | INT            | 1        | 1      |                       |                         |
| FK  | idEPruebaDetalle | INT            | 0        | 0      |                       |                         |
| FK  | idEvalMerito     | INT            | 0        | 0      |                       |                         |
|     | puntajeAnterior  | DECIMAL(5,3)   | 1        | 0      |                       | >= 0                    |
|     | puntajeNuevo     | DECIMAL(5,3)   | 1        | 0      |                       | >= 0                    |
|     | justificacion    | VARCHAR        | 1        | 0      |                       | btrim(justificacion)<>'' |
|     | fechaHora        | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |                         |

**Checks compuestos**

* `CHECK ((idEPruebaDetalle IS NOT NULL AND idEvalMerito IS NULL) OR (idEPruebaDetalle IS NULL AND idEvalMerito IS NOT NULL))` | Cada ajuste de puntaje debe estar asociado exclusivamente a un detalle de prueba o a una evaluación de mérito (XOR).
* `CHECK (puntajeNuevo <> puntajeAnterior)` | Todo ajuste debe modificar el puntaje anterior, con justificación obligatoria no vacía.

### Relaciones del grupo

| Relación mediante FK                                              | Cardinalidad | Condición                                                                                                                         |
| ----------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| AsignacionComision → EvaluacionLegajo.idComisionAsignada          | 1 : 0..N     | Evaluación originada por la asignación                                                                                            |
| Postulacion → PresentacionMerito.idPostulacion                    | 1 : 0..N     | Presentación de la postulación                                                                                                    |
| RegistroMerito → PresentacionMerito.idRegistroMerito              | 1 : 0..N     | Mérito presentado                                                                                                                 |
| VersionDocumento → PresentacionMerito.idVersionDoc                | 1 : 0..N     | Versión documental que respalda la presentación                                                                                   |
| SubRubro → PresentacionMerito.idSubRubro                          | 0..1 : 0..N  | Subrubro al que se declara el mérito (cuando no aplica ítem específico)                                                           |
| Item → PresentacionMerito.idItem                                  | 0..1 : 0..N  | Ítem al que se declara el mérito                                                                                                  |
| EvaluacionLegajo → EvaluacionMerito.idEvaluacionLegajo            | 1 : 0..N     | Evaluación de legajo asociada                                                                                                     |
| PresentacionMerito → EvaluacionMerito.idPresentacionM             | 1 : 0..N     | Calificaciones del mérito presentado                                                                                              |
| EvaluacionLegajo → InformeEvaluacion.idEvaluacionLegajo           | 1 : 0..N     | Una evaluación puede tener varias versiones de informe o ninguna al inicio; no se repite la versión dentro de la misma evaluación |
| InformeEvaluacion → ReclamoEvaluacion.idInformeEvaluacion         | 1 : 0..1     | Reclamo único asociado al informe de evaluación                                                                                   |
| EvaluacionLegajo → EvaluacionPrueba.idEvaluacionLegajo            | 1 : 0..N     | Pruebas de la evaluación de legajo (clase magistral y entrevista personal)                                                        |
| EvaluacionPrueba → PruebaEvaluacionDetalle.idPruebaEvaluacion     | 1 : 0..N     | Desglose de calificación de la prueba                                                                                             |
| SubRubro → PruebaEvaluacionDetalle.idSubRubro                     | 0..1 : 0..N  | Subrubro evaluado en el detalle de la prueba                                                                                      |
| Item → PruebaEvaluacionDetalle.idItem                             | 0..1 : 0..N  | Ítem evaluado en el detalle de la prueba                                                                                          |
| PruebaEvaluacionDetalle → AjustePuntaje.idEPruebaDetalle          | 0..1 : 0..N  | Ajustes de puntaje sobre el detalle de una prueba                                                                                 |
| EvaluacionMerito → AjustePuntaje.idEvalMerito                     | 0..1 : 0..N  | Ajustes de puntaje sobre la evaluación de un mérito                                                                               |

## Grupo: DOCUMENTACIÓN

### tipoDocumento

| *   | Atributo | Tipo de Dato | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | -------- | ------------ | -------- | ------ | ------- | ----- |
| PK  | id       | SMALLINT     | 1        | 1      |         |       |
|     | nombre   | VARCHAR(100) | 1        | 1      |         |       |

### VersionDocumento

| *   | Atributo          | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | ----------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id                | INT            | 1        | 1      |                       |       |
| FK  | idRegistroMerito  | INT            | 1        | 0      |                       |       |
|     | numeroVersion     | SMALLINT       | 1        | 0      |                       | > 0   |
|     | nombreArchivo     | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHoraRegistro | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | rutaDocumento     | VARCHAR        | 1        | 0      |                       |       |

**Uniques compuestos**

* `UNIQUE (idRegistroMerito, numeroVersion)` | Impide repetir un número de versión dentro de un mismo registro de mérito.
* `UNIQUE (id, idRegistroMerito)` | Clave candidata de soporte para la FK compuesta de `PresentacionMerito`.

### ValidacionDocumento

| *   | Atributo        | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | --------------- | -------------- | -------- | ------ | ------- | ----- |
| PK  | id              | INT            | 1        | 1      |         |       |
| FK  | idPresentacionM | INT            | 1        | 1      |         |       |
|     | decision        | BOOLEAN        | 0        | 0      |         |       |
|     | fechaHora       | TIMESTAMPTZ(0) | 0        | 0      |         |       |

**Checks compuestos**

* `CHECK ((decision IS NULL AND fechaHora IS NULL) OR (decision IS NOT NULL AND fechaHora IS NOT NULL))` | Una validación pendiente no tiene decisión ni fecha de resolución. Ambos atributos deben registrarse conjuntamente.

### ObservacionDocumental

| *   | Atributo     | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT | CHECK |
| --- | ------------ | -------------- | -------- | ------ | ------- | ----- |
| PK  | id           | INT            | 1        | 1      |         |       |
| FK  | idValidacion | INT            | 1        | 1      |         |       |
|     | justificacion| VARCHAR        | 1        | 0      |         |       |
|     | fechaLimite  | TIMESTAMPTZ(0) | 0        | 0      |         |       |
|     | estado       | BOOLEAN        | 1        | 0      | FALSE   |       |

### Subsanacion

| *   | Atributo                | Tipo de Dato   | NOT NULL | UNIQUE | DEFAULT               | CHECK |
| --- | ----------------------- | -------------- | -------- | ------ | --------------------- | ----- |
| PK  | id                      | INT            | 1        | 1      |                       |       |
| FK  | idVersionDocumento      | INT            | 1        | 1      |                       |       |
| FK  | idObservacionDocumental | INT            | 1        | 1      |                       |       |
|     | descripcionRespuesta    | VARCHAR        | 1        | 0      |                       |       |
|     | fechaHoraPresentacion   | TIMESTAMPTZ(0) | 1        | 0      | CURRENT_<br>TIMESTAMP |       |
|     | estadoRevision          | BOOLEAN        | 1        | 0      | FALSE                 |       |

### Relaciones del grupo

| Relación mediante FK                                        | Cardinalidad | Condición                                          |
| ----------------------------------------------------------- | ------------ | -------------------------------------------------- |
| RegistroMerito → VersionDocumento.idRegistroMerito          | 1 : 0..N     | Versiones documentales asociadas al mérito         |
| PresentacionMerito → ValidacionDocumento.idPresentacionM    | 1 : 0..1     | Validación única de la presentación de mérito      |
| ValidacionDocumento → ObservacionDocumental.idValidacion    | 1 : 0..1     | Observación originada en la validación documental  |
| ObservacionDocumental → Subsanacion.idObservacionDocumental | 1 : 0..1     | Subsanación asociada a la observación documental   |
| VersionDocumento → Subsanacion.idVersionDocumento           | 1 : 0..1     | Entrega de versión documental corregida            |

## Reglas entre tablas e implementación

Las siguientes reglas de integridad inter-tabla complementan las restricciones declarativas y se validan mediante triggers y procedimientos en `backend/migrations/3_reglas_de_implementacion.sql` y `backend/migrations/5_procedimientos_almacenados.sql`:

### Seguridad y accesos

- **Usuario y Docente:** `UNIQUE (idDocente, idRol)` permite asociar distintas cuentas por rol, y el trigger de reglas verifica que un mismo `idDocente` no supere un máximo de dos cuentas. El índice parcial `ux_usuario_admin_activo` asegura un único administrador activo.
- **MiembroComision:** el índice `ux_miembro_vigente` impide duplicar membresías abiertas (`fechaTermino IS NULL`) de un mismo usuario en una comisión, conservando el historial de períodos cerrados.
- **Auditoria y SesionUsuario:** la FK compuesta `(idSesionUsuario, idUsuario)` asegura la autoría de la sesión, y se valida que `Auditoria.fechaHora` se encuentre dentro del intervalo `[iniciadaEn, cerradaEn]` de `SesionUsuario`.

### Postulaciones y asignaciones

- **Postulacion y Convocatoria:** `Postulacion.fechaHora` debe encontrarse dentro del período `[fechaApertura, fechaCierre]` de la convocatoria.
- **AsignacionComision:** la comisión evaluadora (`ComisionEvaluadora.idConvocatoria`) y la postulación (`Postulacion.idConvocatoria`) asignadas deben pertenecer a la misma convocatoria.
- **ComisionEvaluadora:** el departamento académico (`DepartamentoAcademico.idFacultad`) asociado a la comisión debe pertenecer a la misma facultad de la convocatoria (`Convocatoria.idFacultad`).

### Presentación y evaluación de méritos

- **PresentacionMerito y Postulacion:** `RegistroMerito.idLegajo` debe coincidir con `Postulacion.idLegajo`, impidiendo presentar méritos pertenecientes a otro docente.
- **PresentacionMerito y VersionDocumento:** la FK compuesta `(idVersionDoc, idRegistroMerito)` hacia `VersionDocumento (id, idRegistroMerito)` garantiza que la versión documental corresponda al mismo `RegistroMerito` presentado.
- **EvaluacionMerito:** la presentación evaluada (`PresentacionMerito.idPostulacion`) debe pertenecer a la misma postulación vinculada a `EvaluacionLegajo` mediante `AsignacionComision`.

### Tabla de calificaciones y pruebas

- **TablaCalificaciones:** el índice `ux_tabla_activa` y los `CHECK` de vigencia garantizan que solo una tabla permanezca activa (`Activa = TRUE` y `fechaCese IS NULL`) y que las tablas inactivas registren `fechaCese > fechaEnVigencia`.
- **Tabla aplicable y cálculo de puntajes:** los subrubros e ítems declarados en `PresentacionMerito` y `PruebaEvaluacionDetalle` deben pertenecer a la versión de `TablaCalificaciones` de la convocatoria. Los procedimientos verifican topes, bonificaciones y modos de acumulación (`Rubro`, `SubRubro`, `Item`), consolidan el desglose en `EvaluacionLegajo.puntajePorRubro` y determinan `cumpleMinimo` frente a `TablaCalificaciones.puntajeMinimo`.

### Ajustes de puntaje

- **Historial atómico de ajustes:** el trigger `trg_aplicar_ajuste` sobre `AjustePuntaje` impide modificar o eliminar ajustes previos, comprueba que `puntajeAnterior` coincida con el puntaje vigente (`EvaluacionMerito.puntajeAsignado` o `PruebaEvaluacionDetalle.puntaje`) y actualiza atómicamente el registro afectado con `puntajeNuevo`.

### Documentación, validaciones y subsanaciones

- **ValidacionDocumento:** `UNIQUE (idPresentacionM)` mantiene un registro de validación por presentación; toda modificación posterior dispara el trigger `trg_auditar_validacion` para dejar trazabilidad en `Auditoria`.
- **ObservacionDocumental y Subsanacion:** `ObservacionDocumental.fechaLimite` requiere una validación con `fechaHora` registrada y no puede ser anterior a ella. A su vez, `Subsanacion` exige que `VersionDocumento.idRegistroMerito` coincida con el mérito de la presentación observada y que `fechaHoraPresentacion` no sea anterior a `ValidacionDocumento.fechaHora` ni a `VersionDocumento.fechaHoraRegistro`, ni posterior a `ObservacionDocumental.fechaLimite`.

Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-21 21:04:28-05:00
