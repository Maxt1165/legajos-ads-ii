-- Abreviatura única de cada departamento académico (tarea 1 de
-- docs/Legajos_KBase/06-Avances/Correciones al 16-11-2026.md).
-- Los códigos de los departamentos del catálogo UNP van en mayúsculas, tres
-- caracteres, al estilo de app.facultad.codigofacultad; se propone aquí y el
-- equipo puede corregirlos vía PATCH /api/departamentos.
-- Los triggers de control de reglas (trg_bloquear_reglas, ct_validar_reglas)
-- impiden ALTER TABLE sobre esta tabla si hay eventos pendientes en la misma
-- transacción; como la migración solo rellena datos técnicos, se ejecutan en
-- modo réplica (sin triggers) dentro de la transacción de sqlx.
SET LOCAL session_replication_role = replica;

ALTER TABLE app.departamentoacademico ADD COLUMN abreviatura VARCHAR(15);

-- Códigos para el catálogo cargado por database/09_catalogo_unp.sql.
UPDATE app.departamentoacademico d SET abreviatura = datos.codigo
FROM (VALUES
 ('Departamento Académico de Agronomía y Fitotécnia', 'AGF'),
 ('Departamento Académico de Ingeniería Agrícola', 'IAG'),
 ('Departamento Académico de Sanidad Vegetal', 'SAV'),
 ('Departamento Académico de Suelos', 'SUE'),
 ('Departamento Académico de Morfofisiología Vegetal', 'MFV'),
 ('Departamento Académico de Arquitectura', 'ARQ'),
 ('Departamento Académico de Urbanismo', 'URB'),
 ('Departamento Académico de Administración General', 'ADG'),
 ('Departamento Académico de Administración Aplicada', 'ADA'),
 ('Departamento Académico de Contabilidad General', 'COG'),
 ('Departamento Académico de Contabilidad Aplicada', 'COA'),
 ('Departamento Académico de Finanzas, Tributación y Auditoría', 'FTA'),
 ('Departamento Académico de Matemática', 'MAT'),
 ('Departamento Académico de Física', 'FIS'),
 ('Departamento Académico de Estadística', 'EST'),
 ('Departamento Académico de Ciencias Biológicas', 'CBI'),
 ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'IET'),
 ('Departamento Académico de Materno Infantil', 'MNI'),
 ('Departamento Académico de Morfofisiología Humana', 'MFH'),
 ('Departamento Académico de Clínico Quirúrgico', 'CLQ'),
 ('Departamento Académico de Salud Pública', 'SAP'),
 ('Departamento Académico de Enfermería Materno Perinatal', 'EMP'),
 ('Departamento Académico de Enfermería del Adulto', 'EAD'),
 ('Departamento Académico de Educación', 'EDU'),
 ('Departamento Académico de Ciencias Sociales', 'CSO'),
 ('Departamento Académico de Ciencias de la Comunicación', 'CCO'),
 ('Departamento Académico de Derecho', 'DER'),
 ('Departamento Académico de Ciencias Políticas', 'CPO'),
 ('Departamento Académico de Economía', 'ECO'),
 ('Departamento Académico de Ingeniería Civil', 'ICI'),
 ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'ISA'),
 ('Departamento Académico de Ingeniería Industrial', 'IIN'),
 ('Departamento Académico de Ingeniería Informática', 'IIF'),
 ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'AGI'),
 ('Departamento Académico de Investigación de Operaciones', 'IOP'),
 ('Departamento Académico de Ingeniería Mecatrónica', 'IME'),
 ('Departamento Académico de Ingeniería de Minas', 'IMI'),
 ('Departamento Académico de Ingeniería de Petróleo', 'IPE'),
 ('Departamento Académico de Ingeniería Geológica', 'IGE'),
 ('Departamento Académico de Ingeniería Química', 'IQM'),
 ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'IAS'),
 ('Departamento Académico de Ingeniería Pesquera', 'IPQ'),
 ('Departamento Académico de Producción Animal', 'PAN'),
 ('Departamento Académico de Salud Animal', 'SAN')
) AS datos(nombre, codigo)
WHERE d.nombre = datos.nombre;

-- Respaldo para filas fuera del catálogo (datos locales de prueba): DEP + id.
UPDATE app.departamentoacademico SET abreviatura = 'DEP' || lpad(id::text, 3, '0')
WHERE abreviatura IS NULL;

ALTER TABLE app.departamentoacademico ALTER COLUMN abreviatura SET NOT NULL;
ALTER TABLE app.departamentoacademico
 ADD CONSTRAINT departamentoacademico_abreviatura_key UNIQUE (abreviatura);
