-- Identidad: Facultad, Departamento, Docente, Usuario, Rol, Permiso, Sesion, RegistroActividad
-- Fuente: docs/Legajos_KBase/04-Análisis/Clases.md (modelo de clases del 16/10/2026)

CREATE TABLE Facultad (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(10) NOT NULL UNIQUE,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE DepartamentoAcademico (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(80) NOT NULL,
    facultad_id UUID NOT NULL REFERENCES Facultad(id),
    CONSTRAINT uq_departamento UNIQUE (facultad_id, nombre)
);

CREATE TABLE Docente (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombres_apellidos VARCHAR(120) NOT NULL,
    categoria VARCHAR(20) NOT NULL CHECK (categoria IN ('Auxiliar', 'Asociado', 'Principal')),
    modalidad VARCHAR(40) NOT NULL,
    regimen_dedicacion VARCHAR(40) NOT NULL,
    fecha_nombramiento DATE NOT NULL,
    departamento_id UUID NOT NULL REFERENCES DepartamentoAcademico(id)
);

CREATE TABLE Rol (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(40) NOT NULL UNIQUE
        CHECK (nombre IN ('Docente', 'Comisión de Evaluación', 'Administrador'))
);

CREATE TABLE Permiso (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(60) NOT NULL UNIQUE,
    descripcion VARCHAR(200) NOT NULL
);

CREATE TABLE RolPermiso (
    rol_id UUID NOT NULL REFERENCES Rol(id) ON DELETE CASCADE,
    permiso_id UUID NOT NULL REFERENCES Permiso(id) ON DELETE CASCADE,
    PRIMARY KEY (rol_id, permiso_id)
);

-- Docente 0..1 — Usuario 0..1 (un docente puede no tener cuenta)
CREATE TABLE Usuario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(120) NOT NULL,
    correo_institucional VARCHAR(120) NOT NULL,
    password_hash TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    docente_id UUID REFERENCES Docente(id),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_usuario_docente UNIQUE (docente_id)
);
CREATE UNIQUE INDEX uq_usuario_correo ON Usuario (LOWER(correo_institucional));

-- Usuario 0..* — Rol 1..*
CREATE TABLE UsuarioRol (
    usuario_id UUID NOT NULL REFERENCES Usuario(id) ON DELETE CASCADE,
    rol_id UUID NOT NULL REFERENCES Rol(id),
    PRIMARY KEY (usuario_id, rol_id)
);

-- Sesion: solo se guarda el HASH del token (nunca el token ni la contraseña)
CREATE TABLE Sesion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID NOT NULL REFERENCES Usuario(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    rol_activo VARCHAR(40) NOT NULL,
    recordar BOOLEAN NOT NULL DEFAULT FALSE,
    fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_expiracion TIMESTAMPTZ NOT NULL,
    fecha_cierre TIMESTAMPTZ
);
CREATE INDEX ix_sesion_usuario ON Sesion (usuario_id);

-- RegistroActividad (RF19): identifica usuario, operación, fecha y objeto afectado
CREATE TABLE RegistroActividad (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    usuario_id UUID NOT NULL REFERENCES Usuario(id),
    operacion VARCHAR(120) NOT NULL,
    objeto_afectado VARCHAR(200) NOT NULL,
    objeto_id UUID
);
CREATE INDEX ix_actividad_fecha ON RegistroActividad (fecha_hora DESC);

-- RNF12: la auditoría es de solo escritura (no se puede modificar ni borrar)
CREATE FUNCTION bloquear_modificacion_actividad() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'RegistroActividad es de solo escritura';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_actividad_inmutable
    BEFORE UPDATE OR DELETE ON RegistroActividad
    FOR EACH ROW EXECUTE FUNCTION bloquear_modificacion_actividad();
