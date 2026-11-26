-- 01: tablas y restricciones del modelo actual. Requiere 00_configuracion_inicial.sql.
-- La transacción la administra el migrador. Todos los objetos persistentes pertenecen a app.

CREATE TYPE app.Categoria AS ENUM ('AUXILIAR', 'ASOCIADO', 'PRINCIPAL');

-- GRUPO: SEGURIDAD Y ACCESOS (Usuario y sesion usuario se crean después de las clases que necesitan referenciar)
CREATE TABLE app.Rol (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL UNIQUE,
    descripcion VARCHAR(100),
    activo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE app.Permiso (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL UNIQUE,
    descripcion VARCHAR,
    activo BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE app.RolPermiso (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRol SMALLINT NOT NULL REFERENCES app.Rol (id),
    idPermiso SMALLINT NOT NULL REFERENCES app.Permiso (id),
    activo BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (idRol, idPermiso)
);

-- GRUPO: ASIGNACION.
CREATE TABLE app.Facultad (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

-- GRUPO: DOCENTE
CREATE TABLE app.DepartamentoAcademico (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idFacultad SMALLINT NOT NULL REFERENCES app.Facultad (id),
    nombre VARCHAR(80) NOT NULL UNIQUE,
    abreviatura VARCHAR(15)  NOT NULL UNIQUE
);

CREATE TABLE app.Docente (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idDepartamento SMALLINT NOT NULL REFERENCES app.DepartamentoAcademico (id),
    categoria app.Categoria NOT NULL,
    dni CHAR(8) NOT NULL UNIQUE,
    nombres VARCHAR(70) NOT NULL,
    apellidos VARCHAR(70) NOT NULL,
    correoInstitucional VARCHAR NOT NULL UNIQUE,
    modalidad VARCHAR(80) NOT NULL,
    regimen VARCHAR(80),
    fechaNombramiento DATE NOT NULL,
    fechaAuxiliar DATE,
    fechaAsociado DATE,
    fechaPrincipal DATE
);
-- GRUPO: SEGURIDAD Y ACCESOS  
CREATE TABLE app.Usuario (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRol SMALLINT NOT NULL REFERENCES app.Rol (id),
    idDocente INT REFERENCES app.Docente (id),
    nombreUsuario VARCHAR NOT NULL UNIQUE,
    contrasenaHash TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT FALSE,
    esAdministrador BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (idDocente, idRol)
);

CREATE TABLE app.SesionUsuario (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INT NOT NULL REFERENCES app.Usuario (id),
    iniciadaEn TIMESTAMPTZ(0) NOT NULL,
    cerradaEn TIMESTAMPTZ(0),
    detallesTecnicos JSONB,
    CHECK (cerradaEn IS NULL OR cerradaEn >= iniciadaEn),
    UNIQUE (id, idUsuario)
);

-- GRUPO: DOCENTE
CREATE TABLE app.Legajo (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idDocente INT NOT NULL UNIQUE REFERENCES app.Docente (id),
    fechaApertura DATE NOT NULL
);

-- GRUPO: DOCUMENTACION
CREATE TABLE app.tipoDocumento (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE
);

-- GRUPO: DOCENTE
CREATE TABLE app.RegistroMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idLegajo INT NOT NULL REFERENCES app.Legajo (id),
    descripcion VARCHAR NOT NULL,
    fechaMerito DATE NOT NULL,
    tipoDocumento SMALLINT REFERENCES app.tipoDocumento (id),
    datosEspecíficos JSON
);

-- GRUPO: DOCUMENTACION
CREATE TABLE app.VersionDocumento (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRegistroMerito INT NOT NULL REFERENCES app.RegistroMerito (id),
    numeroVersion SMALLINT NOT NULL CHECK (numeroVersion > 0),
    nombreArchivo VARCHAR NOT NULL,
    fechaHoraRegistro TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    rutaDocumento VARCHAR NOT NULL,
    CONSTRAINT uq_versiondocumento_id_merito UNIQUE (id, idRegistroMerito),
    UNIQUE (idRegistroMerito, numeroVersion)
);

-- GRUPO: SEGURIDAD Y ACCESOS
CREATE TABLE app.Auditoria (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INT NOT NULL,
    idSesionUsuario BIGINT NOT NULL,
    idVersionDoc INT REFERENCES app.VersionDocumento (id),
    accion VARCHAR NOT NULL,
    fechaHora TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    antes JSONB,
    despues JSONB,
    FOREIGN KEY (idSesionUsuario, idUsuario)
        REFERENCES app.SesionUsuario (id, idUsuario)
);

-- GRUPO: TABLA DE CALIFICACIONES
CREATE TABLE app.TablaCalificaciones (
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

-- GRUPO: ASIGNACION.
CREATE TABLE app.Convocatoria (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idFacultad SMALLINT NOT NULL REFERENCES app.Facultad (id),
    idTablaCalificacion SMALLINT NOT NULL CONSTRAINT fk_convocatoria_tabla_calificacion REFERENCES app.TablaCalificaciones (id),
    tipoProceso BOOLEAN NOT NULL,
    numResolucion VARCHAR,
    fechaApertura TIMESTAMPTZ(0) NOT NULL,
    fechaCierre TIMESTAMPTZ(0),
    estado CHAR(1) NOT NULL CHECK (estado IN ('0', '1', '2')),
    CHECK (fechaCierre IS NULL OR fechaCierre > fechaApertura),
    CHECK (estado <> '1' OR fechaCierre IS NOT NULL),
    CHECK (estado <> '0' OR fechaCierre IS NULL)
);

CREATE TABLE app.Postulacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idConvocatoria INT NOT NULL REFERENCES app.Convocatoria (id),
    idLegajo INT NOT NULL REFERENCES app.Legajo (id),
    fechaHora TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- NOT NULL está vacío en el modelo: se permite NULL.
    estado CHAR(1) CHECK (estado IN ('0', '1', '2')),
    categoriaSolicitada app.Categoria
        CHECK (categoriaSolicitada IS NULL OR categoriaSolicitada IN ('ASOCIADO', 'PRINCIPAL')),
    UNIQUE (idConvocatoria, idLegajo)
);

CREATE TABLE app.ComisionEvaluadora (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idConvocatoria INT NOT NULL REFERENCES app.Convocatoria (id),
    idDepartamento SMALLINT NOT NULL REFERENCES app.DepartamentoAcademico (id),
    fechaInstalacion DATE
);

CREATE TABLE app.AsignacionComision (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPostulacion INT NOT NULL REFERENCES app.Postulacion (id),
    idComision INT NOT NULL REFERENCES app.ComisionEvaluadora (id),
    fecha DATE NOT NULL,
    UNIQUE (idPostulacion, idComision)
);

CREATE TABLE app.MiembroComision (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idComision INT NOT NULL REFERENCES app.ComisionEvaluadora (id),
    idUsuario INT NOT NULL REFERENCES app.Usuario (id),
    cargo VARCHAR NOT NULL,
    fechaIncorporacion DATE NOT NULL,
    fechaTermino DATE,
    CHECK (fechaTermino IS NULL OR fechaTermino > fechaIncorporacion),
    UNIQUE (idComision, idUsuario, fechaIncorporacion)
);



CREATE TABLE app.Rubro (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idTablaCalificacion SMALLINT NOT NULL REFERENCES app.TablaCalificaciones (id),
    numero INTEGER NOT NULL CHECK (numero > 0),
    denominacion VARCHAR(100) NOT NULL,
    puntajeMaximo DECIMAL(5,3) NOT NULL CHECK (puntajeMaximo >= 0),
    modoAcumulacion BOOLEAN NOT NULL,
    instrucciones JSONB,
    UNIQUE (idTablaCalificacion, numero)
);

CREATE TABLE app.SubRubro (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idRubro SMALLINT NOT NULL REFERENCES app.Rubro (id),
    descripcion VARCHAR(250) NOT NULL,
    orden SMALLINT NOT NULL CHECK (orden > 0),
    puntajeMaximo DECIMAL(5,3) NOT NULL CHECK (puntajeMaximo >= 0),
    modoAcumulacion BOOLEAN NOT NULL,
    instrucciones JSONB,
    UNIQUE (idRubro, orden)
);

CREATE TABLE app.Item (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idSubRubro SMALLINT NOT NULL REFERENCES app.SubRubro (id),
    unidad CHAR(1) NOT NULL CHECK (unidad IN ('0', '1', '2')),
    descripcion VARCHAR NOT NULL,
    puntajePorUnidad DECIMAL(5,3) NOT NULL CHECK (puntajePorUnidad >= 0),
    limiteAplicable DECIMAL(5,3) CHECK (limiteAplicable >= 0),
    bonificacionPorUnidad DECIMAL(5,3) CHECK (bonificacionPorUnidad >= 0)
);

-- GRUPO: EVALUACION.
CREATE TABLE app.EvaluacionLegajo (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idComisionAsignada INT NOT NULL REFERENCES app.AsignacionComision (id),
    fechaInicio TIMESTAMPTZ(0) NOT NULL,
    fechaConclusion TIMESTAMPTZ(0),
    estado CHAR(1) NOT NULL CHECK (estado IN ('0', '1', '2')),
    puntajeTotal DECIMAL(6,3) CHECK (puntajeTotal >= 0),
    cumpleMinimo BOOLEAN,
    puntajePorRubro JSONB,
    recomendacion VARCHAR(3000),
    CHECK (fechaConclusion IS NULL OR fechaConclusion >= fechaInicio),
    CHECK (fechaConclusion IS NULL OR (
        puntajeTotal IS NOT NULL AND cumpleMinimo IS NOT NULL
        AND recomendacion IS NOT NULL
    ))
);

CREATE TABLE app.PresentacionMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPostulacion INT NOT NULL REFERENCES app.Postulacion (id),
    idRegistroMerito INT NOT NULL REFERENCES app.RegistroMerito (id),
    idVersionDoc INT NOT NULL REFERENCES app.VersionDocumento (id),
    idSubRubro SMALLINT REFERENCES app.SubRubro (id),
    idItem SMALLINT REFERENCES app.Item (id),
    cantidadDeclarada SMALLINT NOT NULL CHECK (cantidadDeclarada > 0),
    -- 0: aprobada; 1: observada; 2: rechazada.
    estado CHAR(1) NOT NULL DEFAULT '0' CHECK (estado IN ('0', '1', '2')),
    fechaPresentacion TIMESTAMPTZ(0) NOT NULL,
    CONSTRAINT fk_presentacion_version_merito FOREIGN KEY (idVersionDoc, idRegistroMerito)
        REFERENCES app.VersionDocumento (id, idRegistroMerito) DEFERRABLE INITIALLY DEFERRED,
    UNIQUE (idPostulacion, idRegistroMerito),
    CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL)
        OR (idItem IS NULL AND idSubRubro IS NOT NULL))
);

CREATE TABLE app.EvaluacionMerito (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES app.EvaluacionLegajo (id),
    idPresentacionM INT NOT NULL REFERENCES app.PresentacionMerito (id),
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

CREATE TABLE app.InformeEvaluacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES app.EvaluacionLegajo (id),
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


CREATE TABLE app.ReclamoEvaluacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idInformeEvaluacion INT NOT NULL UNIQUE REFERENCES app.InformeEvaluacion (id),
    argumento VARCHAR NOT NULL,
    evidencias JSONB,
    fechaReclamo TIMESTAMPTZ(0)
);


CREATE TABLE app.EvaluacionPrueba (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEvaluacionLegajo INT NOT NULL REFERENCES app.EvaluacionLegajo (id),
    denominacion VARCHAR NOT NULL
        CHECK (denominacion IN ('CLASE MAGISTRAL', 'ENTREVISTA PERSONAL')),
    puntajeTotal DECIMAL(6,3) CHECK (puntajeTotal >= 0),
    fechaEvaluacion TIMESTAMPTZ(0)
);

CREATE TABLE app.PruebaEvaluacionDetalle (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idSubRubro SMALLINT REFERENCES app.SubRubro (id),
    idItem SMALLINT REFERENCES app.Item (id),
    idPruebaEvaluacion INT NOT NULL REFERENCES app.EvaluacionPrueba (id),
    denominacion VARCHAR NOT NULL,
    puntaje DECIMAL(6,3) CHECK (puntaje >= 0),
    fechaRegistro TIMESTAMPTZ(0),
    CHECK (fechaRegistro IS NULL OR puntaje IS NOT NULL),
    CHECK ((idItem IS NOT NULL AND idSubRubro IS NULL)
        OR (idItem IS NULL AND idSubRubro IS NOT NULL))
);

CREATE TABLE app.AjustePuntaje (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEPruebaDetalle INT REFERENCES app.PruebaEvaluacionDetalle (id),
    idEvalMerito INT REFERENCES app.EvaluacionMerito (id),
    puntajeAnterior DECIMAL(5,3) NOT NULL CHECK (puntajeAnterior >= 0),
    puntajeNuevo DECIMAL(5,3) NOT NULL CHECK (puntajeNuevo >= 0),
    justificacion VARCHAR NOT NULL CHECK (btrim(justificacion) <> ''),
    fechaHora TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK ((idEPruebaDetalle IS NOT NULL AND idEvalMerito IS NULL)
        OR (idEPruebaDetalle IS NULL AND idEvalMerito IS NOT NULL)),
    CHECK (puntajeNuevo <> puntajeAnterior)
);

-- GRUPO: DOCUMENTACION  
CREATE TABLE app.ValidacionDocumento (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPresentacionM INT NOT NULL UNIQUE REFERENCES app.PresentacionMerito (id),
    decision BOOLEAN,
    fechaHora TIMESTAMPTZ(0),
    CHECK ((decision IS NULL AND fechaHora IS NULL)
        OR (decision IS NOT NULL AND fechaHora IS NOT NULL))
);

CREATE TABLE app.ObservacionDocumental (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idValidacion INT NOT NULL UNIQUE REFERENCES app.ValidacionDocumento (id),
    justificacion VARCHAR NOT NULL,
    fechaLimite TIMESTAMPTZ(0),
    estado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE app.Subsanacion (
    id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idVersionDocumento INT NOT NULL UNIQUE REFERENCES app.VersionDocumento (id),
    idObservacionDocumental INT NOT NULL UNIQUE REFERENCES app.ObservacionDocumental (id),
    descripcionRespuesta VARCHAR NOT NULL,
    fechaHoraPresentacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estadoRevision BOOLEAN NOT NULL DEFAULT FALSE
);

-- Infraestructura interna, fuera de las tablas del modelo. La actualización
-- real de esta fila serializa escritores, incluso con REPEATABLE READ (que
-- puede requerir reintentar la transacción ante SQLSTATE 40001).
CREATE TABLE app.ControlReglasImplementacion (
    id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
    marca BOOLEAN NOT NULL DEFAULT FALSE
);
REVOKE ALL ON app.ControlReglasImplementacion FROM PUBLIC;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-21 21:19:02-05:00
