-- Tabla de calificaciones (CU13) y Convocatoria (CU14)

CREATE TABLE TablaCalificaciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version VARCHAR(80) NOT NULL UNIQUE,
    vigencia_desde DATE NOT NULL,
    vigencia_hasta DATE NOT NULL,
    puntaje_minimo NUMERIC(5,2) NOT NULL DEFAULT 55,
    estado VARCHAR(10) NOT NULL DEFAULT 'Borrador' CHECK (estado IN ('Borrador', 'Vigente')),
    CONSTRAINT ck_vigencia CHECK (vigencia_desde <= vigencia_hasta)
);

-- TablaCalificaciones 1 — Rubro 1..*  (once rubros por tabla)
CREATE TABLE Rubro (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tabla_id UUID NOT NULL REFERENCES TablaCalificaciones(id) ON DELETE CASCADE,
    numero SMALLINT NOT NULL CHECK (numero BETWEEN 1 AND 11),
    nombre VARCHAR(120) NOT NULL,
    puntaje_maximo NUMERIC(5,2) NOT NULL CHECK (puntaje_maximo > 0),
    instrucciones TEXT NOT NULL DEFAULT '',
    CONSTRAINT uq_rubro_numero UNIQUE (tabla_id, numero)
);

-- Item representa ítems y subítems: cada Item pertenece a UN Rubro o a UN Item padre (exactamente uno)
CREATE TABLE Item (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rubro_id UUID REFERENCES Rubro(id) ON DELETE CASCADE,
    padre_id UUID REFERENCES Item(id) ON DELETE CASCADE,
    codigo VARCHAR(20) NOT NULL,
    denominacion VARCHAR(200) NOT NULL,
    orden SMALLINT NOT NULL DEFAULT 0,
    puntaje_maximo NUMERIC(6,2),
    permite_registro BOOLEAN NOT NULL DEFAULT TRUE,
    modo_acumulacion VARCHAR(6) NOT NULL DEFAULT 'SUMA' CHECK (modo_acumulacion IN ('SUMA', 'MAXIMO')),
    documentacion_requerida TEXT NOT NULL DEFAULT '',
    datos_requeridos TEXT NOT NULL DEFAULT '',
    instrucciones TEXT NOT NULL DEFAULT '',
    CONSTRAINT ck_item_un_solo_padre CHECK ((rubro_id IS NULL) <> (padre_id IS NULL))
);

-- Sin ciclos en la jerarquía de Item
CREATE FUNCTION validar_item_sin_ciclos() RETURNS trigger AS $$
BEGIN
    IF NEW.padre_id IS NOT NULL AND EXISTS (
        WITH RECURSIVE ancestros AS (
            SELECT id, padre_id FROM Item WHERE id = NEW.padre_id
            UNION
            SELECT i.id, i.padre_id FROM Item i JOIN ancestros a ON i.id = a.padre_id
        )
        SELECT 1 FROM ancestros WHERE id = NEW.id
    ) THEN
        RAISE EXCEPTION 'La jerarquía de Item no admite ciclos';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tg_item_sin_ciclos
    BEFORE INSERT OR UPDATE OF padre_id ON Item
    FOR EACH ROW EXECUTE FUNCTION validar_item_sin_ciclos();

-- Item 1 — CriterioCalificacion 0..*
CREATE TABLE CriterioCalificacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES Item(id) ON DELETE CASCADE,
    descripcion VARCHAR(200) NOT NULL,
    puntaje_unidad NUMERIC(6,2) NOT NULL DEFAULT 0,
    unidad_medida VARCHAR(40) NOT NULL DEFAULT 'unidad',
    limite_aplicable NUMERIC(6,2),
    bonificacion_por_unidad NUMERIC(6,2),
    condicion_aplicacion TEXT,
    regla_exclusion TEXT,
    regla_bonificacion TEXT
);

-- Facultad 1 — Convocatoria 0..*;  Convocatoria 0..* — TablaCalificaciones 1
CREATE TABLE Convocatoria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(30) NOT NULL,
    facultad_id UUID NOT NULL REFERENCES Facultad(id),
    tipo_proceso VARCHAR(20) NOT NULL CHECK (tipo_proceso IN ('Ratificación', 'Promoción')),
    fecha_apertura DATE NOT NULL,
    fecha_cierre DATE NOT NULL,
    numero_resolucion_autorizacion VARCHAR(120) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Abierta' CHECK (estado IN ('Abierta', 'En evaluación', 'Cerrada')),
    tabla_id UUID NOT NULL REFERENCES TablaCalificaciones(id),
    CONSTRAINT ck_convocatoria_periodo CHECK (fecha_apertura <= fecha_cierre),
    CONSTRAINT uq_convocatoria_codigo UNIQUE (facultad_id, codigo)
);
