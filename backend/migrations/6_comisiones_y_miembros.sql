-- Comisión evaluadora y sus miembros

CREATE TABLE ComisionEvaluadora (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    convocatoria_id UUID NOT NULL REFERENCES Convocatoria(id) ON DELETE CASCADE,
    departamento_id UUID NOT NULL REFERENCES DepartamentoAcademico(id) ON DELETE CASCADE,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activa' CHECK (estado IN ('Activa', 'Cerrada')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_comision_convocatoria ON ComisionEvaluadora (convocatoria_id);

CREATE TABLE MiembroComision (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comision_id UUID NOT NULL REFERENCES ComisionEvaluadora(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES Usuario(id) ON DELETE CASCADE,
    docente_id UUID REFERENCES Docente(id) ON DELETE SET NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_miembro_comision_usuario UNIQUE (comision_id, usuario_id)
);
CREATE INDEX ix_miembro_comision ON MiembroComision (comision_id);
