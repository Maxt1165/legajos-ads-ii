-- Catálogo importado de UNPEX: 2_facultades.sql y 4_departamentosAcademicos.sql.
-- Carga de datos independiente, no migración. Códigos 001–014 internos, no oficiales.
-- Las relaciones se resuelven por nombre; no se reutilizan IDs de otra base.
BEGIN;
INSERT INTO app.facultad (codigofacultad, nombre) VALUES
('001', 'Facultad de Agronomía'),
('002', 'Facultad de Arquitectura y Urbanismo'),
('003', 'Facultad de Ciencias Administrativas'),
('004', 'Facultad de Ciencias Contables y Financieras'),
('005', 'Facultad de Ciencias'),
('006', 'Facultad de Ciencias de la Salud'),
('007', 'Facultad de Ciencias Sociales y Educación'),
('008', 'Facultad de Derecho y Ciencias Políticas'),
('009', 'Facultad de Economía'),
('010', 'Facultad de Ingeniería Civil'),
('011', 'Facultad de Ingeniería Industrial'),
('012', 'Facultad de Ingeniería de Minas'),
('013', 'Facultad de Ingeniería Pesquera'),
('014', 'Facultad de Zootecnia')
ON CONFLICT (nombre) DO NOTHING;
INSERT INTO app.departamentoacademico (nombre, idfacultad, abreviatura)
SELECT datos.nombre, f.id, datos.abreviatura FROM (VALUES
('Departamento Académico de Agronomía y Fitotécnia', 'Facultad de Agronomía', 'AGF'),
('Departamento Académico de Ingeniería Agrícola', 'Facultad de Agronomía', 'IAG'),
('Departamento Académico de Sanidad Vegetal', 'Facultad de Agronomía', 'SAV'),
('Departamento Académico de Suelos', 'Facultad de Agronomía', 'SUE'),
('Departamento Académico de Morfofisiología Vegetal', 'Facultad de Agronomía', 'MFV'),
('Departamento Académico de Arquitectura', 'Facultad de Arquitectura y Urbanismo', 'ARQ'),
('Departamento Académico de Urbanismo', 'Facultad de Arquitectura y Urbanismo', 'URB'),
('Departamento Académico de Administración General', 'Facultad de Ciencias Administrativas', 'ADG'),
('Departamento Académico de Administración Aplicada', 'Facultad de Ciencias Administrativas', 'ADA'),
('Departamento Académico de Contabilidad General', 'Facultad de Ciencias Contables y Financieras', 'COG'),
('Departamento Académico de Contabilidad Aplicada', 'Facultad de Ciencias Contables y Financieras', 'COA'),
('Departamento Académico de Finanzas, Tributación y Auditoría', 'Facultad de Ciencias Contables y Financieras', 'FTA'),
('Departamento Académico de Matemática', 'Facultad de Ciencias', 'MAT'),
('Departamento Académico de Física', 'Facultad de Ciencias', 'FIS'),
('Departamento Académico de Estadística', 'Facultad de Ciencias', 'EST'),
('Departamento Académico de Ciencias Biológicas', 'Facultad de Ciencias', 'CBI'),
('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'Facultad de Ciencias', 'IET'),
('Departamento Académico de Materno Infantil', 'Facultad de Ciencias de la Salud', 'MNI'),
('Departamento Académico de Morfofisiología Humana', 'Facultad de Ciencias de la Salud', 'MFH'),
('Departamento Académico de Clínico Quirúrgico', 'Facultad de Ciencias de la Salud', 'CLQ'),
('Departamento Académico de Salud Pública', 'Facultad de Ciencias de la Salud', 'SAP'),
('Departamento Académico de Enfermería Materno Perinatal', 'Facultad de Ciencias de la Salud', 'EMP'),
('Departamento Académico de Enfermería del Adulto', 'Facultad de Ciencias de la Salud', 'EAD'),
('Departamento Académico de Educación', 'Facultad de Ciencias Sociales y Educación', 'EDU'),
('Departamento Académico de Ciencias Sociales', 'Facultad de Ciencias Sociales y Educación', 'CSO'),
('Departamento Académico de Ciencias de la Comunicación', 'Facultad de Ciencias Sociales y Educación', 'CCO'),
('Departamento Académico de Derecho', 'Facultad de Derecho y Ciencias Políticas', 'DER'),
('Departamento Académico de Ciencias Políticas', 'Facultad de Derecho y Ciencias Políticas', 'CPO'),
('Departamento Académico de Economía', 'Facultad de Economía', 'ECO'),
('Departamento Académico de Ingeniería Civil', 'Facultad de Ingeniería Civil', 'ICI'),
('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'Facultad de Ingeniería Civil', 'ISA'),
('Departamento Académico de Ingeniería Industrial', 'Facultad de Ingeniería Industrial', 'IIN'),
('Departamento Académico de Ingeniería Informática', 'Facultad de Ingeniería Industrial', 'IIF'),
('Departamento Académico de Agroindustria e Industrias Alimentarias', 'Facultad de Ingeniería Industrial', 'AGI'),
('Departamento Académico de Investigación de Operaciones', 'Facultad de Ingeniería Industrial', 'IOP'),
('Departamento Académico de Ingeniería Mecatrónica', 'Facultad de Ingeniería Industrial', 'IME'),
('Departamento Académico de Ingeniería de Minas', 'Facultad de Ingeniería de Minas', 'IMI'),
('Departamento Académico de Ingeniería de Petróleo', 'Facultad de Ingeniería de Minas', 'IPE'),
('Departamento Académico de Ingeniería Geológica', 'Facultad de Ingeniería de Minas', 'IGE'),
('Departamento Académico de Ingeniería Química', 'Facultad de Ingeniería de Minas', 'IQM'),
('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'Facultad de Ingeniería de Minas', 'IAS'),
('Departamento Académico de Ingeniería Pesquera', 'Facultad de Ingeniería Pesquera', 'IPQ'),
('Departamento Académico de Producción Animal', 'Facultad de Zootecnia', 'PAN'),
('Departamento Académico de Salud Animal', 'Facultad de Zootecnia', 'SAN')) AS datos(nombre, facultad, abreviatura)
JOIN app.facultad f ON f.nombre = datos.facultad
ON CONFLICT (nombre) DO NOTHING;
UPDATE app.docente SET iddepartamento = (
 SELECT id FROM app.departamentoacademico WHERE nombre = 'Departamento Académico de Ingeniería Informática'
) WHERE iddepartamento IN (SELECT id FROM app.departamentoacademico WHERE nombre = 'Departamento de ejemplo')
AND correoinstitucional IN (
 SELECT 'docente.ejemplo.' || lpad(n::text, 2, '0') || '@example.invalid' FROM generate_series(1, 10) AS n
);
-- DELETE sin CASCADE: cualquier otra dependencia impide la operación y revierte la carga.
DELETE FROM app.departamentoacademico WHERE nombre = 'Departamento de ejemplo';
DELETE FROM app.facultad WHERE codigofacultad = 'DMO' AND nombre = 'Facultad de ejemplo';
DO $$ BEGIN
IF (SELECT count(*) FROM app.facultad WHERE nombre IN ('Facultad de Agronomía', 'Facultad de Arquitectura y Urbanismo', 'Facultad de Ciencias Administrativas', 'Facultad de Ciencias Contables y Financieras', 'Facultad de Ciencias', 'Facultad de Ciencias de la Salud', 'Facultad de Ciencias Sociales y Educación', 'Facultad de Derecho y Ciencias Políticas', 'Facultad de Economía', 'Facultad de Ingeniería Civil', 'Facultad de Ingeniería Industrial', 'Facultad de Ingeniería de Minas', 'Facultad de Ingeniería Pesquera', 'Facultad de Zootecnia')) <> 14 THEN RAISE EXCEPTION 'Catálogo incompleto de facultades'; END IF;
IF (SELECT count(*) FROM app.departamentoacademico d JOIN app.facultad f ON f.id = d.idfacultad JOIN (VALUES ('Departamento Académico de Agronomía y Fitotécnia', 'Facultad de Agronomía'), ('Departamento Académico de Ingeniería Agrícola', 'Facultad de Agronomía'), ('Departamento Académico de Sanidad Vegetal', 'Facultad de Agronomía'), ('Departamento Académico de Suelos', 'Facultad de Agronomía'), ('Departamento Académico de Morfofisiología Vegetal', 'Facultad de Agronomía'), ('Departamento Académico de Arquitectura', 'Facultad de Arquitectura y Urbanismo'), ('Departamento Académico de Urbanismo', 'Facultad de Arquitectura y Urbanismo'), ('Departamento Académico de Administración General', 'Facultad de Ciencias Administrativas'), ('Departamento Académico de Administración Aplicada', 'Facultad de Ciencias Administrativas'), ('Departamento Académico de Contabilidad General', 'Facultad de Ciencias Contables y Financieras'), ('Departamento Académico de Contabilidad Aplicada', 'Facultad de Ciencias Contables y Financieras'), ('Departamento Académico de Finanzas, Tributación y Auditoría', 'Facultad de Ciencias Contables y Financieras'), ('Departamento Académico de Matemática', 'Facultad de Ciencias'), ('Departamento Académico de Física', 'Facultad de Ciencias'), ('Departamento Académico de Estadística', 'Facultad de Ciencias'), ('Departamento Académico de Ciencias Biológicas', 'Facultad de Ciencias'), ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'Facultad de Ciencias'), ('Departamento Académico de Materno Infantil', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Morfofisiología Humana', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Clínico Quirúrgico', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Salud Pública', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Enfermería Materno Perinatal', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Enfermería del Adulto', 'Facultad de Ciencias de la Salud'), ('Departamento Académico de Educación', 'Facultad de Ciencias Sociales y Educación'), ('Departamento Académico de Ciencias Sociales', 'Facultad de Ciencias Sociales y Educación'), ('Departamento Académico de Ciencias de la Comunicación', 'Facultad de Ciencias Sociales y Educación'), ('Departamento Académico de Derecho', 'Facultad de Derecho y Ciencias Políticas'), ('Departamento Académico de Ciencias Políticas', 'Facultad de Derecho y Ciencias Políticas'), ('Departamento Académico de Economía', 'Facultad de Economía'), ('Departamento Académico de Ingeniería Civil', 'Facultad de Ingeniería Civil'), ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'Facultad de Ingeniería Civil'), ('Departamento Académico de Ingeniería Industrial', 'Facultad de Ingeniería Industrial'), ('Departamento Académico de Ingeniería Informática', 'Facultad de Ingeniería Industrial'), ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'Facultad de Ingeniería Industrial'), ('Departamento Académico de Investigación de Operaciones', 'Facultad de Ingeniería Industrial'), ('Departamento Académico de Ingeniería Mecatrónica', 'Facultad de Ingeniería Industrial'), ('Departamento Académico de Ingeniería de Minas', 'Facultad de Ingeniería de Minas'), ('Departamento Académico de Ingeniería de Petróleo', 'Facultad de Ingeniería de Minas'), ('Departamento Académico de Ingeniería Geológica', 'Facultad de Ingeniería de Minas'), ('Departamento Académico de Ingeniería Química', 'Facultad de Ingeniería de Minas'), ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'Facultad de Ingeniería de Minas'), ('Departamento Académico de Ingeniería Pesquera', 'Facultad de Ingeniería Pesquera'), ('Departamento Académico de Producción Animal', 'Facultad de Zootecnia'), ('Departamento Académico de Salud Animal', 'Facultad de Zootecnia')) AS esperado(departamento, facultad) ON d.nombre = esperado.departamento AND f.nombre = esperado.facultad) <> 44 THEN RAISE EXCEPTION 'Relaciones de departamentos incorrectas'; END IF;
END $$;
COMMIT;
-- Responsable: Esteban | Agente: OpenCode | Modelo: GLM-5.3-Flash Free | Fecha: 2026-11-17 09:47:35-05:00

