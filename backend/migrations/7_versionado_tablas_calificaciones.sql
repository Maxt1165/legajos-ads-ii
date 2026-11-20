-- Versionado de la Tabla de Calificaciones (tarea 2 de
-- docs/Legajos_KBase/06-Avances/Correciones al 16-11-2026.md).
-- Permite crear nuevas versiones de una tabla de calificaciones manteniendo
-- el historial: fechaCreacion/fechaActualizacion, numero de version y
-- tabla de origen. El UNIQUE pasa de (resolucion) y (fechaEnVigencia)
-- individuales a (resolucion, version) y (fechaEnVigencia, version) combinados.

ALTER TABLE app.TablaCalificaciones ADD COLUMN fechaCreacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE app.TablaCalificaciones ADD COLUMN fechaActualizacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE app.TablaCalificaciones ADD COLUMN version SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE app.TablaCalificaciones ADD COLUMN idTablaOrigen SMALLINT REFERENCES app.TablaCalificaciones (id);

-- Las tablas ya creadas quedan como version 1, sin origen.
UPDATE app.TablaCalificaciones SET version = 1 WHERE version IS NULL;
UPDATE app.TablaCalificaciones SET idTablaOrigen = NULL WHERE idTablaOrigen IS NULL;

-- Reemplazar los UNIQUE individuales por compuestos con version, para permitir
-- conservar la resolucion o fecha de vigencia al crear una nueva version.
ALTER TABLE app.TablaCalificaciones DROP CONSTRAINT tablacalificaciones_resolucion_key;
ALTER TABLE app.TablaCalificaciones DROP CONSTRAINT tablacalificaciones_fechaenvigencia_key;
ALTER TABLE app.TablaCalificaciones DROP CONSTRAINT tablacalificaciones_fechacese_key;
ALTER TABLE app.TablaCalificaciones ADD CONSTRAINT tablacalificaciones_resolucion_version_key UNIQUE (resolucion, version);
ALTER TABLE app.TablaCalificaciones ADD CONSTRAINT tablacalificaciones_fechaenvigencia_version_key UNIQUE (fechaenvigencia, version);
