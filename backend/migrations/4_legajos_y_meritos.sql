-- CU01-CU02: Legajos y méritos del docente
-- Cada docente tiene un legajo por convocatoria; dentro, registra méritos con evidencias.

CREATE TABLE LegajoDocente (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    docente_id UUID NOT NULL REFERENCES Docente(id) ON DELETE CASCADE,
    convocatoria_id UUID NOT NULL REFERENCES Convocatoria(id) ON DELETE CASCADE,
    estado VARCHAR(20) NOT NULL DEFAULT 'Borrador' CHECK (estado IN ('Borrador', 'Presentado', 'En evaluación', 'Calificado', 'Observado')),
    presentado_en TIMESTAMPTZ,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_legajo_docente_convocatoria UNIQUE (docente_id, convocatoria_id)
);
CREATE INDEX ix_legajo_docente ON LegajoDocente (docente_id);
CREATE INDEX ix_legajo_convocatoria ON LegajoDocente (convocatoria_id);

-- Un mérito pertenece a un rubro (1..11) y opcionalmente a un ítem/subítem de la tabla de calificaciones.
CREATE TABLE RegistroMerito (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legajo_id UUID NOT NULL REFERENCES LegajoDocente(id) ON DELETE CASCADE,
    rubro SMALLINT NOT NULL CHECK (rubro BETWEEN 0 AND 10),
    item_id UUID REFERENCES Item(id) ON DELETE SET NULL,
    subitem VARCHAR(200) NOT NULL DEFAULT '',
    descripcion TEXT NOT NULL DEFAULT '',
    fecha DATE NOT NULL,
    institucion VARCHAR(200) NOT NULL DEFAULT '',
    cantidad VARCHAR(50) NOT NULL DEFAULT '1',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_merito_legajo ON RegistroMerito (legajo_id);
CREATE INDEX ix_merito_rubro ON RegistroMerito (rubro);

-- Versiones de documento/evidencia adjuntas a un mérito.
-- El contenido se guarda como data-URL base64 (PDF, PNG, JPG). En producción mover a S3/disco.
CREATE TABLE VersionDocumento (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merito_id UUID NOT NULL REFERENCES RegistroMerito(id) ON DELETE CASCADE,
    nombre_archivo VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL CHECK (content_type IN ('application/pdf', 'image/png', 'image/jpeg')),
    contenido_base64 TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    fecha_subida TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_version_merito ON VersionDocumento (merito_id, version);

-- Trigger para actualizar actualizado_en en LegajoDocente.
CREATE FUNCTION actualizar_legajo_timestamp() RETURNS trigger AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_legajo_timestamp
    BEFORE UPDATE ON LegajoDocente
    FOR EACH ROW EXECUTE FUNCTION actualizar_legajo_timestamp();
