-- CU05-CU09: Evaluación, puntajes, validaciones, observaciones e informes

-- Comisión evaluadora (debe existir antes que Evaluacion).
CREATE TABLE ComisionEvaluadora (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    convocatoria_id UUID NOT NULL REFERENCES Convocatoria(id) ON DELETE CASCADE,
    departamento_id UUID NOT NULL REFERENCES DepartamentoAcademico(id) ON DELETE CASCADE,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activa' CHECK (estado IN ('Activa', 'Cerrada')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_comision_convocatoria ON ComisionEvaluadora (convocatoria_id);

-- Evaluación de un legajo por una comisión.
CREATE TABLE Evaluacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legajo_id UUID NOT NULL REFERENCES LegajoDocente(id) ON DELETE CASCADE,
    comision_id UUID REFERENCES ComisionEvaluadora(id) ON DELETE SET NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Borrador' CHECK (estado IN ('Borrador', 'Completa', 'En acta')),
    total_puntaje NUMERIC(6,2),
    evaluado_en TIMESTAMPTZ,
    acta_url TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_evaluacion_legajo ON Evaluacion (legajo_id);

-- Puntaje por rubro dentro de una evaluación (11 rubros, sin redondeo).
CREATE TABLE PuntajeRubro (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluacion_id UUID NOT NULL REFERENCES Evaluacion(id) ON DELETE CASCADE,
    rubro SMALLINT NOT NULL CHECK (rubro BETWEEN 0 AND 10),
    puntaje NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (puntaje >= 0),
    observaciones TEXT NOT NULL DEFAULT '',
    CONSTRAINT uq_puntaje_rubro UNIQUE (evaluacion_id, rubro)
);
CREATE INDEX ix_puntaje_evaluacion ON PuntajeRubro (evaluacion_id);

-- Validación documental de un documento/versión por la comisión.
CREATE TABLE Validacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    documento_id UUID NOT NULL REFERENCES VersionDocumento(id) ON DELETE CASCADE,
    evaluacion_id UUID REFERENCES Evaluacion(id) ON DELETE SET NULL,
    veredicto VARCHAR(20) NOT NULL CHECK (veredicto IN ('aprobado', 'observado', 'rechazado')),
    justificacion TEXT NOT NULL DEFAULT '',
    version_id UUID,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_validacion_documento ON Validacion (documento_id);

-- Observaciones de la comisión al legajo (subsanación).
CREATE TABLE Observacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legajo_id UUID NOT NULL REFERENCES LegajoDocente(id) ON DELETE CASCADE,
    rubro SMALLINT NOT NULL CHECK (rubro BETWEEN 0 AND 10),
    detalle TEXT NOT NULL,
    fecha_limite DATE,
    corregido BOOLEAN NOT NULL DEFAULT FALSE,
    corregido_en TIMESTAMPTZ
);
CREATE INDEX ix_observacion_legajo ON Observacion (legajo_id);
