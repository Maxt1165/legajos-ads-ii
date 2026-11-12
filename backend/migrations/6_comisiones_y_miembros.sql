-- Comisión evaluadora y sus miembros

-- ComisionEvaluadora se crea en la migración 5 (antes que Evaluacion).

CREATE TABLE MiembroComision (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comision_id UUID NOT NULL REFERENCES ComisionEvaluadora(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES Usuario(id) ON DELETE CASCADE,
    docente_id UUID REFERENCES Docente(id) ON DELETE SET NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_miembro_comision_usuario UNIQUE (comision_id, usuario_id)
);
CREATE INDEX ix_miembro_comision ON MiembroComision (comision_id);
