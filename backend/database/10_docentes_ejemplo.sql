-- Carga opcional de datos ficticios; NO es una migración.
-- Ejecutar en la BD del backend: psql -v ON_ERROR_STOP=1 -f database/10_docentes_ejemplo.sql
-- Los correos example.invalid no representan direcciones reales.
BEGIN;
DO $$
DECLARE
  departamento smallint;
BEGIN
  SELECT id INTO departamento FROM app.departamentoacademico WHERE nombre = 'Departamento Académico de Ingeniería Informática';
  IF departamento IS NULL THEN
    RAISE EXCEPTION 'Carga primero database/09_catalogo_unp.sql';
  END IF;
  INSERT INTO app.docente (
    iddepartamento, categoria, dni, nombres, apellidos, correoinstitucional,
    modalidad, regimen, fechanombramiento, fechaauxiliar
  )
  SELECT departamento, 'AUXILIAR'::app.categoria, (99000000 + n)::text,
    v.nombres, v.apellidos,
    'docente.ejemplo.' || lpad(n::text, 2, '0') || '@example.invalid',
    'Nombrado', 'Tiempo completo', DATE '2020-03-01', DATE '2020-03-01'
  FROM (VALUES (1, 'Lucía', 'Salazar Vega'),
(2, 'Mateo', 'Rivas Campos'),
(3, 'Valeria', 'Medina Torres'),
(4, 'Diego', 'Paredes Luna'),
(5, 'Camila', 'Navarro León'),
(6, 'Gabriel', 'Castro Silva'),
(7, 'Daniela', 'Mendoza Ríos'),
(8, 'Andrés', 'Vargas Soto'),
(9, 'Sofía', 'Cabrera Flores'),
(10, 'Sebastián', 'Herrera Díaz')) AS v(n, nombres, apellidos)
  ON CONFLICT (correoinstitucional) DO NOTHING;
  IF (SELECT count(*) FROM app.docente WHERE correoinstitucional IN (
    SELECT 'docente.ejemplo.' || lpad(n::text, 2, '0') || '@example.invalid'
    FROM generate_series(1, 10) AS n
  )) <> 10 THEN
    RAISE EXCEPTION 'El lote no contiene los diez docentes esperados';
  END IF;
END $$;
COMMIT;
