-- Detener si hay error --> usar UTF-8 --> crear BD --> entrar a la BD
-- "\"" indica comando de psql y debe ejecutarse en dicha terminal
 
\set ON_ERROR_STOP on 
\encoding UTF8

CREATE DATABASE legajos WITH ENCODING = 'UTF8' TEMPLATE = template0;
\connect legajos 


CREATE TYPE Categoria AS ENUM ('AUXILIAR', 'ASOCIADO', 'PRINCIPAL');

-- GRUPO: SEGURIDAD Y ACCESOS (Usuario y sesion usuario se crean después de las clases que necesitan referenciar)
CREATE TABLE Rol (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL UNIQUE,
    descripcion VARCHAR(100),
    activo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE Permiso (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL UNIQUE,
    descripcion VARCHAR,
    activo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE RolPermiso (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRol SMALLINT NOT NULL REFERENCES Rol (id),
    idPermiso SMALLINT NOT NULL REFERENCES Permiso (id),
    activo BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (idRol, idPermiso)
);

-- GRUPO: ASIGNACION.
CREATE TABLE Facultad (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigoFacultad CHAR(3) NOT NULL UNIQUE,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

-- GRUPO: DOCENTE
CREATE TABLE DepartamentoAcademico (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idFacultad SMALLINT NOT NULL REFERENCES Facultad (id),
    nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE Docente (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idDepartamento SMALLINT NOT NULL REFERENCES DepartamentoAcademico (id),
    categoria Categoria NOT NULL,
    dni CHAR(8) NOT NULL UNIQUE,
    nombres VARCHAR(70) NOT NULL,
    apellidos VARCHAR(70) NOT NULL,
    correoInstitucional VARCHAR NOT NULL UNIQUE,
    modalidad VARCHAR(80) NOT NULL,
    regimen VARCHAR(80),
    fechaNombramiento DATE NOT NULL
);
-- GRUPO: SEGURIDAD Y ACCESOS  
CREATE TABLE Usuario (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRol SMALLINT NOT NULL REFERENCES Rol (id),
    idDocente INT REFERENCES Docente (id),
    nombreUsuario VARCHAR NOT NULL UNIQUE,
    contrasenaHash TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT FALSE,
    esAdministrador BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (idDocente, idRol)
);

CREATE TABLE SesionUsuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INT NOT NULL REFERENCES Usuario (id),
    iniciadaEn TIMESTAMPTZ(0) NOT NULL,
    cerradaEn TIMESTAMPTZ(0),
    detallesTecnicos JSONB,
    CHECK (cerradaEn IS NULL OR cerradaEn >= iniciadaEn),
    UNIQUE (id, idUsuario)
);

-- GRUPO: DOCENTE
CREATE TABLE Legajo (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idDocente INT NOT NULL UNIQUE REFERENCES Docente (id),
    fechaApertura DATE NOT NULL
);

-- GRUPO: DOCUMENTACION
CREATE TABLE tipoDocumento (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

-- GRUPO: DOCENTE
CREATE TABLE RegistroMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idLegajo INT NOT NULL REFERENCES Legajo (id),
    descripcion VARCHAR NOT NULL,
    fechaMerito DATE NOT NULL,
    tipoDocumento SMALLINT REFERENCES tipoDocumento (id),
    datosEspecíficos JSON
);

-- GRUPO: DOCUMENTACION
CREATE TABLE VersionDocumento (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRegistroMerito INT NOT NULL REFERENCES RegistroMerito (id),
    numeroVersion SMALLINT NOT NULL CHECK (numeroVersion > 0),
    nombreArchivo VARCHAR NOT NULL,
    fechaHoraRegistro TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    rutaArchivo VARCHAR NOT NULL,
    UNIQUE (idRegistroMerito, numeroVersion)
);

-- GRUPO: SEGURIDAD Y ACCESOS
CREATE TABLE Auditoria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INT NOT NULL,
    idSesionUsuario BIGINT NOT NULL,
    idVersionDoc SMALLINT REFERENCES VersionDocumento (id),
    accion VARCHAR NOT NULL,
    fechaHora TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    antes JSONB,
    despues JSONB,
    FOREIGN KEY (idSesionUsuario, idUsuario)
        REFERENCES SesionUsuario (id, idUsuario)
);

-- GRUPO: ASIGNACION.
CREATE TABLE Convocatoria (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idFacultad SMALLINT NOT NULL REFERENCES Facultad (id),
    tipoProceso BOOLEAN NOT NULL,
    numResolucion VARCHAR,
    fechaApertura TIMESTAMPTZ(0) NOT NULL,
    fechaCierre TIMESTAMPTZ(0),
    estado CHAR(1) NOT NULL CHECK (estado IN ('0', '1', '2')),
    CHECK (fechaCierre IS NULL OR fechaCierre > fechaApertura),
    CHECK (estado <> '1' OR fechaCierre IS NOT NULL),
    CHECK (estado <> '0' OR fechaCierre IS NULL)
);

CREATE TABLE Postulacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idConvocatoria INT NOT NULL REFERENCES Convocatoria (id),
    idLegajo INT NOT NULL REFERENCES Legajo (id),
    fechaHora TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- NOT NULL está vacío en el modelo: se permite NULL.
    estado CHAR(1) CHECK (estado IN ('0', '1', '2')),
    categoriaSolicitada Categoria
        CHECK (categoriaSolicitada IS NULL OR categoriaSolicitada IN ('ASOCIADO', 'PRINCIPAL')),
    UNIQUE (idConvocatoria, idLegajo)
);

CREATE TABLE ComisionEvaluadora (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idConvocatoria INT NOT NULL REFERENCES Convocatoria (id),
    idDepartamento SMALLINT NOT NULL REFERENCES DepartamentoAcademico (id),
    fechaInstalacion DATE
);

CREATE TABLE AsignacionComision (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPostulacion INT NOT NULL REFERENCES Postulacion (id),
    idComision INT NOT NULL REFERENCES ComisionEvaluadora (id),
    fecha DATE NOT NULL,
    UNIQUE (idPostulacion, idComision)
);

CREATE TABLE MiembroComision (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idComision INT NOT NULL REFERENCES ComisionEvaluadora (id),
    idUsuario INT NOT NULL REFERENCES Usuario (id),
    cargo VARCHAR NOT NULL,
    fechaIncorporacion DATE NOT NULL,
    fechaTermino DATE,
    CHECK (fechaTermino IS NULL OR fechaTermino > fechaIncorporacion),
    UNIQUE (idComision, idUsuario, fechaIncorporacion)
);

-- GRUPO: TABLA DE CALIFICACIONES
CREATE TABLE TablaCalificaciones (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    resolucion VARCHAR NOT NULL UNIQUE,
    fechaEnVigencia DATE NOT NULL UNIQUE,
    fechaCese DATE UNIQUE,
    activa BOOLEAN NOT NULL,
    puntajeMinimo DECIMAL(6,3) NOT NULL CHECK (puntajeMinimo >= 0),
    CHECK (fechaCese IS NULL OR fechaCese > fechaEnVigencia),
    CHECK (NOT activa OR fechaCese IS NULL),
    CHECK (activa OR fechaCese IS NOT NULL)
);

CREATE TABLE Rubro (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idTablaCalificacion SMALLINT NOT NULL REFERENCES TablaCalificaciones (id),
    numero INTEGER NOT NULL CHECK (numero > 0),
    denominacion VARCHAR(100) NOT NULL,
    puntajeMaximo DECIMAL(5,3) NOT NULL CHECK (puntajeMaximo >= 0),
    modoAcumulacion BOOLEAN NOT NULL,
    instrucciones JSON,
    UNIQUE (idTablaCalificacion, numero)
);

CREATE TABLE SubRubro (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRubro SMALLINT NOT NULL REFERENCES Rubro (id),
    descripcion VARCHAR(250) NOT NULL,
    orden SMALLINT NOT NULL CHECK (orden > 0),
    puntajeMaximo DECIMAL(5,3) NOT NULL CHECK (puntajeMaximo >= 0),
    modoAcumulacion BOOLEAN NOT NULL,
    instrucciones JSON,
    UNIQUE (idRubro, orden)
);

CREATE TABLE Item (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idSubRubro SMALLINT NOT NULL REFERENCES SubRubro (id),
    unidad CHAR(1) NOT NULL CHECK (unidad IN ('0', '1', '2')),
    descripcion VARCHAR NOT NULL,
    puntajePorUnidad DECIMAL(5,3) NOT NULL CHECK (puntajePorUnidad >= 0),
    limiteAplicable DECIMAL(5,3) CHECK (limiteAplicable >= 0),
    bonificacionPorUnidad DECIMAL(5,3) CHECK (bonificacionPorUnidad >= 0)
);

-- GRUPO: EVALUACION.
CREATE TABLE EvaluacionLegajo (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idComisionAsignada INT NOT NULL REFERENCES AsignacionComision (id),
    fechaInicio TIMESTAMPTZ(0) NOT NULL,
    fechaConclusion TIMESTAMPTZ(0),
    estado CHAR(1) NOT NULL CHECK (estado IN ('0', '1', '2')),
    puntajeTotal DECIMAL(6,3) CHECK (puntajeTotal >= 0),
    cumpleMinimo BOOLEAN,
    puntajePorRubro JSON,
    recomendacion VARCHAR(3000),
    CHECK (fechaConclusion IS NULL OR fechaConclusion >= fechaInicio),
    CHECK (fechaConclusion IS NULL OR (
        puntajeTotal IS NOT NULL AND cumpleMinimo IS NOT NULL
        AND recomendacion IS NOT NULL
    ))
);

CREATE TABLE PresentacionMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPostulacion INT NOT NULL REFERENCES Postulacion (id),
    idRegistroMerito INT NOT NULL REFERENCES RegistroMerito (id),
    idVersionDoc SMALLINT NOT NULL REFERENCES VersionDocumento (id),
    idSubRubro SMALLINT REFERENCES SubRubro (id),
    idItem SMALLINT REFERENCES Item (id),
    cantidadDeclarada SMALLINT NOT NULL CHECK (cantidadDeclarada > 0),
    estado BOOLEAN,
    fechaPresentacion TIMESTAMPTZ(0) NOT NULL,
    UNIQUE (idPostulacion, idRegistroMerito),
    CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL)
        OR (idItem IS NULL AND idSubRubro IS NOT NULL))
);

CREATE TABLE EvaluacionMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES EvaluacionLegajo (id),
    idPresentacionM INT NOT NULL REFERENCES PresentacionMerito (id),
    cantidadAcreditada SMALLINT CHECK (cantidadAcreditada >= 0),
    aplicaBonificacion BOOLEAN,
    puntajeCalculado DECIMAL(5,3) CHECK (puntajeCalculado >= 0),
    puntajeAsignado DECIMAL(5,3) CHECK (puntajeAsignado >= 0),
    fechaEvaluacion TIMESTAMPTZ(0),
    UNIQUE (idEvaluacionLegajo, idPresentacionM),
    CHECK (fechaEvaluacion IS NULL OR (
        cantidadAcreditada IS NOT NULL AND aplicaBonificacion IS NOT NULL
        AND puntajeCalculado IS NOT NULL AND puntajeAsignado IS NOT NULL
    ))
);

CREATE TABLE InformeEvaluacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES EvaluacionLegajo (id),
    numero SMALLINT NOT NULL CHECK (numero > 0),
    version SMALLINT NOT NULL CHECK (version > 0),
    fechaEmision TIMESTAMPTZ(0),
    contenido JSONB,
    estadoPublicacion BOOLEAN NOT NULL DEFAULT FALSE,
    fechaPublicacion TIMESTAMPTZ(0),
    UNIQUE (idEvaluacionLegajo, version),
    CHECK (fechaPublicacion IS NULL OR (
        fechaEmision IS NOT NULL AND contenido IS NOT NULL
        AND fechaPublicacion >= fechaEmision
    )),
    CHECK (estadoPublicacion = (fechaPublicacion IS NOT NULL))
);

CREATE TABLE EvaluacionPrueba (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES EvaluacionLegajo (id),
    denominacion VARCHAR NOT NULL
        CHECK (denominacion IN ('CLASE MAGISTRAL', 'ENTREVISTA PERSONAL')),
    puntajeTotal DECIMAL(6,3) CHECK (puntajeTotal >= 0),
    fechaEvaluacion TIMESTAMPTZ(0)
);

CREATE TABLE PruebaEvaluacionDetalle (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idSubRubro SMALLINT REFERENCES SubRubro (id),
    idItem SMALLINT REFERENCES Item (id),
    idPruebaEvaluacion INT NOT NULL REFERENCES EvaluacionPrueba (id),
    denominacion VARCHAR NOT NULL,
    puntaje DECIMAL(6,3) CHECK (puntaje >= 0),
    fechaRegistro TIMESTAMPTZ(0),
    CHECK (fechaRegistro IS NULL OR puntaje IS NOT NULL),
    CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL)
        OR (idItem IS NULL AND idSubRubro IS NOT NULL))
);

CREATE TABLE AjustePuntaje (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEPruebaDetalle INT REFERENCES PruebaEvaluacionDetalle (id),
    idEvalMerito INT REFERENCES EvaluacionMerito (id),
    puntajeAnterior DECIMAL(5,3) NOT NULL CHECK (puntajeAnterior >= 0),
    puntajeNuevo DECIMAL(5,3) NOT NULL CHECK (puntajeNuevo >= 0),
    justificacion VARCHAR NOT NULL CHECK (btrim(justificacion) <> ''),
    fechaHora TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK ((idEPruebaDetalle IS NOT NULL AND idEvalMerito IS NULL)
        OR (idEPruebaDetalle IS NULL AND idEvalMerito IS NOT NULL)),
    CHECK (puntajeNuevo <> puntajeAnterior)
);

-- GRUPO: DOCUMENTACION  
CREATE TABLE ValidacionDocumento (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPresentacionM INT NOT NULL UNIQUE REFERENCES PresentacionMerito (id),
    decision BOOLEAN,
    fechaHora TIMESTAMPTZ(0),
    CHECK ((decision IS NULL AND fechaHora IS NULL)
        OR (decision IS NOT NULL AND fechaHora IS NOT NULL))
);

CREATE TABLE ObservacionDocumental (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idValidacion INT NOT NULL UNIQUE REFERENCES ValidacionDocumento (id),
    justificacion VARCHAR NOT NULL,
    fechaLimite TIMESTAMPTZ(0),
    estado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE Subsanacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idVersionDocumento SMALLINT NOT NULL UNIQUE REFERENCES VersionDocumento (id),
    idObservacionDocumental INT NOT NULL UNIQUE REFERENCES ObservacionDocumental (id),
    descripcionRespuesta VARCHAR NOT NULL,
    fechaHoraPresentacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estadoRevision BOOLEAN NOT NULL DEFAULT FALSE
);
