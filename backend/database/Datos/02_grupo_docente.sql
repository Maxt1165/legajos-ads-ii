-- =============================================================================
-- Grupo: DOCENTE (Partes 1, 2 y 3)
-- Tablas incluidas:
--   - Dependencias previas mínimas de otros grupos (idempotentes):
--       * Facultad (pertenece al Grupo ASIGNACIÓN)
--       * tipoDocumento (pertenece al Grupo DOCUMENTACIÓN)
--   - Parte 1: DepartamentoAcademico (44), Docente (612)
--   - Parte 2/3: Legajo (612), RegistroMerito (meritos y grados para legajos completos de 80 docentes)
-- Nota: DNI 02867046 (Ivan Iman Agurto) conserva correo iimana@unp.edu.pe y legajo sin registros de merito.
-- Las fechas de nombramiento se generan para demostracion.
-- El grado mas alto del padron se registra en RegistroMerito para FCCF e Ingenieria Industrial, excepto Ivan Iman.
-- regimen es mecanismo de ingreso. Se usan 551 casos por concurso y 61 por ley especial.
-- Las fechas siguen los minimos entre categorias: 3 anos para ascender a Asociado y 5 para
-- ascender a Principal.  
--       La BD vigente utiliza la columna "datosespecíficos" en app.RegistroMerito.
-- =============================================================================

BEGIN;

-- [Dependencia previa — pertenece al Grupo ASIGNACIÓN]
INSERT INTO app.Facultad (nombre) VALUES
    ('Facultad de Agronomía'),
    ('Facultad de Arquitectura y Urbanismo'),
    ('Facultad de Ciencias Administrativas'),
    ('Facultad de Ciencias Contables y Financieras'),
    ('Facultad de Ciencias'),
    ('Facultad de Ciencias de la Salud'),
    ('Facultad de Ciencias Sociales y Educación'),
    ('Facultad de Derecho y Ciencias Políticas'),
    ('Facultad de Economía'),
    ('Facultad de Ingeniería Civil'),
    ('Facultad de Ingeniería Industrial'),
    ('Facultad de Ingeniería de Minas'),
    ('Facultad de Ingeniería Pesquera'),
    ('Facultad de Zootecnia')
ON CONFLICT (nombre) DO NOTHING;

-- [Dependencia previa — pertenece al Grupo DOCUMENTACIÓN]
INSERT INTO app.tipoDocumento (nombre) VALUES
    ('Certificado'),
    ('Título Profesional'),
    ('Grado Académico'),
    ('Resolución'),
    ('Constancia'),
    ('Artículo Científico'),
    ('Libro / Capítulo')
ON CONFLICT (nombre) DO NOTHING;

-- 1. Departamentos Académicos (44)
INSERT INTO app.DepartamentoAcademico (nombre, idFacultad, abreviatura)
SELECT datos.nombre, f.id, datos.abreviatura
FROM (VALUES
    ('Departamento Académico de Agronomía y Fitotécnia', 'Facultad de Agronomía', 'DAAFITO'),
    ('Departamento Académico de Ingeniería Agrícola', 'Facultad de Agronomía', 'DAIAGRI'),
    ('Departamento Académico de Sanidad Vegetal', 'Facultad de Agronomía', 'DASVEGE'),
    ('Departamento Académico de Suelos', 'Facultad de Agronomía', 'DASUELO'),
    ('Departamento Académico de Morfofisiología Vegetal', 'Facultad de Agronomía', 'DAMORFO'),
    ('Departamento Académico de Arquitectura', 'Facultad de Arquitectura y Urbanismo', 'DAARQUI'),
    ('Departamento Académico de Urbanismo', 'Facultad de Arquitectura y Urbanismo', 'DAURBAN'),
    ('Departamento Académico de Administración General', 'Facultad de Ciencias Administrativas', 'DAAGENE'),
    ('Departamento Académico de Administración Aplicada', 'Facultad de Ciencias Administrativas', 'DAAAPLI'),
    ('Departamento Académico de Contabilidad General', 'Facultad de Ciencias Contables y Financieras', 'DACGENE'),
    ('Departamento Académico de Contabilidad Aplicada', 'Facultad de Ciencias Contables y Financieras', 'DACAPLI'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'Facultad de Ciencias Contables y Financieras', 'DAFTAUD'),
    ('Departamento Académico de Matemática', 'Facultad de Ciencias', 'DAMATEM'),
    ('Departamento Académico de Física', 'Facultad de Ciencias', 'DAFISIC'),
    ('Departamento Académico de Estadística', 'Facultad de Ciencias', 'DAESTAD'),
    ('Departamento Académico de Ciencias Biológicas', 'Facultad de Ciencias', 'DACBIOL'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'Facultad de Ciencias', 'DAIELEC'),
    ('Departamento Académico de Materno Infantil', 'Facultad de Ciencias de la Salud', 'DAMATER'),
    ('Departamento Académico de Morfofisiología Humana', 'Facultad de Ciencias de la Salud', 'DAMHUMA'),
    ('Departamento Académico de Clínico Quirúrgico', 'Facultad de Ciencias de la Salud', 'DACQUIR'),
    ('Departamento Académico de Salud Pública', 'Facultad de Ciencias de la Salud', 'DASPUBL'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'Facultad de Ciencias de la Salud', 'DAEMATE'),
    ('Departamento Académico de Enfermería del Adulto', 'Facultad de Ciencias de la Salud', 'DAEADUL'),
    ('Departamento Académico de Educación', 'Facultad de Ciencias Sociales y Educación', 'DAEDUCA'),
    ('Departamento Académico de Ciencias Sociales', 'Facultad de Ciencias Sociales y Educación', 'DACSOCI'),
    ('Departamento Académico de Ciencias de la Comunicación', 'Facultad de Ciencias Sociales y Educación', 'DACCOMU'),
    ('Departamento Académico de Derecho', 'Facultad de Derecho y Ciencias Políticas', 'DADEREC'),
    ('Departamento Académico de Ciencias Políticas', 'Facultad de Derecho y Ciencias Políticas', 'DACPOLI'),
    ('Departamento Académico de Economía', 'Facultad de Economía', 'DAECONO'),
    ('Departamento Académico de Ingeniería Civil', 'Facultad de Ingeniería Civil', 'DAICIVI'),
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'Facultad de Ingeniería Civil', 'DAISAMB'),
    ('Departamento Académico de Ingeniería Industrial', 'Facultad de Ingeniería Industrial', 'DAIINDU'),
    ('Departamento Académico de Ingeniería Informática', 'Facultad de Ingeniería Industrial', 'DAIINFO'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'Facultad de Ingeniería Industrial', 'DAAIALI'),
    ('Departamento Académico de Investigación de Operaciones', 'Facultad de Ingeniería Industrial', 'DAIOPER'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'Facultad de Ingeniería Industrial', 'DAIMECA'),
    ('Departamento Académico de Ingeniería de Minas', 'Facultad de Ingeniería de Minas', 'DAIMINA'),
    ('Departamento Académico de Ingeniería de Petróleo', 'Facultad de Ingeniería de Minas', 'DAIPETR'),
    ('Departamento Académico de Ingeniería Geológica', 'Facultad de Ingeniería de Minas', 'DAIGEOL'),
    ('Departamento Académico de Ingeniería Química', 'Facultad de Ingeniería de Minas', 'DAIQUIM'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'Facultad de Ingeniería de Minas', 'DAIAMBI'),
    ('Departamento Académico de Ingeniería Pesquera', 'Facultad de Ingeniería Pesquera', 'DAIPESQ'),
    ('Departamento Académico de Producción Animal', 'Facultad de Zootecnia', 'DAPANIM'),
    ('Departamento Académico de Salud Animal', 'Facultad de Zootecnia', 'DASANIM')
) AS datos(nombre, facultad, abreviatura)
JOIN app.Facultad f ON f.nombre = datos.facultad
ON CONFLICT (nombre) DO NOTHING;

-- 2. Docentes (612 del padron definitivo 2025-1;  
CREATE TEMP TABLE docente_padron_2025 ON COMMIT DROP AS
SELECT * FROM (VALUES
    -- Facultad: Facultad de Agronomía | Departamento: Departamento Académico de Agronomía y Fitotécnia (7 docentes)
    ('Departamento Académico de Agronomía y Fitotécnia', 'PRINCIPAL', '02647486', 'GILMER AMADEO', 'CAMACHO LAZARO', 'gcamachol@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-02-05', DATE '2006-02-05', DATE '2010-02-05', DATE '2016-02-05', 'docente.demo086@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'PRINCIPAL', '07668251', 'CESAR AUGUSTO', 'DELGADILLO FUKUSAKI', 'cdelgadillof@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-07-10', DATE '2000-07-10', DATE '2005-07-10', DATE '2016-07-10', 'docente.demo091@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'ASOCIADO', '02678006', 'EDGAR ABRAHAM', 'MALDONADO DUQUE', 'emaldonadod@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-12-15', DATE '2010-12-15', DATE '2016-12-15', NULL, 'docente.demo096@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'PRINCIPAL', '02653970', 'CESAR AUGUSTO', 'MURGUIA REYES', 'cmurguiar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-05-20', DATE '1999-05-20', DATE '2002-05-20', DATE '2009-05-20', 'docente.demo101@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'AUXILIAR', '02887534', 'ARMANDO ZACARÍAS', 'QUISPE CÁCERES', 'aquispec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-25', DATE '2016-10-25', NULL, NULL, 'docente.demo106@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'AUXILIAR', '45975670', 'ULISES DARLIN', 'ROMAN MONTALBAN', 'uromanm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-03-03', DATE '2016-03-03', NULL, NULL, 'docente.demo111@unp.edu.pe'),
    ('Departamento Académico de Agronomía y Fitotécnia', 'PRINCIPAL', '02617917', 'CESAR RAUL', 'TUESTA ALBAN', 'ctuestaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-08-08', DATE '2003-08-08', DATE '2009-08-08', DATE '2017-08-08', 'docente.demo116@unp.edu.pe'),
    -- Facultad: Facultad de Agronomía | Departamento: Departamento Académico de Ingeniería Agrícola (8 docentes)
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '02645639', 'JUAN GABRIEL', 'ADANAQUE ZAPATA', 'jadanaquez@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2002-10-01', DATE '2002-10-01', DATE '2006-10-01', DATE '2015-10-01', 'docente.demo082@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '02608126', 'OSCAR ALEJANDRO', 'CARRERA CHUMACERO', 'ocarrerac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-03-06', DATE '2007-03-06', DATE '2012-03-06', DATE '2019-03-06', 'docente.demo087@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'ASOCIADO', '02626994', 'MIGUEL ANGEL', 'GALECIO JULCA', 'mgalecioj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-08-11', DATE '2006-08-11', DATE '2012-08-11', NULL, 'docente.demo092@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'ASOCIADO', '02810128', 'ANA MARIA DEL CARMEN', 'MONTERO SALAZAR', 'amonteros@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2011-01-16', DATE '2011-01-16', DATE '2014-01-16', NULL, 'docente.demo097@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '03635784', 'FERNANDO ANTONIO', 'NOE CISNEROS', 'fnoec@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-06-21', DATE '2000-06-21', DATE '2004-06-21', DATE '2012-06-21', 'docente.demo102@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '02885496', 'JOSE', 'REMIGIO ARGUELLO', 'jremigioa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-11-26', DATE '2005-11-26', DATE '2010-11-26', DATE '2016-11-26', 'docente.demo107@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '02687890', 'DAVID FELIPE', 'SAAVEDRA CHUMACERO', 'dsaavedrac@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '1999-04-04', DATE '1999-04-04', DATE '2005-04-04', DATE '2016-04-04', 'docente.demo112@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Agrícola', 'PRINCIPAL', '02788696', 'VICTOR RAUL', 'TULLUME CAPUÑAY', 'vtullumec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-09-09', DATE '2004-09-09', DATE '2007-09-09', DATE '2016-09-09', 'docente.demo117@unp.edu.pe'),
    -- Facultad: Facultad de Agronomía | Departamento: Departamento Académico de Sanidad Vegetal (8 docentes)
    ('Departamento Académico de Sanidad Vegetal', 'ASOCIADO', '01303756', 'RENE', 'AGUILAR ANCCOTA', 'raguilara@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-11-02', DATE '2007-11-02', DATE '2012-11-02', NULL, 'docente.demo083@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'ASOCIADO', '02613393', 'ROGER GONZALO', 'CHANDUVI GARCIA', 'rchanduvig@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2012-04-07', DATE '2012-04-07', DATE '2018-04-07', NULL, 'docente.demo088@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'PRINCIPAL', '02609334', 'JOSE VICENTE', 'GARCIA CASTILLO', 'jgarciac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-09-12', DATE '2002-09-12', DATE '2005-09-12', DATE '2011-09-12', 'docente.demo093@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'PRINCIPAL', '02604549', 'MARIO ANTONIO', 'MONTERO TORRES', 'mmonterot@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-02-17', DATE '2007-02-17', DATE '2011-02-17', DATE '2022-02-17', 'docente.demo098@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'ASOCIADO', '02689375', 'CANDELARIO', 'PACHERRE TIMANA', 'cpacherret@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-07-22', DATE '2007-07-22', DATE '2012-07-22', NULL, 'docente.demo103@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'PRINCIPAL', '02784925', 'VICTOR MANUEL', 'REQUENA SULLON', 'vrequenas@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-12-27', DATE '2006-12-27', DATE '2012-12-27', DATE '2019-12-27', 'docente.demo108@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'ASOCIADO', '03594305', 'CARLOS ENRIQUE', 'SAN MARTIN ZAPATA', 'csanm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-05-05', DATE '2007-05-05', DATE '2010-05-05', NULL, 'docente.demo113@unp.edu.pe'),
    ('Departamento Académico de Sanidad Vegetal', 'PRINCIPAL', '02628469', 'JULIO ARMANDO', 'VILLARREAL PALACIOS', 'jvillarrealp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-10-10', DATE '2005-10-10', DATE '2009-10-10', DATE '2019-10-10', 'docente.demo118@unp.edu.pe'),
    -- Facultad: Facultad de Agronomía | Departamento: Departamento Académico de Suelos (7 docentes)
    ('Departamento Académico de Suelos', 'PRINCIPAL', '03613824', 'HEBER ARNALDO', 'ALCOSER CALLE', 'halcoserc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2004-12-03', DATE '2004-12-03', DATE '2010-12-03', DATE '2021-12-03', 'docente.demo084@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'ASOCIADO', '02770570', 'ROBERTO FLORENTINO', 'CHIROQUE LUJÁN', 'rchiroquel@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-05-08', DATE '2013-05-08', DATE '2016-05-08', NULL, 'docente.demo089@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'PRINCIPAL', '02805686', 'CARLOS ALBERTO', 'GRANDA WONG', 'cgrandaw@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2003-10-13', DATE '2003-10-13', DATE '2007-10-13', DATE '2014-10-13', 'docente.demo094@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'AUXILIAR', '44588769', 'DAVIES ARTURO', 'MORALES PIZARRO', 'dmoralesp@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-03-18', DATE '2019-03-18', NULL, NULL, 'docente.demo099@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'PRINCIPAL', '02879944', 'RICARDO ANTONIO', 'PEÑA CASTILLO', 'rpenac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-08-23', DATE '2002-08-23', DATE '2008-08-23', DATE '2018-08-23', 'docente.demo104@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'ASOCIADO', '02638246', 'PEDRO MIGUEL', 'REYES MORE', 'preyesm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-01-01', DATE '2013-01-01', DATE '2016-01-01', NULL, 'docente.demo109@unp.edu.pe'),
    ('Departamento Académico de Suelos', 'PRINCIPAL', '02655395', 'DENNYS RAFIN', 'SILVA VALDIVIEZO', 'dsilvav@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-06-06', DATE '2001-06-06', DATE '2005-06-06', DATE '2011-06-06', 'docente.demo114@unp.edu.pe'),
    -- Facultad: Facultad de Agronomía | Departamento: Departamento Académico de Morfofisiología Vegetal (7 docentes)
    ('Departamento Académico de Morfofisiología Vegetal', 'PRINCIPAL', '02602753', 'MARIANO', 'CALERO MERINO', 'mcalerom@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-01-04', DATE '2005-01-04', DATE '2008-01-04', DATE '2013-01-04', 'docente.demo085@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'ASOCIADO', '02638932', 'ANGELINO', 'CORDOVA PEÑA', 'acordovap@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2014-06-09', DATE '2014-06-09', DATE '2018-06-09', NULL, 'docente.demo090@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'PRINCIPAL', '03352360', 'JAVIER', 'JAVIER ALVA', 'jjaviera@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-11-14', DATE '2004-11-14', DATE '2009-11-14', DATE '2017-11-14', 'docente.demo095@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'PRINCIPAL', '02628441', 'CESAR AUGUSTO', 'MORY SAAVEDRA', 'cmorys@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-04-19', DATE '1998-04-19', DATE '2004-04-19', DATE '2010-04-19', 'docente.demo100@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'PRINCIPAL', '03609453', 'CESAR AUGUSTO', 'PUICON AÑAZCO', 'cpuicona@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-09-24', DATE '2003-09-24', DATE '2006-09-24', DATE '2017-09-24', 'docente.demo105@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'PRINCIPAL', '03578339', 'EDGAR RAYMUNDO', 'RODRIGUEZ GALVEZ', 'erodriguezg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-02-02', DATE '2008-02-02', DATE '2012-02-02', DATE '2021-02-02', 'docente.demo110@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Vegetal', 'AUXILIAR', '40389404', 'VICTOR HUGO', 'TIMANA PAZ', 'vtimanap@unp.edu.pe', 'Tiempo Parcial', 'Ley especial', DATE '2020-07-07', DATE '2020-07-07', NULL, NULL, 'docente.demo115@unp.edu.pe'),
    -- Facultad: Facultad de Arquitectura y Urbanismo | Departamento: Departamento Académico de Arquitectura (11 docentes)
    ('Departamento Académico de Arquitectura', 'PRINCIPAL', '02885060', 'MIGUEL ARISTIDES', 'ADRIANZEN HUANCAS', 'madrianzenh@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-11-11', DATE '2006-11-11', DATE '2011-11-11', DATE '2022-11-11', 'docente.demo119@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '41192800', 'CLAUDIA ISABEL', 'BELUPU ESTRADA', 'cbelupue@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-01-13', DATE '2016-01-13', NULL, NULL, 'docente.demo121@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '02895610', 'LUIS FERNANDO', 'CHERO CORDOVA', 'lcheroc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-03-15', DATE '2018-03-15', NULL, NULL, 'docente.demo123@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '44547359', 'CÉSAR EMMANUEL', 'CUBAS RAMIREZ', 'ccubasr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-05-17', DATE '2020-05-17', NULL, NULL, 'docente.demo125@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'ASOCIADO', '45230489', 'ALBERTO ALEJANDRO', 'GONZALEZ CORTEZ', 'agonzalezc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-07-19', DATE '2011-07-19', DATE '2016-07-19', NULL, 'docente.demo127@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '42691852', 'DAVID RAMÓN', 'GUTIERREZ MORENO', 'dgutierrezm@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2019-09-21', DATE '2019-09-21', NULL, NULL, 'docente.demo129@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'PRINCIPAL', '02659325', 'MELVIN DEGNIS', 'MARCELO CASTILLO', 'mmarceloc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-11-23', DATE '2007-11-23', DATE '2012-11-23', DATE '2021-11-23', 'docente.demo131@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '70088432', 'STEVENSON LEE', 'REFORME TRELLES', 'sreformet@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2018-01-25', DATE '2018-01-25', NULL, NULL, 'docente.demo133@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '40300103', 'ANGEL NICOLAS', 'RUBIO ANCAJIMA', 'arubioa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-03-27', DATE '2020-03-27', NULL, NULL, 'docente.demo135@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'AUXILIAR', '40527895', 'JUANITA BEBERLY', 'TINEO MORÁN', 'jtineom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-05-02', DATE '2017-05-02', NULL, NULL, 'docente.demo137@unp.edu.pe'),
    ('Departamento Académico de Arquitectura', 'ASOCIADO', '19922389', 'RUBEN LUIS', 'VENTURA EGOAVIL', 'rventurae@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-07-04', DATE '2013-07-04', DATE '2018-07-04', NULL, 'docente.demo139@unp.edu.pe'),
    -- Facultad: Facultad de Arquitectura y Urbanismo | Departamento: Departamento Académico de Urbanismo (11 docentes)
    ('Departamento Académico de Urbanismo', 'AUXILIAR', '09930738', 'EVARISTO JOSE', 'ALBURQUEQUE LAPOUBLE', 'ealburquequel@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-12-12', DATE '2020-12-12', NULL, NULL, 'docente.demo120@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'ASOCIADO', '08665839', 'FABIO SAMUEL', 'CARBAJAL BENGOA', 'fcarbajalb@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-14', DATE '2006-02-14', DATE '2010-02-14', NULL, 'docente.demo122@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'PRINCIPAL', '03825394', 'AFRANIO DAVID', 'CHOQUEHUANCA PANTA', 'achoquehuancap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-04-16', DATE '2000-04-16', DATE '2006-04-16', DATE '2015-04-16', 'docente.demo124@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'ASOCIADO', '02615937', 'JUAN CARLOS', 'FONG CASTELLANO', 'jfongc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-06-18', DATE '2010-06-18', DATE '2014-06-18', NULL, 'docente.demo126@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'ASOCIADO', '02835695', 'WALTER ORLANDO', 'GUERRERO FRANCO', 'wguerrerof@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-08-20', DATE '2012-08-20', DATE '2018-08-20', NULL, 'docente.demo128@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'AUXILIAR', '44778678', 'ADEMIR', 'HOLGUIN REYES', 'aholguinr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-10-22', DATE '2020-10-22', NULL, NULL, 'docente.demo130@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'PRINCIPAL', '21528165', 'CECILIA ESPERANZA', 'QUINTANA GUTIERREZ', 'cquintanag@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-12-24', DATE '2008-12-24', DATE '2014-12-24', DATE '2024-12-24', 'docente.demo132@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'AUXILIAR', '16718076', 'CARLOS ENRIQUE', 'RODRIGUEZ MOGOLLÓN', 'crodriguezm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-02-26', DATE '2019-02-26', NULL, NULL, 'docente.demo134@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'ASOCIADO', '02603750', 'MANUEL GREGORIO', 'SANDOVAL JUAREZ', 'msandovalj@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2010-04-01', DATE '2010-04-01', DATE '2016-04-01', NULL, 'docente.demo136@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'ASOCIADO', '16590235', 'GILBERTO ANTONIO', 'VASSALLO COLCHAO', 'gvassalloc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-06-03', DATE '2012-06-03', DATE '2016-06-03', NULL, 'docente.demo138@unp.edu.pe'),
    ('Departamento Académico de Urbanismo', 'PRINCIPAL', '02654337', 'LEOPOLDO AUGUSTO', 'VILLACORTA ICOCHEA', 'lvillacortai@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-08-05', DATE '2005-08-05', DATE '2011-08-05', DATE '2022-08-05', 'docente.demo140@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Administrativas | Departamento: Departamento Académico de Administración General (12 docentes)
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02789137', 'WILMER', 'AHUMADA RIVERA', 'wahumadar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-07-19', DATE '2006-07-19', DATE '2011-07-19', DATE '2021-07-19', 'docente.demo559@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02782861', 'GASTON', 'ALVARADO NOBLECILLA', 'galvaradon@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-09-21', DATE '2008-09-21', DATE '2011-09-21', DATE '2016-09-21', 'docente.demo561@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02657705', 'ROMAN MARI', 'ATARAMA TALLEDO FRANCKLIN', 'rataramat@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-11-23', DATE '1999-11-23', DATE '2004-11-23', DATE '2011-11-23', 'docente.demo563@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '18886689', 'SEGUNDO VICTOR', 'CAYETANO SALINAS', 'scayetanos@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-01-25', DATE '2001-01-25', DATE '2004-01-25', DATE '2013-01-25', 'docente.demo565@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02687550', 'RAYNELDI', 'FARFAN SANCHEZ', 'rfarfans@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2003-03-27', DATE '2003-03-27', DATE '2008-03-27', DATE '2019-03-27', 'docente.demo567@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02640352', 'JOSE ALFREDO', 'HERRERA FARFAN', 'jherreraf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-05-02', DATE '2005-05-02', DATE '2008-05-02', DATE '2014-05-02', 'docente.demo569@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '02788036', 'CARLOS', 'LARREA VENEGAS', 'clarreav@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-07-04', DATE '2007-07-04', DATE '2012-07-04', DATE '2020-07-04', 'docente.demo571@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'ASOCIADO', '05644224', 'CARLOS ALFONSO', 'PALACIOS OTERO', 'cpalacioso@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-09-06', DATE '2007-09-06', DATE '2010-09-06', NULL, 'docente.demo573@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '17922712', 'JORGE NELSON', 'RODRIGUEZ RIVERA', 'jrodriguezr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-11-08', DATE '2000-11-08', DATE '2005-11-08', DATE '2010-11-08', 'docente.demo575@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'PRINCIPAL', '18854636', 'SEGUNDO VICENTE', 'SANCHEZ JUAREZ', 'ssanchezj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-01-10', DATE '2002-01-10', DATE '2005-01-10', DATE '2012-01-10', 'docente.demo577@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'AUXILIAR', '05642997', 'ALFREDO', 'VALDIVIEZO VALDIVIEZO', 'avaldiviezov@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-03-12', DATE '2019-03-12', NULL, NULL, 'docente.demo579@unp.edu.pe'),
    ('Departamento Académico de Administración General', 'AUXILIAR', '02615474', 'BETSY LINN', 'VEGAS SERRANO', 'bvegass@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-05-14', DATE '2016-05-14', NULL, NULL, 'docente.demo581@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Administrativas | Departamento: Departamento Académico de Administración Aplicada (13 docentes)
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02781646', 'YOJANI MARIA', 'ABAD SULLON', 'yabads@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-06-18', DATE '2005-06-18', DATE '2009-06-18', DATE '2018-06-18', 'docente.demo558@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02676718', 'GUILLERMINA ISABEL', 'ALBAÑIL ORDINOLA', 'galbanilo@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-08-20', DATE '2007-08-20', DATE '2013-08-20', DATE '2024-08-20', 'docente.demo560@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '17846797', 'ELIZABETH NOEMI', 'ALVAREZ IPARRAGUIRRE DE OJEDA', 'ealvarezi@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-10-22', DATE '1998-10-22', DATE '2002-10-22', DATE '2008-10-22', 'docente.demo562@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02658318', 'CESAR AUGUSTO', 'ATOCHE PACHERRES', 'catochep@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-12-24', DATE '2000-12-24', DATE '2006-12-24', DATE '2014-12-24', 'docente.demo564@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02787672', 'LUIS UBALDO', 'CUEVA JIMENEZ', 'lcuevaj@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2002-02-26', DATE '2002-02-26', DATE '2006-02-26', DATE '2016-02-26', 'docente.demo566@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02655720', 'EDDY WILLIAM', 'GIVES MUJICA', 'egivesm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-04-01', DATE '2004-04-01', DATE '2010-04-01', DATE '2015-04-01', 'docente.demo568@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'AUXILIAR', '02654918', 'REGINA', 'JIMENEZ CHINGA', 'rjimenezc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-06-03', DATE '2020-06-03', NULL, NULL, 'docente.demo570@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02885104', 'SIXTO DAVID', 'NORIEGA SAAVEDRA', 'snoriegas@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-08-05', DATE '2008-08-05', DATE '2014-08-05', DATE '2023-08-05', 'docente.demo572@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '20022562', 'PEDRO CIRO', 'PEÑA MARAVI', 'pedrociropenam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-10-07', DATE '1999-10-07', DATE '2003-10-07', DATE '2014-10-07', 'docente.demo574@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '18216157', 'MARIO ENRIQUE', 'RUESTA YARLEQUE', 'mruestay@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-12-09', DATE '2001-12-09', DATE '2007-12-09', DATE '2013-12-09', 'docente.demo576@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02616283', 'FERNANDO', 'SUAREZ CARRASCO', 'fsuarezc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-02-11', DATE '2003-02-11', DATE '2007-02-11', DATE '2015-02-11', 'docente.demo578@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02623153', 'JULIO CESAR', 'VASQUEZ SEMINARIO', 'jvasquezs@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-04-13', DATE '2005-04-13', DATE '2011-04-13', DATE '2021-04-13', 'docente.demo580@unp.edu.pe'),
    ('Departamento Académico de Administración Aplicada', 'PRINCIPAL', '02756560', 'ADOLFO', 'ZETA VITE', 'azetav@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-06-15', DATE '2007-06-15', DATE '2011-06-15', DATE '2016-06-15', 'docente.demo582@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Contables y Financieras | Departamento: Departamento Académico de Contabilidad General (8 docentes)
    ('Departamento Académico de Contabilidad General', 'PRINCIPAL', '02655931', 'OSCAR MANUEL', 'ARELLANO CASTILLO', 'oarellanoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-10-04', DATE '2000-10-04', DATE '2004-10-04', DATE '2010-10-04', 'docente.demo058@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'PRINCIPAL', '17914687', 'ENRIQUE RAMIRO', 'CACERES FLORIAN', 'ecaceresf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-01-07', DATE '2003-01-07', DATE '2006-01-07', DATE '2015-01-07', 'docente.demo061@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'ASOCIADO', '02766938', 'FREDY ARMANDO', 'ELIAS QUINDE', 'feliasq@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-04-10', DATE '2008-04-10', DATE '2014-04-10', NULL, 'docente.demo064@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'PRINCIPAL', '03588139', 'ELBERTH ENRIQUE', 'GARCIA PANTA', 'egarciap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-07-13', DATE '1998-07-13', DATE '2003-07-13', DATE '2011-07-13', 'docente.demo067@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'AUXILIAR', '03880221', 'JOSE CLAUDIO', 'HERRERA YAMUNAQUE', 'jherreray@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-10-16', DATE '2020-10-16', NULL, NULL, 'docente.demo070@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'PRINCIPAL', '02688277', 'CENON ARCADIO', 'NEIRA CAMIZAN', 'cneirac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-01-19', DATE '2004-01-19', DATE '2007-01-19', DATE '2014-01-19', 'docente.demo073@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'ASOCIADO', '02888255', 'YRMA', 'RODRIGUEZ SANDOVAL', 'yrodriguezs@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-04-22', DATE '2010-04-22', DATE '2016-04-22', NULL, 'docente.demo076@unp.edu.pe'),
    ('Departamento Académico de Contabilidad General', 'PRINCIPAL', '02666472', 'ROMAN', 'VILCHEZ INGA', 'rvilchezi@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1999-07-25', DATE '1999-07-25', DATE '2004-07-25', DATE '2010-07-25', 'docente.demo079@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Contables y Financieras | Departamento: Departamento Académico de Contabilidad Aplicada (9 docentes)
    ('Departamento Académico de Contabilidad Aplicada', 'PRINCIPAL', '02631510', 'MARIA GETRUDIS', 'ALBAN SUAREZ', 'malbans@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-08-02', DATE '1998-08-02', DATE '2004-08-02', DATE '2015-08-02', 'docente.demo056@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'AUXILIAR', '09432202', 'ROGER ORLANDO', 'BAZÁN CORREA', 'rbazanc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-11-05', DATE '2019-11-05', NULL, NULL, 'docente.demo059@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'ASOCIADO', '02812003', 'GERMAN DAVID', 'CARNERO LAZO', 'gcarnerol@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-08', DATE '2006-02-08', DATE '2010-02-08', NULL, 'docente.demo062@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'PRINCIPAL', '02647251', 'LUIS ALBERTO', 'GARCES AGUILERA', 'lgarcesa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-05-11', DATE '2007-05-11', DATE '2010-05-11', DATE '2016-05-11', 'docente.demo065@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'ASOCIADO', '02626388', 'JUAN WALBERTO', 'GOMEZ ABRAMONTE', 'jgomeza@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-08-14', DATE '2012-08-14', DATE '2018-08-14', NULL, 'docente.demo068@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'ASOCIADO', '03470746', 'VICTOR MANUEL', 'LANDA MACHERO', 'vlandam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-11-17', DATE '2005-11-17', DATE '2010-11-17', NULL, 'docente.demo071@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'ASOCIADO', '02689865', 'MANUEL ALBERTO', 'OJEDA MEZA', 'mojedam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-02-20', DATE '2008-02-20', DATE '2012-02-20', NULL, 'docente.demo074@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'AUXILIAR', '02618490', 'ALEJANDRO ARTURO', 'SAAVEDRA CHIROQUE', 'asaavedrac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-05-23', DATE '2017-05-23', NULL, NULL, 'docente.demo077@unp.edu.pe'),
    ('Departamento Académico de Contabilidad Aplicada', 'PRINCIPAL', '02683258', 'PERCY MIGUEL', 'ZAPATA PAULINI', 'pzapatap@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2000-08-26', DATE '2000-08-26', DATE '2006-08-26', DATE '2013-08-26', 'docente.demo080@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Contables y Financieras | Departamento: Departamento Académico de Finanzas, Tributación y Auditoría (9 docentes)
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'AUXILIAR', '02848390', 'MAURO', 'ANTON NUNURA', 'mantonn@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-09-03', DATE '2017-09-03', NULL, NULL, 'docente.demo057@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'PRINCIPAL', '02685418', 'CARLOS ARTURO', 'BELUPU AGURTO', 'cbelupua@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-12-06', DATE '2002-12-06', DATE '2008-12-06', DATE '2016-12-06', 'docente.demo060@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'PRINCIPAL', '02784330', 'JOSE MARIA', 'CHAVEZ ULLAURI', 'jchavezu@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-03-09', DATE '2005-03-09', DATE '2010-03-09', DATE '2021-03-09', 'docente.demo063@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'PRINCIPAL', '03565119', 'BENJAMIN AUGUSTO', 'GARCIA PANTA', 'bgarciap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-06-12', DATE '2008-06-12', DATE '2012-06-12', DATE '2019-06-12', 'docente.demo066@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'ASOCIADO', '02825475', 'LUIS GERARDO', 'GOMEZ JACINTO', 'lgomezj@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-09-15', DATE '2013-09-15', DATE '2016-09-15', NULL, 'docente.demo069@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'ASOCIADO', '02814246', 'ANA CRISTINA', 'MENA RIVAS', 'amenar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-12-18', DATE '2006-12-18', DATE '2012-12-18', NULL, 'docente.demo072@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'ASOCIADO', '17531720', 'LEOPOLDO', 'OTINIANO VASQUEZ', 'lotinianov@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-03-21', DATE '2009-03-21', DATE '2014-03-21', NULL, 'docente.demo075@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'PRINCIPAL', '02647906', 'VICTOR MANUEL', 'ULLOQUE CARRILLO', 'vulloquec@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-06-24', DATE '1998-06-24', DATE '2002-06-24', DATE '2007-06-24', 'docente.demo078@unp.edu.pe'),
    ('Departamento Académico de Finanzas, Tributación y Auditoría', 'AUXILIAR', '08149936', 'SIMON', 'ZAPATA PERICHE', 'szapatap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-09-27', DATE '2016-09-27', NULL, NULL, 'docente.demo081@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias | Departamento: Departamento Académico de Matemática (23 docentes)
    ('Departamento Académico de Matemática', 'PRINCIPAL', '17930402', 'LEMIN', 'ABANTO CERNA', 'labantoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-09-06', DATE '2006-09-06', DATE '2009-09-06', DATE '2014-09-06', 'docente.demo141@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '02777472', 'DOUGLAS FIDEL', 'ALVARADO PAIVA', 'dalvaradop@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-02-11', DATE '2000-02-11', DATE '2004-02-11', DATE '2014-02-11', 'docente.demo146@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '18077678', 'EDUARDO OMAR', 'AVILA REGALADO', 'eavilar@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2005-07-16', DATE '2005-07-16', DATE '2010-07-16', NULL, 'docente.demo151@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '17876062', 'CARLOS EDUARDO', 'CABRERA PRIETO', 'ccabrerap@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-12-21', DATE '1999-12-21', DATE '2005-12-21', DATE '2011-12-21', 'docente.demo156@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '18862945', 'SONIA ALICIA', 'CASOS FERNANDEZ', 'scasosf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-05-26', DATE '2004-05-26', DATE '2007-05-26', DATE '2018-05-26', 'docente.demo161@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'AUXILIAR', '44927550', 'SARA LUZ', 'CHUNGA PALOMINO', 'schungap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-04', DATE '2016-10-04', NULL, NULL, 'docente.demo166@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '16476079', 'MIGUEL ANGEL', 'CORTEZ OYOLA', 'mcortezo@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-03-09', DATE '2003-03-09', DATE '2008-03-09', DATE '2015-03-09', 'docente.demo171@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '02628558', 'JUAN', 'ESPINOZA AREVALO', 'jespinozaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-08-14', DATE '2008-08-14', DATE '2014-08-14', DATE '2019-08-14', 'docente.demo176@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '02737725', 'MANUEL HERNAN', 'GARCIA SABA', 'mgarcias@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2002-01-19', DATE '2002-01-19', DATE '2005-01-19', DATE '2015-01-19', 'docente.demo181@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '17816503', 'FLABIO ALFONSO', 'GUTIERREZ SEGURA', 'fgutierrezs@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2007-06-24', DATE '2007-06-24', DATE '2011-06-24', DATE '2019-06-24', 'docente.demo186@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '02817805', 'ROBERT', 'IPANAQUE CHERO', 'ripanaquec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-11-02', DATE '2005-11-02', DATE '2010-11-02', NULL, 'docente.demo191@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'AUXILIAR', '45441288', 'DARWIN MACCOLL PRIMERO', 'LLACSAGUACHE CALLE', 'dllacsaguachec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-04-07', DATE '2016-04-07', NULL, NULL, 'docente.demo196@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '18015770', 'RONALD WILMER', 'MARCIAL RAMOS', 'rmarcialr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-09-12', DATE '2000-09-12', DATE '2003-09-12', DATE '2012-09-12', 'docente.demo201@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '18130328', 'RONALD EDUARDO', 'MINCHOLA ALZA', 'rmincholaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-02-17', DATE '2010-02-17', DATE '2014-02-17', NULL, 'docente.demo206@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '02791465', 'GERARDO', 'NAMUCHE MORALES', 'gnamuchem@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-07-22', DATE '2005-07-22', DATE '2010-07-22', NULL, 'docente.demo211@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'PRINCIPAL', '02722047', 'JUAN', 'PANTA COBEÑAS', 'jpantac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-12-27', DATE '2004-12-27', DATE '2010-12-27', DATE '2020-12-27', 'docente.demo216@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'AUXILIAR', '80588295', 'MARÍA CRISTINA', 'RAMIREZ CARRASCO', 'mramirezc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-05-05', DATE '2016-05-05', NULL, NULL, 'docente.demo221@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '17896043', 'HUMBERTO', 'RIVERA CALLE', 'hriverac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-10-10', DATE '2010-10-10', DATE '2014-10-10', NULL, 'docente.demo226@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '02830252', 'ARNULFO', 'SANDOVAL CORNEJO', 'asandovalc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-03-15', DATE '2005-03-15', DATE '2010-03-15', NULL, 'docente.demo231@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'AUXILIAR', '02789595', 'MARTIN EDUARDO', 'SOTO SALDARRIAGA', 'msotos@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-08-20', DATE '2016-08-20', NULL, NULL, 'docente.demo236@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '18085374', 'ARMANDO FORTUNATO', 'UGAZ CHERRE', 'augazc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-01-25', DATE '2005-01-25', DATE '2008-01-25', NULL, 'docente.demo241@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'ASOCIADO', '02610478', 'RICARDO', 'VEGAS ANCAJIMA', 'rvegasa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-06-03', DATE '2010-06-03', DATE '2014-06-03', NULL, 'docente.demo246@unp.edu.pe'),
    ('Departamento Académico de Matemática', 'AUXILIAR', '03383213', 'DARWIN', 'VILCHERREZ VILELA', 'dvilcherrezv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-11-08', DATE '2016-11-08', NULL, NULL, 'docente.demo251@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias | Departamento: Departamento Académico de Física (22 docentes)
    ('Departamento Académico de Física', 'PRINCIPAL', '19020738', 'LUIS', 'AGUILAR IBAÑEZ', 'laguilari@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-10-07', DATE '2007-10-07', DATE '2011-10-07', DATE '2017-10-07', 'docente.demo142@unp.edu.pe'),
    ('Departamento Académico de Física', 'ASOCIADO', '17957279', 'MARIA ANGELITA', 'AREDO ALVARADO', 'maredoa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-03-12', DATE '2011-03-12', DATE '2016-03-12', NULL, 'docente.demo147@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '18138017', 'FRANKLIN', 'BARRA ZAPATA', 'fbarraz@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2006-08-17', DATE '2006-08-17', DATE '2012-08-17', DATE '2021-08-17', 'docente.demo152@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '03095938', 'BENERANDA', 'CARRASCO CHUMACERO', 'bcarrascoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-01-22', DATE '2000-01-22', DATE '2003-01-22', DATE '2010-01-22', 'docente.demo157@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '02686229', 'ANDRES AUGUSTIN', 'CASTILLO MOSCOL', 'acastillom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-06-27', DATE '2017-06-27', NULL, NULL, 'docente.demo162@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '45090179', 'MARIELA LIZETY', 'CÓRDOVA ESPINOZA', 'mcordovae@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-11-05', DATE '2017-11-05', NULL, NULL, 'docente.demo167@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '03369513', 'GLORIA SOLVEY', 'CRESPO GUERRERO', 'gcrespog@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2017-04-10', DATE '2017-04-10', NULL, NULL, 'docente.demo172@unp.edu.pe'),
    ('Departamento Académico de Física', 'ASOCIADO', '03369628', 'RUDY GUISEPPE', 'ESPINOZA NIMA', 'respinozan@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-09-15', DATE '2011-09-15', DATE '2014-09-15', NULL, 'docente.demo177@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '03497188', 'JOSE ANTONIO', 'GOMEZ NAVARRO', 'jgomezn@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-02-20', DATE '2003-02-20', DATE '2007-02-20', DATE '2018-02-20', 'docente.demo182@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '02870013', 'CESAR LEONARDO', 'HARO DIAZ', 'charod@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-07-25', DATE '2008-07-25', DATE '2013-07-25', DATE '2022-07-25', 'docente.demo187@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '02638933', 'LUIS', 'IPANAQUE TORRES', 'lipanaquet@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-12-03', DATE '2002-12-03', DATE '2008-12-03', DATE '2015-12-03', 'docente.demo192@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '17970197', 'JULIO ENRIQUE', 'LOPEZ CASTILLO', 'jlopezc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-05-08', DATE '2007-05-08', DATE '2010-05-08', DATE '2015-05-08', 'docente.demo197@unp.edu.pe'),
    ('Departamento Académico de Física', 'ASOCIADO', '18016061', 'JUAN AGAPITO', 'MARTINEZ MENDOZA', 'jmartinezm@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2006-10-13', DATE '2006-10-13', DATE '2010-10-13', NULL, 'docente.demo202@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '17806892', 'JAVIER', 'MINCHOLA SANCHEZ', 'jmincholas@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-03-18', DATE '2006-03-18', DATE '2011-03-18', DATE '2019-03-18', 'docente.demo207@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '42749271', 'FABIA ENRIQUE', 'NIMA RAMIREZ', 'fnimar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-08-23', DATE '2017-08-23', NULL, NULL, 'docente.demo212@unp.edu.pe'),
    ('Departamento Académico de Física', 'ASOCIADO', '17829726', 'RICARDO WILLIAM', 'PRIETO ALVAREZ', 'rprietoa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-01-01', DATE '2011-01-01', DATE '2014-01-01', NULL, 'docente.demo217@unp.edu.pe'),
    ('Departamento Académico de Física', 'ASOCIADO', '05644686', 'MARIO AUGUSTO', 'RAMOS ECHEVARRIA', 'mramose@unp.edu.pe', 'No consignada en el padrón', 'Concurso público de méritos', DATE '2006-06-06', DATE '2006-06-06', DATE '2010-06-06', NULL, 'docente.demo222@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '43814807', 'HENRY', 'ROBLES CUEVA', 'hroblesc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-11-11', DATE '2017-11-11', NULL, NULL, 'docente.demo227@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '41867410', 'ALFREDO JULIAN', 'SANDOVAL NORABUENA', 'asandovaln@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-04-16', DATE '2017-04-16', NULL, NULL, 'docente.demo232@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '02652087', 'LUZ AURORA', 'TAVARA DE MONTES', 'ltavaram@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-09-21', DATE '2003-09-21', DATE '2006-09-21', DATE '2016-09-21', 'docente.demo237@unp.edu.pe'),
    ('Departamento Académico de Física', 'AUXILIAR', '02715305', 'RUBEN TEODORO', 'URBINA GUZMAN', 'rurbinag@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2017-02-26', DATE '2017-02-26', NULL, NULL, 'docente.demo242@unp.edu.pe'),
    ('Departamento Académico de Física', 'PRINCIPAL', '02788186', 'JUAN FRANCISCO', 'VELASQUEZ MELGAR', 'jvelasquezm@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2002-07-04', DATE '2002-07-04', DATE '2007-07-04', DATE '2013-07-04', 'docente.demo247@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias | Departamento: Departamento Académico de Estadística (22 docentes)
    ('Departamento Académico de Estadística', 'PRINCIPAL', '03360729', 'JOSE CARLOS', 'ALBAN PALACIOS', 'jalbanp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-11-08', DATE '2008-11-08', DATE '2013-11-08', DATE '2020-11-08', 'docente.demo143@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '02834637', 'CARLOS ENRIQUE', 'ARELLANO RAMIREZ', 'carellanor@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2002-04-13', DATE '2002-04-13', DATE '2008-04-13', DATE '2013-04-13', 'docente.demo148@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '17891428', 'ROBERT', 'BARRIONUEVO GARCIA', 'rbarrionuevog@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-09-18', DATE '2007-09-18', DATE '2010-09-18', DATE '2020-09-18', 'docente.demo153@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '42952186', 'ANGEL', 'CARRASCO PORRAS', 'acarrascop@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2012-02-23', DATE '2012-02-23', DATE '2016-02-23', NULL, 'docente.demo158@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '17890546', 'JESUS MANUEL', 'CHARCAPE RAVELO', 'jcharcaper@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-07-01', DATE '2006-07-01', DATE '2011-07-01', DATE '2017-07-01', 'docente.demo163@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '17870965', 'SANTIAGO', 'CORONEL CHAVEZ', 'scoronelc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2000-12-06', DATE '2000-12-06', DATE '2006-12-06', DATE '2017-12-06', 'docente.demo168@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'AUXILIAR', '40959627', 'OSCAR HENRY', 'DEL ROSARIO CASTILLO', 'odelrosarioc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-05-11', DATE '2018-05-11', NULL, NULL, 'docente.demo173@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '02816433', 'CESAR HUMBERTO', 'ESTRADA CRISANTO', 'cestradac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-10-16', DATE '2012-10-16', DATE '2016-10-16', NULL, 'docente.demo178@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '02628720', 'CARLOS TERCERO', 'GONZALES CRIOLLO', 'cgonzalesc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-03-21', DATE '2004-03-21', DATE '2009-03-21', DATE '2014-03-21', 'docente.demo183@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '02819530', 'MARIA ISABEL', 'HIDALGO TINEDO', 'mhidalgot@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-08-26', DATE '1998-08-26', DATE '2004-08-26', DATE '2014-08-26', 'docente.demo188@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '03698914', 'JUAN MANUEL', 'JACINTO SANDOVAL', 'jjacintos@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-01-04', DATE '2003-01-04', DATE '2006-01-04', DATE '2014-01-04', 'docente.demo193@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '17916920', 'ULISES PERCY', 'LOZANO COSTA', 'ulozanoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-06-09', DATE '2008-06-09', DATE '2012-06-09', DATE '2018-06-09', 'docente.demo198@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '17806807', 'JOSE ELIAS', 'MAURICIO SANTA CRUZ', 'jmauricios@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2007-11-14', DATE '2007-11-14', DATE '2012-11-14', NULL, 'docente.demo203@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '02891782', 'MARIA DEL ROSARIO', 'MONTES TORRES', 'mmontest@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2012-04-19', DATE '2012-04-19', DATE '2018-04-19', NULL, 'docente.demo208@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '18857790', 'EDWIN ARNALDO', 'OCAS INFANTE', 'eocasi@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-09-24', DATE '2007-09-24', DATE '2010-09-24', NULL, 'docente.demo213@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '02658921', 'JOSE VALENTIN', 'PURIZACA MARTINEZ', 'jpurizacam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-02-02', DATE '2006-02-02', DATE '2010-02-02', DATE '2015-02-02', 'docente.demo218@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'AUXILIAR', '02840864', 'CARLOS ALBERTO', 'RAYMUNDO GARCIA', 'craymundog@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-07-07', DATE '2018-07-07', NULL, NULL, 'docente.demo223@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '02638899', 'JUSTO RICARDO', 'ROSILLO VALLADARES', 'jrosillov@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-12-12', DATE '2005-12-12', DATE '2011-12-12', DATE '2019-12-12', 'docente.demo228@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'ASOCIADO', '09634152', 'AYAX MANUEL', 'SIFUENTES MONTES', 'asifuentesm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-05-17', DATE '2007-05-17', DATE '2010-05-17', NULL, 'docente.demo233@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'AUXILIAR', '41903857', 'JULIA MERCEDES', 'TICONA MICHILOT', 'jticonam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-10-22', DATE '2018-10-22', NULL, NULL, 'docente.demo238@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '18114592', 'JOSE NOE', 'VALDIVIA RODAS', 'jvaldiviar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-03-27', DATE '1998-03-27', DATE '2003-03-27', DATE '2012-03-27', 'docente.demo243@unp.edu.pe'),
    ('Departamento Académico de Estadística', 'PRINCIPAL', '18869793', 'RICARDO', 'VELEZMORO LEON', 'rvelezmorol@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-08-05', DATE '2003-08-05', DATE '2009-08-05', DATE '2016-08-05', 'docente.demo248@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias | Departamento: Departamento Académico de Ciencias Biológicas (22 docentes)
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02788723', 'ANTENOR SEGUNDO', 'ALIAGA ZEGARRA', 'aaliagaz@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-12-09', DATE '1998-12-09', DATE '2004-12-09', DATE '2012-12-09', 'docente.demo144@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '03823395', 'FRANCISCO', 'AREVALO OLIVARES', 'farevaloo@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-05-14', DATE '2003-05-14', DATE '2006-05-14', DATE '2012-05-14', 'docente.demo149@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '03317528', 'JORGE LUIS', 'BERMEJO BENITES', 'jbermejob@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-10-19', DATE '2019-10-19', NULL, NULL, 'docente.demo154@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '08872681', 'AMERICO', 'CARRASCO TINEO', 'acarrascot@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-03-24', DATE '2002-03-24', DATE '2007-03-24', DATE '2016-03-24', 'docente.demo159@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02615648', 'DORIS ESTELA', 'CHINGA NOLASCO', 'dchingan@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-08-02', DATE '2007-08-02', DATE '2013-08-02', DATE '2020-08-02', 'docente.demo164@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '19199852', 'RAMON COSME', 'CORREA BECERRA', 'rcorreab@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-01-07', DATE '2001-01-07', DATE '2004-01-07', DATE '2009-01-07', 'docente.demo169@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '17941506', 'ELMER PORFIRIO', 'DIAZ CONTRERAS', 'ediazc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-06-12', DATE '2006-06-12', DATE '2010-06-12', DATE '2020-06-12', 'docente.demo174@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'ASOCIADO', '18015541', 'JAIME NAPOLEON', 'FERNANDEZ PONCE', 'jfernandezp@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-11-17', DATE '2013-11-17', DATE '2018-11-17', NULL, 'docente.demo179@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02652664', 'GUILLERMO CUARTO', 'GONZALEZ CREOLLO', 'ggonzalezc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-04-22', DATE '2005-04-22', DATE '2011-04-22', DATE '2017-04-22', 'docente.demo184@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '42203575', 'ELLIS RODNEY', 'HIDALGO MENDOZA', 'ehidalgom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-09-27', DATE '2019-09-27', NULL, NULL, 'docente.demo189@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '42942784', 'JUDITH KEREN', 'JIMENEZ VILCHERREZ', 'jjimenezv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-02-05', DATE '2019-02-05', NULL, NULL, 'docente.demo194@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02884007', 'FELIPE WILMER', 'MALAVER LAVADO', 'fmalaverl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-07-10', DATE '1998-07-10', DATE '2003-07-10', DATE '2010-07-10', 'docente.demo199@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02664373', 'LUIS VICENTE', 'MEJIA ALEMAN', 'lmejiaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-12-15', DATE '2003-12-15', DATE '2009-12-15', DATE '2014-12-15', 'docente.demo204@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'ASOCIADO', '03676054', 'WHINSGTON', 'MORALES RAMIREZ', 'wmoralesr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-05-20', DATE '2013-05-20', DATE '2016-05-20', NULL, 'docente.demo209@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '03209783', 'EDGAR JOHNY', 'OJEDA MAURIOLA', 'eojedam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-10-25', DATE '2002-10-25', DATE '2006-10-25', DATE '2014-10-25', 'docente.demo214@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '02852047', 'DIANA JUDITH', 'QUINTANA SÁNCHEZ', 'dquintanas@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-03-03', DATE '2019-03-03', NULL, NULL, 'docente.demo219@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'ASOCIADO', '02771212', 'JUAN MARTIN', 'REYES REYES', 'jreyesr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-08-08', DATE '2008-08-08', DATE '2014-08-08', NULL, 'docente.demo224@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02636211', 'ARTURO LEONARDO', 'RUIZ CHAPILLIQUEN', 'aruizc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-01-13', DATE '2006-01-13', DATE '2009-01-13', DATE '2018-01-13', 'docente.demo229@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '43024906', 'VANESSA HUMBERTINA', 'SILUPU ORTEGA', 'vsilupuo@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-06-18', DATE '2019-06-18', NULL, NULL, 'docente.demo234@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02638977', 'MARIA DOROTHY', 'TORRES DE LEON', 'mtorresl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-11-23', DATE '2005-11-23', DATE '2010-11-23', DATE '2015-11-23', 'docente.demo239@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'PRINCIPAL', '02781410', 'PASCUAL', 'VARGAS GONZALES', 'pvargasg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-04-01', DATE '1999-04-01', DATE '2005-04-01', DATE '2015-04-01', 'docente.demo244@unp.edu.pe'),
    ('Departamento Académico de Ciencias Biológicas', 'AUXILIAR', '03688576', 'ROSA MELVA', 'VERA RUEDA', 'rverar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-09-06', DATE '2019-09-06', NULL, NULL, 'docente.demo249@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias | Departamento: Departamento Académico de Ingeniería Electrónica y Telecomunicaciones (22 docentes)
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '17904174', 'WALTER GASTON', 'ALVA ALVA', 'walvaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-01-10', DATE '1999-01-10', DATE '2002-01-10', DATE '2011-01-10', 'docente.demo145@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '42238686', 'RICARDO ANTONIO', 'ARMAS JUAREZ', 'rarmasj@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-06-15', DATE '2020-06-15', NULL, NULL, 'docente.demo150@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '02830528', 'GRACIELA DEL PILAR', 'BURGOS NAMUCHE', 'gburgosn@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-11-20', DATE '1998-11-20', DATE '2003-11-20', DATE '2008-11-20', 'docente.demo155@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '41506292', 'PERCY HILARIO', 'CASAS LAZO', 'pcasasl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2020-04-25', DATE '2020-04-25', NULL, NULL, 'docente.demo160@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '18866018', 'RAMON FRANCISCO', 'CHIRINOS ZAMORA', 'rchirinosz@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-09-03', DATE '2008-09-03', DATE '2011-09-03', DATE '2019-09-03', 'docente.demo165@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '40856152', 'SEGUNDO BASILIO', 'CORREA ERAZO', 'scorreae@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-02-08', DATE '2020-02-08', NULL, NULL, 'docente.demo170@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '41503536', 'EDER', 'ESCOBAR GOMEZ', 'eescobarg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-07-13', DATE '2020-07-13', NULL, NULL, 'docente.demo175@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '02628332', 'MANUEL ARTURO', 'GARCIA MARQUEZ', 'mgarciam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-12-18', DATE '2001-12-18', DATE '2007-12-18', DATE '2016-12-18', 'docente.demo180@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '18855214', 'JUAN', 'GUTIERREZ GARCIA', 'jgutierrezg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-05-23', DATE '2006-05-23', DATE '2009-05-23', DATE '2016-05-23', 'docente.demo185@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '02821193', 'SEGUNDO REYES', 'HUACCHILLO NONAJULCA', 'shuacchillon@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-10-01', DATE '2020-10-01', NULL, NULL, 'docente.demo190@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '17811971', 'ANA MARILU', 'LEON SILVA', 'aleons@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-03-06', DATE '2005-03-06', DATE '2010-03-06', DATE '2020-03-06', 'docente.demo195@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '45638601', 'JOSE MANUEL', 'MARCHENA DIOSES', 'jmarchenad@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-08-11', DATE '2020-08-11', NULL, NULL, 'docente.demo200@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '02622544', 'ROGER GONZALO', 'MENDOZA ACHA', 'rmendozaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-01-16', DATE '2004-01-16', DATE '2007-01-16', DATE '2013-01-16', 'docente.demo205@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '17936020', 'GUSTAVO EMILIO', 'MORENO QUISPE', 'gmorenoq@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-06-21', DATE '1998-06-21', DATE '2002-06-21', DATE '2013-06-21', 'docente.demo210@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'ASOCIADO', '19098332', 'MIGUEL ANGEL', 'PANDURO ALVARADO', 'mpanduroa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-11-26', DATE '2009-11-26', DATE '2014-11-26', NULL, 'docente.demo215@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '18057517', 'MARCOS VICTORIANO', 'QUIROZ CALDERON', 'mquirozc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-04-04', DATE '2008-04-04', DATE '2014-04-04', DATE '2021-04-04', 'docente.demo220@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '02792191', 'JUAN', 'RIVAS VALVERDE', 'jrivasv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-09-09', DATE '2002-09-09', DATE '2005-09-09', DATE '2010-09-09', 'docente.demo225@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'ASOCIADO', '40062218', 'CLAUDIA DEL PILAR', 'RUIZ GONZALEZ', 'cruizg@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2014-02-14', DATE '2014-02-14', DATE '2018-02-14', NULL, 'docente.demo230@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '03692013', 'JOSE DEL CARMEN', 'SILVA MECHATO', 'jsilvam@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2001-07-19', DATE '2001-07-19', DATE '2006-07-19', DATE '2014-07-19', 'docente.demo235@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '16507105', 'CESAR AUGUSTO', 'TORRES DIAZ', 'ctorresd@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-12-24', DATE '2006-12-24', DATE '2012-12-24', DATE '2018-12-24', 'docente.demo240@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'PRINCIPAL', '10276187', 'CONRRADO SIGISFREDO', 'VARGAS LYNCH', 'cvargasl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-05-02', DATE '2000-05-02', DATE '2003-05-02', DATE '2014-05-02', 'docente.demo245@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Electrónica y Telecomunicaciones', 'AUXILIAR', '02851057', 'ANGEL RAFAEL', 'VICENTE MOROCHO', 'avicentem@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-10-07', DATE '2020-10-07', NULL, NULL, 'docente.demo250@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Materno Infantil (15 docentes)
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '42775766', 'ROSA', 'AMBULAY GRADOS', 'rambulayg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-01-10', DATE '2018-01-10', NULL, NULL, 'docente.demo253@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '02792495', 'ALFREDO ENRIQUE', 'CARBAJAL GONZALEZ', 'acarbajalg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-07-16', DATE '2013-07-16', DATE '2018-07-16', NULL, 'docente.demo259@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '02650985', 'SEGUNDO', 'CUNYA CELI', 'scunyac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-01-22', DATE '2020-01-22', NULL, NULL, 'docente.demo265@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '02685535', 'FANNY MARINA', 'ECHE DE GONZALES', 'fecheg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-07-01', DATE '2005-07-01', DATE '2010-07-01', NULL, 'docente.demo271@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'PRINCIPAL', '03840582', 'LITTNER ENRIQUE', 'FRANCO PALACIOS', 'lfrancop@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1999-01-07', DATE '1999-01-07', DATE '2002-01-07', DATE '2010-01-07', 'docente.demo277@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '02889360', 'EMILIO CESAR', 'GOMEZ SOTELO', 'egomezs@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2018-07-13', DATE '2018-07-13', NULL, NULL, 'docente.demo283@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'PRINCIPAL', '02673899', 'MANUEL ALBERTO', 'JIBAJA CRUZ', 'mjibajac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-01-19', DATE '2000-01-19', DATE '2003-01-19', DATE '2009-01-19', 'docente.demo289@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '27740004', 'PATRICIA ROXANA', 'LONGA ALBERCA', 'plongaa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-07-25', DATE '2020-07-25', NULL, NULL, 'docente.demo295@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '03467884', 'CESAR MANUEL', 'MONCADA CARCAMO', 'cmoncadac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-01-04', DATE '2005-01-04', DATE '2008-01-04', NULL, 'docente.demo301@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '05640938', 'GLADYS', 'MUNDACA CARDOZO', 'gmundacac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-07-10', DATE '2011-07-10', DATE '2016-07-10', NULL, 'docente.demo307@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '02892349', 'LUIS ALBERTO', 'ORTIZ GRANDA', 'lortizg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-01-16', DATE '2018-01-16', NULL, NULL, 'docente.demo313@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '44275599', 'CESAR', 'REVILLA VILLANUEVA', 'crevillav@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-07-22', DATE '2019-07-22', NULL, NULL, 'docente.demo319@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '02608241', 'MILAGRITOS', 'SANCHEZ RETO', 'msanchezr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-01-01', DATE '2009-01-01', DATE '2012-01-01', NULL, 'docente.demo325@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'ASOCIADO', '17816654', 'GLAUCO NICOLAS GUILLERMO', 'VALDIVIESO GARCIA', 'gvaldiviesog@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-07-07', DATE '2005-07-07', DATE '2010-07-07', NULL, 'docente.demo331@unp.edu.pe'),
    ('Departamento Académico de Materno Infantil', 'AUXILIAR', '02630447', 'AUGUSTO BENJAMIN', 'VILLALTA PULACHE', 'abvillaltap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-01-13', DATE '2017-01-13', NULL, NULL, 'docente.demo337@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Morfofisiología Humana (15 docentes)
    ('Departamento Académico de Morfofisiología Humana', 'PRINCIPAL', '02792184', 'PEDRO JESUS', 'ANGELES GUTIERREZ', 'pangelesg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-02-11', DATE '1998-02-11', DATE '2002-02-11', DATE '2008-02-11', 'docente.demo254@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'PRINCIPAL', '02891203', 'JORGE SIGIFREDO', 'CARMONA CHAVEZ', 'jcarmonac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-08-17', DATE '2004-08-17', DATE '2010-08-17', DATE '2015-08-17', 'docente.demo260@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'PRINCIPAL', '02664279', 'ROBERTO RAUL', 'DE LA CRUZ AZAÑA', 'rdelacruza@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1999-02-23', DATE '1999-02-23', DATE '2003-02-23', DATE '2014-02-23', 'docente.demo266@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'PRINCIPAL', '02849838', 'HEYNE GLICERIO', 'ESPINOZA NUÑEZ', 'hespinozan@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-08-02', DATE '2005-08-02', DATE '2011-08-02', DATE '2021-08-02', 'docente.demo272@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'PRINCIPAL', '02602670', 'RONALD OSWALDO', 'GALLO GUERRERO', 'rgallog@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-02-08', DATE '2000-02-08', DATE '2004-02-08', DATE '2013-02-08', 'docente.demo278@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '09851365', 'CAROLINA', 'GONZALEZ RAMIREZ', 'cgonzalezr@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2008-08-14', DATE '2008-08-14', DATE '2014-08-14', NULL, 'docente.demo284@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '02804013', 'ANA KARINA', 'LA MADRID BARRETO DE SILVA', 'alamadridb@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-02-20', DATE '2014-02-20', DATE '2018-02-20', NULL, 'docente.demo290@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '09137550', 'LUIS MANUEL', 'MANRIQUE NOLE', 'lmanriquen@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-08-26', DATE '2010-08-26', DATE '2016-08-26', NULL, 'docente.demo296@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '02670929', 'ROMAN ANA CONSUELO', 'MONCADA DE', 'rmoncadad@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-05', DATE '2006-02-05', DATE '2010-02-05', NULL, 'docente.demo302@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'AUXILIAR', '06452437', 'LUIS ANTONIO', 'NUÑEZ VIERA', 'lnunezv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-08-11', DATE '2018-08-11', NULL, NULL, 'docente.demo308@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '00250550', 'OSCAR HUGO', 'PIMENTEL CAM', 'opimentelc@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2008-02-17', DATE '2008-02-17', DATE '2012-02-17', NULL, 'docente.demo314@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '03883972', 'LAZARO ALBERTO', 'RODRIGUEZ FRIAS', 'lrodriguezf@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-08-23', DATE '2014-08-23', DATE '2020-08-23', NULL, 'docente.demo320@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'ASOCIADO', '05641964', 'BERTHA AMALIA', 'SARANGO FARIAS', 'bsarangof@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-02-02', DATE '2010-02-02', DATE '2014-02-02', NULL, 'docente.demo326@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'AUXILIAR', '02657980', 'RICARDO', 'VALDIVIEZO BAYONA', 'rvaldiviezob@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-08-08', DATE '2017-08-08', NULL, NULL, 'docente.demo332@unp.edu.pe'),
    ('Departamento Académico de Morfofisiología Humana', 'AUXILIAR', '02697720', 'CARLOS HERNAN', 'YARLEQUE CABRERA', 'cyarlequec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-02-14', DATE '2018-02-14', NULL, NULL, 'docente.demo338@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Clínico Quirúrgico (15 docentes)
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '02878321', 'CESAR WILLIAM', 'BAYONA URDIALES', 'cbayonau@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-03-12', DATE '2020-03-12', NULL, NULL, 'docente.demo255@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '02885898', 'JULIO CESAR', 'CASTRO CASTRO', 'jcastroc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-09-18', DATE '2016-09-18', NULL, NULL, 'docente.demo261@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '40739381', 'ROBERTO RAÚL', 'DE LA CRUZ OLAYA', 'rdelacruzo@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-03-24', DATE '2017-03-24', NULL, NULL, 'docente.demo267@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '02851335', 'MYRIAN', 'FIESTAS MOGOLLÓN', 'mfiestasm@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2018-09-03', DATE '2018-09-03', NULL, NULL, 'docente.demo273@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'PRINCIPAL', '07949086', 'RAFAEL EDUARDO', 'GALLO SEMINARIO', 'rgallos@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2001-03-09', DATE '2001-03-09', DATE '2006-03-09', DATE '2016-03-09', 'docente.demo279@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'ASOCIADO', '02883257', 'RODOLFO ARTURO', 'GONZALEZ RAMIREZ', 'rgonzalezr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-09-15', DATE '2009-09-15', DATE '2012-09-15', NULL, 'docente.demo285@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '02682304', 'FRANCISCO JAVIER', 'LA MADRID RAZURI', 'flamadridr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-03-21', DATE '2016-03-21', NULL, NULL, 'docente.demo291@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '32543258', 'ANA LUCIA', 'MARTINEZ GOMEZ', 'amartinezg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-09-27', DATE '2017-09-27', NULL, NULL, 'docente.demo297@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '41930874', 'MANUEL GERMÁN', 'MONTAÑEZ TORRES', 'mmontanezt@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-03-06', DATE '2018-03-06', NULL, NULL, 'docente.demo303@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'ASOCIADO', '02887904', 'VICTOR RAUL', 'OCAÑA GUTIERREZ', 'vocanag@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-09-12', DATE '2013-09-12', DATE '2016-09-12', NULL, 'docente.demo309@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'ASOCIADO', '03834975', 'JULIO ALBERTO', 'PISCOYA ARBAÑIL', 'jpiscoyaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2009-03-18', DATE '2009-03-18', DATE '2014-03-18', NULL, 'docente.demo315@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'AUXILIAR', '16725362', 'MARCELO', 'ROJAS DIAZ', 'mrojasd@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-09-24', DATE '2016-09-24', NULL, NULL, 'docente.demo321@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'PRINCIPAL', '02615169', 'ARTURO HUMBERTO', 'SEMINARIO CRUZ', 'aseminarioc@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2005-03-03', DATE '2005-03-03', DATE '2010-03-03', DATE '2019-03-03', 'docente.demo327@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'PRINCIPAL', '02707085', 'TOMAS EDUARDO', 'VALERA LAZO', 'tvaleral@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-09-09', DATE '2000-09-09', DATE '2003-09-09', DATE '2011-09-09', 'docente.demo333@unp.edu.pe'),
    ('Departamento Académico de Clínico Quirúrgico', 'ASOCIADO', '05643969', 'LIDIA ROSA', 'ZAPATA PERICHE', 'lzapatap@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2013-03-15', DATE '2013-03-15', DATE '2018-03-15', NULL, 'docente.demo339@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Salud Pública (15 docentes)
    ('Departamento Académico de Salud Pública', 'ASOCIADO', '02884562', 'ROSA LUZ FELICITAS', 'BENITES DE BEINGOLEA', 'rbenitesb@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-04-13', DATE '2010-04-13', DATE '2016-04-13', NULL, 'docente.demo256@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '08673436', 'WILDER HEMERSON', 'CORDOVA MARCELO', 'wcordovam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-10-19', DATE '2017-10-19', NULL, NULL, 'docente.demo262@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '02650314', 'CARLOS ALBERTO', 'DEL CARPIO CARRION', 'cdelcarpioc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-04-25', DATE '2018-04-25', NULL, NULL, 'docente.demo268@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'PRINCIPAL', '02677423', 'SANTOS FLORENCIO', 'FLORES GONZALES', 'sfloresg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-10-04', DATE '2007-10-04', DATE '2011-10-04', DATE '2016-10-04', 'docente.demo274@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '02782435', 'ESTHER', 'GARCIA SANTOS', 'egarcias@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-04-10', DATE '2020-04-10', NULL, NULL, 'docente.demo280@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '41830012', 'LUIS FELIPE', 'HELGUERO ARAMBULO', 'lhelgueroa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-16', DATE '2016-10-16', NULL, NULL, 'docente.demo286@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '02642720', 'ARNALDO', 'LACHIRA ALBAN', 'alachiraa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-04-22', DATE '2017-04-22', NULL, NULL, 'docente.demo292@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'ASOCIADO', '02883734', 'JORGE MANUEL', 'MAS SANCHEZ', 'jmass@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-10-01', DATE '2012-10-01', DATE '2016-10-01', NULL, 'docente.demo298@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'ASOCIADO', '02635080', 'SEGUNDO', 'MONTOYA CARBAJAL', 'smontoyac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-04-07', DATE '2008-04-07', DATE '2014-04-07', NULL, 'docente.demo304@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '03646141', 'PEDRO MAXIMO JOAQUÍN', 'OJEDA GALLO', 'pojedag@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-10-13', DATE '2020-10-13', NULL, NULL, 'docente.demo310@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'PRINCIPAL', '02610745', 'MANUEL SACRAMENTO', 'PURIZACA BENITES', 'mpurizacab@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-04-19', DATE '2005-04-19', DATE '2011-04-19', DATE '2016-04-19', 'docente.demo316@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'PRINCIPAL', '02610509', 'ARMANDO JOSE', 'ROMAN VELASQUEZ', 'aromanv@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2000-10-25', DATE '2000-10-25', DATE '2004-10-25', DATE '2015-10-25', 'docente.demo322@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'AUXILIAR', '02670666', 'OLGA SOLEDAD', 'SORIANO CARMEN', 'osorianoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-04-04', DATE '2018-04-04', NULL, NULL, 'docente.demo328@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'ASOCIADO', '02843378', 'ROLANDO JESUS', 'VARGAS GONZALES', 'rvargasg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-10-10', DATE '2008-10-10', DATE '2012-10-10', NULL, 'docente.demo334@unp.edu.pe'),
    ('Departamento Académico de Salud Pública', 'ASOCIADO', '19020100', 'LILIANA DEL CARMEN', 'ZAVALETA VARGAS', 'lzavaletav@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-04-16', DATE '2014-04-16', DATE '2020-04-16', NULL, 'docente.demo340@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Enfermería Materno Perinatal (14 docentes)
    ('Departamento Académico de Enfermería Materno Perinatal', 'AUXILIAR', '271775', 'ROLANDO', 'BETACOURT ATANAY', 'rbetacourta@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-05-14', DATE '2017-05-14', NULL, NULL, 'docente.demo257@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '17435573', 'CARLOMARIO', 'CORNEJO MOZO', 'ccornejom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-11-20', DATE '2007-11-20', DATE '2012-11-20', NULL, 'docente.demo263@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '02624149', 'PEDRO VICTOR', 'DELGADO RODRIGUEZ', 'pdelgador@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-05-26', DATE '2013-05-26', DATE '2016-05-26', NULL, 'docente.demo269@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'AUXILIAR', '16417411', 'IGOR MARIO', 'FLORES GUEVARA', 'ifloresg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-11-05', DATE '2020-11-05', NULL, NULL, 'docente.demo275@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'AUXILIAR', '02678923', 'CIRO ADOLFO', 'GARCIA VILELA', 'cgarciav@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-05-11', DATE '2016-05-11', NULL, NULL, 'docente.demo281@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '02667554', 'CARLOS ENRIQUE', 'HOLGUIN MAURICCI', 'cholguinm@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2011-11-17', DATE '2011-11-17', DATE '2016-11-17', NULL, 'docente.demo287@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'PRINCIPAL', '08439278', 'CLEVER HUMBERTO', 'LEIVA HERRADA', 'cleivah@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2004-05-23', DATE '2004-05-23', DATE '2007-05-23', DATE '2017-05-23', 'docente.demo293@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '03658099', 'JOSE MARIA', 'MELENDEZ RIOS', 'jmelendezr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-11-02', DATE '2013-11-02', DATE '2018-11-02', NULL, 'docente.demo299@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'PRINCIPAL', '02670006', 'JULIA VIOLETA SALVADORA', 'MORIN GARRIDO', 'jmoring@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-05-08', DATE '2005-05-08', DATE '2008-05-08', DATE '2016-05-08', 'docente.demo305@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '03681457', 'JOSE EDGARDO', 'OÑA GIL', 'jonag@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-11-14', DATE '2005-11-14', DATE '2010-11-14', NULL, 'docente.demo311@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '03658453', 'JUAN FERNANDO', 'QUEVEDO CASTILLO', 'jquevedoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-05-20', DATE '2011-05-20', DATE '2014-05-20', NULL, 'docente.demo317@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'AUXILIAR', '40612921', 'LUIS ANTONIO', 'RUEDA AVALO', 'lruedaa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-11-26', DATE '2018-11-26', NULL, NULL, 'docente.demo323@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'PRINCIPAL', '02653099', 'MARGARITA FIDELA', 'TORRES DE CARRANZA', 'mtorresc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-05-05', DATE '2007-05-05', DATE '2010-05-05', DATE '2021-05-05', 'docente.demo329@unp.edu.pe'),
    ('Departamento Académico de Enfermería Materno Perinatal', 'ASOCIADO', '02657251', 'VICTOR EDUARDO', 'VELARDE ARRUNATEGUI', 'vvelardea@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-11-11', DATE '2009-11-11', DATE '2014-11-11', NULL, 'docente.demo335@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias de la Salud | Departamento: Departamento Académico de Enfermería del Adulto (15 docentes)
    ('Departamento Académico de Enfermería del Adulto', 'PRINCIPAL', '02601252', 'BLANCA VICTORIA', 'ABAD DE VITE', 'babadv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-12-09', DATE '2007-12-09', DATE '2013-12-09', DATE '2024-12-09', 'docente.demo252@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'ASOCIADO', '02811344', 'GABRIEL RAYMUNDO', 'CABREDO CASTRO', 'gcabredoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-06-15', DATE '2012-06-15', DATE '2016-06-15', NULL, 'docente.demo258@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '42175304', 'LUIS MARTIN', 'COVEÑAS JUAREZ', 'lcovenasj@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-12-21', DATE '2019-12-21', NULL, NULL, 'docente.demo264@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '44953339', 'DAVID PABLO', 'DIAZ ALCANTARA', 'ddiaza@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2020-06-27', DATE '2020-06-27', NULL, NULL, 'docente.demo270@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'ASOCIADO', '02669886', 'EMILIO DE JESÚS', 'FLORES MENDOZA', 'efloresm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-12-06', DATE '2010-12-06', DATE '2016-12-06', NULL, 'docente.demo276@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'ASOCIADO', '02771330', 'MANUEL EDUARDO', 'GIRON SILVA', 'mgirons@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-06-12', DATE '2006-06-12', DATE '2010-06-12', NULL, 'docente.demo282@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '02601508', 'OLGA', 'JAUREGUI CHINGUEL', 'ojaureguic@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-12-18', DATE '2018-12-18', NULL, NULL, 'docente.demo288@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'PRINCIPAL', '02603543', 'EDA EMELDA', 'LESCANO ALBAN DE ORTEGA', 'elescanoa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-06-24', DATE '2005-06-24', DATE '2009-06-24', DATE '2020-06-24', 'docente.demo294@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '03697712', 'MERCEDES ESTELA', 'MENDOZA BOSSIO', 'mmendozab@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-12-03', DATE '2020-12-03', NULL, NULL, 'docente.demo300@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '80661597', 'JENSON FREDDY', 'MOSCOL CASTRO', 'jmoscolc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-06-09', DATE '2016-06-09', NULL, NULL, 'docente.demo306@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '40699865', 'CARLOS', 'ORTIZ DE LA CRUZ', 'cortizdec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-12-15', DATE '2017-12-15', NULL, NULL, 'docente.demo312@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'ASOCIADO', '02622022', 'JORGE', 'RENTEROS SABA', 'jrenteross@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-06-21', DATE '2012-06-21', DATE '2016-06-21', NULL, 'docente.demo318@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'AUXILIAR', '25815084', 'BILLEY KURT', 'SAMAME TALLEDO', 'bsamamet@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2019-12-27', DATE '2019-12-27', NULL, NULL, 'docente.demo324@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'PRINCIPAL', '02600300', 'RUBEN EDUARDO', 'TORRES CORREA', 'rtorresc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-06-06', DATE '2008-06-06', DATE '2012-06-06', DATE '2017-06-06', 'docente.demo330@unp.edu.pe'),
    ('Departamento Académico de Enfermería del Adulto', 'PRINCIPAL', '02610768', 'ROGER GILBERTO', 'VILLALTA FARFAN', 'rvillaltaf@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-12-12', DATE '2003-12-12', DATE '2009-12-12', DATE '2020-12-12', 'docente.demo336@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Sociales y Educación | Departamento: Departamento Académico de Educación (25 docentes)
    ('Departamento Académico de Educación', 'PRINCIPAL', '02675985', 'CARLOS WILFREDO', 'ALBAN BACA', 'calbanb@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-07-22', DATE '2006-07-22', DATE '2011-07-22', DATE '2022-07-22', 'docente.demo427@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02606745', 'JANET', 'ALCANTARA MASIAS', 'jalcantaram@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-10-25', DATE '1998-10-25', DATE '2002-10-25', DATE '2009-10-25', 'docente.demo430@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02808049', 'JACQUELINE ELIZABETH', 'ARELLANO RAMIREZ', 'jarellanor@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-01-01', DATE '2001-01-01', DATE '2004-01-01', DATE '2014-01-01', 'docente.demo433@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02867710', 'RICARDO ROMULO', 'CARHUARUPAY BEJAR', 'rcarhuarupayb@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-04-04', DATE '2004-04-04', DATE '2010-04-04', DATE '2016-04-04', 'docente.demo436@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02636542', 'JOSÉ GERMÁN', 'CENTURION PAIRASAMÁN', 'jcenturionp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-07-07', DATE '2007-07-07', DATE '2012-07-07', DATE '2021-07-07', 'docente.demo439@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '03657797', 'RAUL', 'CHUNGA PURIZACA', 'rchungap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1999-10-10', DATE '1999-10-10', DATE '2003-10-10', DATE '2008-10-10', 'docente.demo442@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02824634', 'LUIS ARNALDO', 'CRUZ GARCIA', 'lcruzg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-01-13', DATE '2002-01-13', DATE '2005-01-13', DATE '2013-01-13', 'docente.demo445@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02819549', 'FERNANDO IVAN', 'ELESPURU LANDA', 'felespurul@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-04-16', DATE '2005-04-16', DATE '2011-04-16', DATE '2022-04-16', 'docente.demo448@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '25608190', 'JOSE GUADALUPE', 'FIESTAS PURIZACA', 'jfiestasp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-07-19', DATE '2008-07-19', DATE '2013-07-19', DATE '2020-07-19', 'docente.demo451@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '02600220', 'JOSE MIGUEL', 'GODOS CURAY', 'jgodosc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-10-22', DATE '2019-10-22', NULL, NULL, 'docente.demo454@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02640011', 'MARIA ELENA', 'HUILCA FLORES', 'mhuilcaf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-01-25', DATE '2003-01-25', DATE '2006-01-25', DATE '2012-01-25', 'docente.demo457@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '41494750', 'JOSE HUMBERTO', 'LALUPU VALLADOLID', 'jlalupuv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-04-01', DATE '2020-04-01', NULL, NULL, 'docente.demo460@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '48193005', 'STEPHANIE TATIANA', 'LOPEZ ORTIZ', 'slopezo@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2018-07-04', DATE '2018-07-04', NULL, NULL, 'docente.demo463@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '40423000', 'AURA ELENA', 'MEDINA SOCOLA', 'amedinas@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-07', DATE '2016-10-07', NULL, NULL, 'docente.demo466@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '02868359', 'EDWIN TOMAS', 'MICHUE YAMO', 'emichuey@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-01-10', DATE '2019-01-10', NULL, NULL, 'docente.demo469@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '02605350', 'JOSÉ MARTÍN', 'NEYRA MONCADA', 'jneyram@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-04-13', DATE '2017-04-13', NULL, NULL, 'docente.demo472@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '05274188', 'HEINSEN', 'ORBE BARDALES', 'horbeb@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-07-16', DATE '1999-07-16', DATE '2004-07-16', DATE '2014-07-16', 'docente.demo475@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02671447', 'MICAELA AURORA', 'PEREZ GONZALES', 'mperezg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-10-19', DATE '2002-10-19', DATE '2006-10-19', DATE '2012-10-19', 'docente.demo478@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02641217', 'FANNY VIOLETA', 'QUEZADA DE CENTURION', 'fquezadac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-01-22', DATE '2005-01-22', DATE '2008-01-22', DATE '2017-01-22', 'docente.demo481@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '02607581', 'NOÉ', 'ROJAS CARDOZA', 'nrojasc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-04-25', DATE '2019-04-25', NULL, NULL, 'docente.demo484@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02866554', 'MANUEL EDUARDO', 'SAAVEDRA NUÑEZ', 'msaavedran@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-07-01', DATE '2000-07-01', DATE '2005-07-01', DATE '2013-07-01', 'docente.demo487@unp.edu.pe'),
    ('Departamento Académico de Educación', 'PRINCIPAL', '02607061', 'BERTHA ARAMINTA DEL SOCORRO', 'TALLEDO TORRES', 'btalledot@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-10-04', DATE '2003-10-04', DATE '2007-10-04', DATE '2018-10-04', 'docente.demo490@unp.edu.pe'),
    ('Departamento Académico de Educación', 'ASOCIADO', '03240655', 'JULIO CESAR', 'TOCTO CORREA', 'jtoctoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-01-07', DATE '2007-01-07', DATE '2010-01-07', NULL, 'docente.demo493@unp.edu.pe'),
    ('Departamento Académico de Educación', 'ASOCIADO', '03613103', 'CARLOS ARMANDO', 'VASQUEZ ALVAREZ', 'cvasqueza@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-04-10', DATE '2010-04-10', DATE '2016-04-10', NULL, 'docente.demo496@unp.edu.pe'),
    ('Departamento Académico de Educación', 'AUXILIAR', '02886053', 'ANA CONSUELO', 'YOVERA ESPINOZA', 'ayoverae@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-07-13', DATE '2019-07-13', NULL, NULL, 'docente.demo499@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Sociales y Educación | Departamento: Departamento Académico de Ciencias Sociales (25 docentes)
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02875674', 'MAGDALENA', 'ALBURQUEQUE ABAD', 'malburquequea@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-08-23', DATE '2007-08-23', DATE '2013-08-23', DATE '2018-08-23', 'docente.demo428@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '42915004', 'ALAN ALEXIS', 'ALDANA TUME', 'aaldanat@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2016-11-26', DATE '2016-11-26', NULL, NULL, 'docente.demo431@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '03466055', 'MARIELA DEL PILAR', 'BARRIENTOS BENITES', 'mbarrientosb@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-02-02', DATE '2008-02-02', DATE '2012-02-02', NULL, 'docente.demo434@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02871762', 'SEGUNDO HECTOR', 'CASTRO MONDRAGON', 'scastrom@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-05-05', DATE '2011-05-05', DATE '2014-05-05', NULL, 'docente.demo437@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '02867522', 'GOLDI ELIZABETH', 'CESPEDES SAAVEDRA', 'gcespedess@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-08-08', DATE '2020-08-08', NULL, NULL, 'docente.demo440@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '02880206', 'DEL PILAR', 'CÓRDOVA DE CHANG MILAGROS', 'dcordovac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-11-11', DATE '2018-11-11', NULL, NULL, 'docente.demo443@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '02667026', 'SEGUNDO NICOLAS', 'CUEVA PALACIOS', 'scuevap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-02-14', DATE '2016-02-14', NULL, NULL, 'docente.demo446@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02874377', 'JULIO CESAR', 'FERNANDEZ CARMONA', 'jfernandezc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-05-17', DATE '2006-05-17', DATE '2009-05-17', DATE '2014-05-17', 'docente.demo449@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '18099228', 'AMELIA TERESA', 'FLORES NARRO', 'afloresn@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-08-20', DATE '2006-08-20', DATE '2012-08-20', NULL, 'docente.demo452@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02692219', 'SOCORRO', 'GRANDA CHUNGA', 'sgrandac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-11-23', DATE '2001-11-23', DATE '2006-11-23', DATE '2017-11-23', 'docente.demo455@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02661017', 'JUAN JOSE', 'JACINTO CHUNGA', 'jjacintoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-02-26', DATE '2004-02-26', DATE '2008-02-26', DATE '2015-02-26', 'docente.demo458@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '40638193', 'HELEN DOROTHY', 'LARROCA SAAVEDRA', 'hlarrocas@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2016-05-02', DATE '2016-05-02', NULL, NULL, 'docente.demo461@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02613538', 'JORGE FRANCISCO', 'MARCHENA JAUREGUI', 'jmarchenaj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-08-05', DATE '1999-08-05', DATE '2005-08-05', DATE '2011-08-05', 'docente.demo464@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02881425', 'BETTY MARIA DEL SOCORRO', 'MENDOZA DE LAMA DE FEIJOO', 'bmendozadelamaf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-11-08', DATE '2011-11-08', DATE '2016-11-08', NULL, 'docente.demo467@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02635975', 'LUZ ESPERANZA DEL PILAR', 'MONZÓN GARCIA', 'lmonzong@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-02-11', DATE '2005-02-11', DATE '2009-02-11', DATE '2014-02-11', 'docente.demo470@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02798440', 'LUIS MARTIN', 'OJEDA SOSA', 'lojedas@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-05-14', DATE '2008-05-14', DATE '2011-05-14', DATE '2019-05-14', 'docente.demo473@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'AUXILIAR', '02636403', 'BETTY ELIZABETH', 'PANTA SALAZAR', 'bpantas@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2016-08-17', DATE '2016-08-17', NULL, NULL, 'docente.demo476@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '08422189', 'MARISA LAURA', 'PISCONTE HERNANDEZ', 'mpisconteh@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-11-20', DATE '2003-11-20', DATE '2008-11-20', DATE '2015-11-20', 'docente.demo479@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02631423', 'PASCUAL BERNARDO', 'QUIROGA CHECA', 'pquirogac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-23', DATE '2006-02-23', DATE '2010-02-23', NULL, 'docente.demo482@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02845223', 'MARCO ANTONIO', 'RUMICHE PURIZACA', 'mrumichep@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-05-26', DATE '2009-05-26', DATE '2012-05-26', NULL, 'docente.demo485@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02779599', 'DINA ESMERITA', 'SAAVEDRA PINTADO', 'dsaavedrap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2012-08-02', DATE '2012-08-02', DATE '2018-08-02', NULL, 'docente.demo488@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '03351764', 'MARGARITA HERMINIA', 'TAVARA ALVARADO', 'mtavaraa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-11-05', DATE '2004-11-05', DATE '2009-11-05', DATE '2014-11-05', 'docente.demo491@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '26694939', 'EDISON ROMAN', 'TORRES ALDAVE', 'etorresa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-02-08', DATE '2007-02-08', DATE '2011-02-08', DATE '2019-02-08', 'docente.demo494@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'ASOCIADO', '02647206', 'DAVID ADOLFO', 'VENEGAS JARA', 'dvenegasj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-05-11', DATE '2011-05-11', DATE '2014-05-11', NULL, 'docente.demo497@unp.edu.pe'),
    ('Departamento Académico de Ciencias Sociales', 'PRINCIPAL', '02772232', 'JUAN CARLOS', 'ZAPATA ANCAJIMA', 'jzapataa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-08-14', DATE '2002-08-14', DATE '2008-08-14', DATE '2015-08-14', 'docente.demo500@unp.edu.pe'),
    -- Facultad: Facultad de Ciencias Sociales y Educación | Departamento: Departamento Académico de Ciencias de la Comunicación (26 docentes)
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '05642077', 'ENA MIRIAM', 'ACOSTA JARAMA', 'eacostaj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-06-21', DATE '2005-06-21', DATE '2009-06-21', DATE '2019-06-21', 'docente.demo426@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '06885702', 'EUSEBIO RAUL', 'ALCALA SANDOVAL', 'ealcalas@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-09-24', DATE '2013-09-24', DATE '2016-09-24', NULL, 'docente.demo429@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02845583', 'DEL PILAR', 'ANTON CHAVEZ ALINA', 'dantonc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-12-27', DATE '2000-12-27', DATE '2006-12-27', DATE '2015-12-27', 'docente.demo432@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02820102', 'MANUEL EDUARDO ALFREDO', 'BURGOS CABREJOS', 'mburgosc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-03-03', DATE '2003-03-03', DATE '2008-03-03', DATE '2013-03-03', 'docente.demo435@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'AUXILIAR', '02822440', 'ROSA DOLORES', 'CASTRO TESEN', 'rcastrot@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2018-06-06', DATE '2018-06-06', NULL, NULL, 'docente.demo438@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '17914663', 'LUZ ANGELICA', 'CEVALLOS COLUMBUS', 'lcevallosc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-09-09', DATE '1998-09-09', DATE '2001-09-09', DATE '2012-09-09', 'docente.demo441@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '03680877', 'JUAN MANUEL', 'CORTEZ VASQUEZ', 'jcortezv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-12-12', DATE '2001-12-12', DATE '2007-12-12', DATE '2014-12-12', 'docente.demo444@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02618602', 'ZOZIMO', 'DOMINGUEZ MORANTE', 'zdominguezm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-03-15', DATE '2004-03-15', DATE '2009-03-15', DATE '2019-03-15', 'docente.demo447@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'AUXILIAR', '02608620', 'MARINA', 'FERNANDEZ MIRANDA', 'mfernandezm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-06-18', DATE '2020-06-18', NULL, NULL, 'docente.demo450@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '17837039', 'LUIS CARLOS', 'GANOZA CHOZO', 'lganozac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-09-21', DATE '2007-09-21', DATE '2010-09-21', NULL, 'docente.demo453@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '07660493', 'JESUS RAFAEL', 'GUTARRA LUJAN', 'jgutarral@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2010-12-24', DATE '2010-12-24', DATE '2016-12-24', NULL, 'docente.demo456@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'AUXILIAR', '28288509', 'HENRY AQUILES', 'JORGE LEÓN', 'hjorgel@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-03-27', DATE '2019-03-27', NULL, NULL, 'docente.demo459@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '25435684', 'FELIPA LEONOR', 'LOPEZ MURILLO', 'flopezm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-06-03', DATE '2006-06-03', DATE '2010-06-03', NULL, 'docente.demo462@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02875726', 'SILVIA ELENA', 'MATICORENA CAMPOS', 'smaticorenac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-09-06', DATE '2000-09-06', DATE '2003-09-06', DATE '2010-09-06', 'docente.demo465@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02879587', 'JOSE MARTIN', 'MERINO MARCHAN', 'jmerinom@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-12-09', DATE '2003-12-09', DATE '2009-12-09', DATE '2019-12-09', 'docente.demo468@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '02876341', 'ALEJANDRO', 'MUÑINCO CORDOVA', 'amunincoc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2005-03-12', DATE '2005-03-12', DATE '2010-03-12', NULL, 'docente.demo471@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '03698058', 'OSCAR MARIO', 'OLIVA POICON', 'oolivap@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-06-15', DATE '1998-06-15', DATE '2002-06-15', DATE '2011-06-15', 'docente.demo474@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'AUXILIAR', '41894547', 'PABLO CESAR', 'PEÑA MARTINEZ', 'pcpenam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-09-18', DATE '2017-09-18', NULL, NULL, 'docente.demo477@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '07362282', 'VICTOR ISMAEL', 'PURIZACA ALDANA', 'vpurizacaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-12-21', DATE '2004-12-21', DATE '2010-12-21', DATE '2018-12-21', 'docente.demo480@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '02835325', 'JENNIFER IVONNE', 'REYES VIDAL', 'jreyesv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-03-24', DATE '2007-03-24', DATE '2012-03-24', NULL, 'docente.demo483@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '02803414', 'CAROL MAGGI', 'SAAVEDRA FRIAS', 'csaavedraf@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-06-27', DATE '2010-06-27', DATE '2014-06-27', NULL, 'docente.demo486@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '40524971', 'GIULIANA', 'SANTIAGO MORE', 'gsantiagom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-09-03', DATE '2013-09-03', DATE '2016-09-03', NULL, 'docente.demo489@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '02635941', 'INES TERESA', 'TISSIERES ORTIZ', 'itissiereso@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-12-06', DATE '2006-12-06', DATE '2012-12-06', NULL, 'docente.demo492@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'ASOCIADO', '19225241', 'ELAR NILTON', 'TORRES QUIROZ', 'etorresq@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-03-09', DATE '2009-03-09', DATE '2014-03-09', NULL, 'docente.demo495@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02635699', 'ROSA AMALIA', 'VILLAR VALLADARES', 'rvillarv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-06-12', DATE '2000-06-12', DATE '2004-06-12', DATE '2009-06-12', 'docente.demo498@unp.edu.pe'),
    ('Departamento Académico de Ciencias de la Comunicación', 'PRINCIPAL', '02780774', 'AURELIA', 'ZAVALA PALACIOS', 'azavalap@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2003-09-15', DATE '2003-09-15', DATE '2006-09-15', DATE '2014-09-15', 'docente.demo501@unp.edu.pe'),
    -- Facultad: Facultad de Derecho y Ciencias Políticas | Departamento: Departamento Académico de Derecho (14 docentes)
    ('Departamento Académico de Derecho', 'AUXILIAR', '02810382', 'BRENDA ROCIO', 'ALVARADO PAIVA', 'balvaradop@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-03-21', DATE '2019-03-21', NULL, NULL, 'docente.demo399@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'AUXILIAR', '40502811', 'ESTHELY ROSA', 'BAYONA CASTRO', 'ebayonac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-05-23', DATE '2016-05-23', NULL, NULL, 'docente.demo401@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'PRINCIPAL', '07869886', 'JUAN WILBER', 'CEBRIAN BARZOLA', 'jcebrianb@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-07-25', DATE '2004-07-25', DATE '2009-07-25', DATE '2017-07-25', 'docente.demo403@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '02839471', 'GRIMALDO SATURDINO', 'CHONG VASQUEZ', 'gchongv@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2009-09-27', DATE '2009-09-27', DATE '2012-09-27', NULL, 'docente.demo405@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '02656633', 'LUIS HERNAN', 'CRUZ VILCHEZ', 'lcruzv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-11-02', DATE '2011-11-02', DATE '2016-11-02', NULL, 'docente.demo407@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '16497112', 'JORGE EDUARDO', 'DIAZ CAMPOS', 'jdiazc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-01-04', DATE '2013-01-04', DATE '2016-01-04', NULL, 'docente.demo409@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'AUXILIAR', '45604748', 'TATIANA', 'HERRERA MENA', 'therreram@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2016-03-06', DATE '2016-03-06', NULL, NULL, 'docente.demo411@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '02664584', 'PEDRO GERMAN', 'LIZANA BOBADILLA', 'plizanab@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2007-05-08', DATE '2007-05-08', DATE '2010-05-08', NULL, 'docente.demo413@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'PRINCIPAL', '06679255', 'ROBERTO', 'PALACIOS MARQUEZ', 'rpalaciosm@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2005-07-10', DATE '2005-07-10', DATE '2010-07-10', DATE '2016-07-10', 'docente.demo415@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'AUXILIAR', '17815295', 'JORGE OMAR', 'SANTA MARIA MORILLO', 'jsantam@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2017-09-12', DATE '2017-09-12', NULL, NULL, 'docente.demo417@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '07616289', 'VALENTIN RODOLFO', 'SOTO LLERENA', 'vsotol@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2013-11-14', DATE '2013-11-14', DATE '2018-11-14', NULL, 'docente.demo419@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'AUXILIAR', '42233732', 'DEIVER', 'VILCHERREZ VILELA', 'deivervilcherrezv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-01-16', DATE '2016-01-16', NULL, NULL, 'docente.demo421@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'ASOCIADO', '02833282', 'ANDRES ERNESTO', 'VILLALTA PULACHE', 'aevillaltap@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2007-03-18', DATE '2007-03-18', DATE '2012-03-18', NULL, 'docente.demo423@unp.edu.pe'),
    ('Departamento Académico de Derecho', 'PRINCIPAL', '09344132', 'NAPOLEON', 'ZAPATA AVELLANEDA', 'nzapataa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-05-20', DATE '2004-05-20', DATE '2007-05-20', DATE '2016-05-20', 'docente.demo425@unp.edu.pe'),
    -- Facultad: Facultad de Derecho y Ciencias Políticas | Departamento: Departamento Académico de Ciencias Políticas (14 docentes)
    ('Departamento Académico de Ciencias Políticas', 'PRINCIPAL', '17863776', 'VICENTE EPIFANIO', 'ACOSTA IPARRAGUIRRE', 'vacostai@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '1999-02-20', DATE '1999-02-20', DATE '2003-02-20', DATE '2013-02-20', 'docente.demo398@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'AUXILIAR', '02757526', 'ARMANDO', 'AREVALO ZETA', 'aarevaloz@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-04-22', DATE '2020-04-22', NULL, NULL, 'docente.demo400@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'AUXILIAR', '40629656', 'RAUL ORLANDO', 'CASTRO QUINTANA', 'rcastroq@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-06-24', DATE '2017-06-24', NULL, NULL, 'docente.demo402@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'AUXILIAR', '41865571', 'GUILLERMO ENRIQUE', 'CEVALLOS LOPEZ', 'gcevallosl@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-08-26', DATE '2019-08-26', NULL, NULL, 'docente.demo404@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '02844992', 'JOSE ALBERTO', 'CHUMACERO MORALES', 'jchumacerom@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-10-01', DATE '2010-10-01', DATE '2014-10-01', NULL, 'docente.demo406@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '02792310', 'FIDENCIO FRANCISCO', 'CUNYA CELI', 'fcunyac@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2012-12-03', DATE '2012-12-03', DATE '2018-12-03', NULL, 'docente.demo408@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'PRINCIPAL', '03575721', 'SANTIAGO', 'HERRERA NAVARRO', 'sherreran@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2000-02-05', DATE '2000-02-05', DATE '2004-02-05', DATE '2012-02-05', 'docente.demo410@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'AUXILIAR', '18089736', 'MARCO ANTONIO', 'IYO VALDIVIA', 'miyov@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-04-07', DATE '2017-04-07', NULL, NULL, 'docente.demo412@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'PRINCIPAL', '02864956', 'JUAN CARLOS EDUARDO', 'NEGRO BALAREZO', 'jnegrob@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-06-09', DATE '2004-06-09', DATE '2008-06-09', DATE '2013-06-09', 'docente.demo414@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '03579030', 'JORGE HERNAN', 'RUIZ ARIAS', 'jruiza@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2010-08-11', DATE '2010-08-11', DATE '2016-08-11', NULL, 'docente.demo416@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '02873094', 'JACQUELINE', 'SARMIENTO ROJAS', 'jsarmientor@unp.edu.pe', 'Tiempo Parcial', 'Ley especial', DATE '2012-10-13', DATE '2012-10-13', DATE '2016-10-13', NULL, 'docente.demo418@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '05643768', 'JEESSIKHA', 'UBILLUS REYES', 'jubillusr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-12-15', DATE '2014-12-15', DATE '2020-12-15', NULL, 'docente.demo420@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'ASOCIADO', '02889274', 'OSCAR ENRIQUE', 'VILELA VARGAS', 'ovilelav@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-17', DATE '2006-02-17', DATE '2010-02-17', NULL, 'docente.demo422@unp.edu.pe'),
    ('Departamento Académico de Ciencias Políticas', 'PRINCIPAL', '02884340', 'LUIS ALBERTO', 'YAIPEN HIDALGO', 'lyaipenh@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2003-04-19', DATE '2003-04-19', DATE '2009-04-19', DATE '2017-04-19', 'docente.demo424@unp.edu.pe'),
    -- Facultad: Facultad de Economía | Departamento: Departamento Académico de Economía (30 docentes)
    ('Departamento Académico de Economía', 'PRINCIPAL', '02649543', 'HILDA', 'ALBURQUEQUE DE MASIAS', 'halburquequem@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2008-07-16', DATE '2008-07-16', DATE '2013-07-16', DATE '2019-07-16', 'docente.demo583@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02884178', 'LUCIO ALFONSO', 'ARANA SANCHEZ', 'laranas@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-08-17', DATE '1998-08-17', DATE '2004-08-17', DATE '2011-08-17', 'docente.demo584@unp.edu.pe'),
    ('Departamento Académico de Economía', 'ASOCIADO', '03882180', 'GRABIEL', 'ARELLANO MORAN', 'garellanom@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2009-09-18', DATE '2009-09-18', DATE '2012-09-18', NULL, 'docente.demo585@unp.edu.pe'),
    ('Departamento Académico de Economía', 'ASOCIADO', '02759098', 'JOSE CANDELARIO', 'BANCAYAN RUIZ', 'jbancayanr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2010-10-19', DATE '2010-10-19', DATE '2014-10-19', NULL, 'docente.demo586@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02782359', 'SEGUNDO ALEJANDRO', 'CALLE RUIZ', 'scaller@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-11-20', DATE '2001-11-20', DATE '2006-11-20', DATE '2016-11-20', 'docente.demo587@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02638864', 'MARTIN ANTONIO', 'CASTILLO AGURTO', 'mcastilloa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-12-21', DATE '2002-12-21', DATE '2008-12-21', DATE '2019-12-21', 'docente.demo588@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02666253', 'ELIAS SAUD', 'CASTILLO CORDOVA', 'ecastilloc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2003-01-22', DATE '2003-01-22', DATE '2006-01-22', DATE '2011-01-22', 'docente.demo589@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '41482116', 'EFRAÍN RICARDO', 'CHUECAS WONG', 'echuecasw@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-02-23', DATE '2020-02-23', NULL, NULL, 'docente.demo590@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02606820', 'CARLOS SEVERO', 'CORDOVA CALLE', 'ccordovac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-03-24', DATE '2005-03-24', DATE '2010-03-24', DATE '2017-03-24', 'docente.demo591@unp.edu.pe'),
    ('Departamento Académico de Economía', 'ASOCIADO', '02824433', 'OSCAR RENATO', 'CORNEJO ABAD', 'ocornejoa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-04-25', DATE '2006-04-25', DATE '2012-04-25', NULL, 'docente.demo592@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02628499', 'TEODULO HUMBERTO', 'CORREA CANOVA', 'tcorreac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-05-26', DATE '2007-05-26', DATE '2010-05-26', DATE '2019-05-26', 'docente.demo593@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '02745096', 'MOISES GERMAN', 'DOMINGUEZ MORANTE', 'mdominguezm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-06-27', DATE '2019-06-27', NULL, NULL, 'docente.demo594@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02683716', 'JORGE RICARDO', 'GONZALES CASTILLO', 'jgonzalesc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-07-01', DATE '1998-07-01', DATE '2003-07-01', DATE '2014-07-01', 'docente.demo595@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '44416668', 'GABRIELA DEL CISNE', 'GUANILO CASTILLO', 'gguaniloc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-08-02', DATE '2016-08-02', NULL, NULL, 'docente.demo596@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02783214', 'FEDERICO', 'GUERRERO NEYRA', 'fguerreron@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-09-03', DATE '2000-09-03', DATE '2003-09-03', DATE '2009-09-03', 'docente.demo597@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02667803', 'WILMER EDUARDO', 'LITANO BOZA', 'wlitanob@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2001-10-04', DATE '2001-10-04', DATE '2005-10-04', DATE '2012-10-04', 'docente.demo598@unp.edu.pe'),
    ('Departamento Académico de Economía', 'ASOCIADO', '02622503', 'WALTER EDUARDO', 'MERINO CARMEN', 'wmerinoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-11-05', DATE '2013-11-05', DATE '2018-11-05', NULL, 'docente.demo599@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02818706', 'LILIAN', 'NATHALS SOLIS', 'lnathalss@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-12-06', DATE '2003-12-06', DATE '2009-12-06', DATE '2018-12-06', 'docente.demo600@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02645829', 'JOSE LUIS', 'ORDINOLA BOYER', 'jordinolab@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2004-01-07', DATE '2004-01-07', DATE '2007-01-07', DATE '2017-01-07', 'docente.demo601@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '10530250', 'PABLO', 'RIJALBA PALACIOS', 'prijalbap@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-02-08', DATE '2005-02-08', DATE '2009-02-08', DATE '2020-02-08', 'docente.demo602@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02646598', 'JAIME', 'ROMERO ZAPATA', 'jromeroz@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-03-09', DATE '2006-03-09', DATE '2011-03-09', DATE '2016-03-09', 'docente.demo603@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02614177', 'JUAN FRANCISCO', 'SILVA JUAREZ', 'jsilvaj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-04-10', DATE '2007-04-10', DATE '2013-04-10', DATE '2019-04-10', 'docente.demo604@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02848587', 'LINA', 'TORRES RUIZ DE CASTILLA', 'ltorresr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-05-11', DATE '2008-05-11', DATE '2011-05-11', DATE '2018-05-11', 'docente.demo605@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '03692039', 'MANUEL ANTONIO', 'TRELLES VELASCO', 'mtrellesv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-06-12', DATE '2016-06-12', NULL, NULL, 'docente.demo606@unp.edu.pe'),
    ('Departamento Académico de Economía', 'ASOCIADO', '02876499', 'LOURDES', 'VALDIVIEZO CHIROQUE', 'lvaldiviezoc@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2011-07-13', DATE '2011-07-13', DATE '2016-07-13', NULL, 'docente.demo607@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '02862986', 'LUIS', 'VARONA CASTILLO', 'lvaronac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-08-14', DATE '2018-08-14', NULL, NULL, 'docente.demo608@unp.edu.pe'),
    ('Departamento Académico de Economía', 'AUXILIAR', '02845300', 'DANTE', 'VILLALTA ROMERO', 'dvillaltar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-09-15', DATE '2019-09-15', NULL, NULL, 'docente.demo609@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02691423', 'FELIX', 'WONG CERVERA', 'fwongc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2002-10-16', DATE '2002-10-16', DATE '2006-10-16', DATE '2011-10-16', 'docente.demo610@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02630102', 'MARCO ANTONIO', 'ZAPATA BRICEÑO', 'mzapatab@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2003-11-17', DATE '2003-11-17', DATE '2008-11-17', DATE '2014-11-17', 'docente.demo611@unp.edu.pe'),
    ('Departamento Académico de Economía', 'PRINCIPAL', '02632829', 'ENRIQUE LUCIANO', 'ZAPATA REYES', 'ezapatar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-12-18', DATE '2004-12-18', DATE '2010-12-18', DATE '2017-12-18', 'docente.demo612@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Civil | Departamento: Departamento Académico de Ingeniería Civil (6 docentes)
    ('Departamento Académico de Ingeniería Civil', 'PRINCIPAL', '02801487', 'ADELA SOLEDAD', 'AUGUSTO VILCHEZ', 'aaugustov@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-07-07', DATE '2005-07-07', DATE '2010-07-07', DATE '2015-07-07', 'docente.demo547@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Civil', 'AUXILIAR', '41134971', 'DAVID NOEL', 'CHOQUEHUANCA ALONSO', 'dchoquehuancaa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-09-09', DATE '2019-09-09', NULL, NULL, 'docente.demo549@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Civil', 'PRINCIPAL', '236961', 'ZIVKO', 'GENCEL OPALIC', 'zgencelo@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-11-11', DATE '1998-11-11', DATE '2003-11-11', DATE '2012-11-11', 'docente.demo551@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Civil', 'PRINCIPAL', '16504688', 'AURELIO DEMOSTENES', 'MENDOZA MONTENEGRO', 'amendozam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2000-01-13', DATE '2000-01-13', DATE '2003-01-13', DATE '2014-01-13', 'docente.demo553@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Civil', 'AUXILIAR', '26723583', 'CARLOS JAVIER', 'SILVA CASTILLO', 'csilvac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-03-15', DATE '2020-03-15', NULL, NULL, 'docente.demo555@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Civil', 'PRINCIPAL', '03853680', 'ANTONIO', 'TIMANA FIESTAS', 'atimanaf@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-05-17', DATE '2004-05-17', DATE '2007-05-17', DATE '2015-05-17', 'docente.demo557@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Civil | Departamento: Departamento Académico de Ingeniería Sanitaria y Medio Ambiente (5 docentes)
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'PRINCIPAL', '16569459', 'CARMEN', 'CHILON MUÑOZ', 'cchilonm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-08-08', DATE '2006-08-08', DATE '2012-08-08', DATE '2018-08-08', 'docente.demo548@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'PRINCIPAL', '02794297', 'ROSARIO', 'CHUMACERO CORDOVA', 'rchumaceroc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-10-10', DATE '2008-10-10', DATE '2012-10-10', DATE '2020-10-10', 'docente.demo550@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'ASOCIADO', '03642471', 'MARIA JOSEFA DE LAS NIEVES', 'GUTIERREZ ADRIANZEN', 'mgutierreza@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-12-12', DATE '2006-12-12', DATE '2012-12-12', NULL, 'docente.demo552@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'AUXILIAR', '03590598', 'JUAN MANUEL', 'PEREZ BORRERO', 'jperezb@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-02-14', DATE '2019-02-14', NULL, NULL, 'docente.demo554@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Sanitaria y Medio Ambiente', 'AUXILIAR', '02866474', 'MIGUEL LENIN', 'TALLEDO COVEÑAS', 'mtalledoc@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2016-04-16', DATE '2016-04-16', NULL, NULL, 'docente.demo556@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Industrial | Departamento: Departamento Académico de Ingeniería Industrial (13 docentes)
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '02652655', 'MANUEL ANTONIO', 'ADRIANZEN DE LAMA', 'madrianzenl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-01-01', DATE '1998-01-01', DATE '2001-01-01', DATE '2006-01-01', 'docente.demo001@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '02876082', 'VICTOR HUGO', 'RAMIREZ ORDINOLA', 'vramirezo@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-05-14', DATE '2005-05-14', DATE '2008-05-14', DATE '2018-05-14', 'docente.demo041@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'AUXILIAR', '02849179', 'LUIS ARMANDO', 'SAAVEDRA YARLEQUE', 'lsaavedray@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-19', DATE '2016-10-19', NULL, NULL, 'docente.demo046@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'ASOCIADO', '02658064', 'RICARDO GERONIMO', 'SEMINARIO VASQUEZ', 'rseminariov@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-03-24', DATE '2005-03-24', DATE '2010-03-24', NULL, 'docente.demo051@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '03303253', 'HERMER ERNESTO', 'ALZAMORA ROMAN', 'halzamorar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-03-03', DATE '2000-03-03', DATE '2005-03-03', DATE '2012-03-03', 'docente.demo003@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '02680169', 'DANIEL ENRIQUE', 'CRUZ GRANDA', 'dcruzg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-01-13', DATE '1999-01-13', DATE '2002-01-13', DATE '2012-01-13', 'docente.demo013@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '03312748', 'CORINA', 'SANDOVAL MORALES', 'csandovalm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2001-12-21', DATE '2001-12-21', DATE '2007-12-21', DATE '2017-12-21', 'docente.demo048@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'AUXILIAR', '02872013', 'VICTOR ENRIQUE', 'ANTON ANTON', 'vantona@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-04-04', DATE '2019-04-04', NULL, NULL, 'docente.demo004@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '02876443', 'NELSON EDUARDO', 'FLORES VEGA', 'nfloresv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-07-19', DATE '2005-07-19', DATE '2010-07-19', DATE '2019-07-19', 'docente.demo019@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '03894345', 'JOSE FEDERICO', 'BAZAN CORREA', 'jbazanc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-05-05', DATE '2002-05-05', DATE '2005-05-05', DATE '2014-05-05', 'docente.demo005@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'PRINCIPAL', '02667267', 'NESTOR JAVIER', 'ZAPATA PALACIOS', 'nzapatap@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-07-01', DATE '2008-07-01', DATE '2013-07-01', DATE '2023-07-01', 'docente.demo055@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'ASOCIADO', '02600232', 'VICTOR ENRIQUE', 'CRISANTO PALACIOS', 'vcrisantop@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-12-12', DATE '2006-12-12', DATE '2012-12-12', NULL, 'docente.demo012@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Industrial', 'AUXILIAR', '02660549', 'JOSE RAFAEL', 'RAMOS CHUNGA', 'jramosc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-06-15', DATE '2017-06-15', NULL, NULL, 'docente.demo042@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Industrial | Departamento: Departamento Académico de Ingeniería Informática (23 docentes)
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02817835', 'PEDRO ANTONIO', 'CRIOLLO GONZALES', 'pcriollog@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-11-11', DATE '2008-11-11', DATE '2013-11-11', DATE '2021-11-11', 'docente.demo011@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02810146', 'ESTHER YOLANDA', 'LIZANA PUELLES', 'elizanap@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2005-07-04', DATE '2005-07-04', DATE '2010-07-04', NULL, 'docente.demo031@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '42627674', 'JONATHAN DAVID', 'NIMA RAMOS', 'jnimar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-12-09', DATE '2016-12-09', NULL, NULL, 'docente.demo036@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02606057', 'JORGE', 'ALVARADO TABACCHI', 'jalvaradot@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-02-02', DATE '2006-02-02', DATE '2010-02-02', NULL, 'jalvaradot@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '02867046', 'IVAN DANELGI', 'IMAN AGURTO', 'iimana@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-10-22', DATE '2017-10-22', NULL, NULL, 'docente.demo022@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '41446194', 'CESAR ARTURO', 'NIÑO CARMONA', 'cninoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-01-10', DATE '2011-01-10', DATE '2014-01-10', NULL, 'docente.demo037@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '08195765', 'ROBERTO', 'SALAZAR RIOS', 'rsalazarr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-11-20', DATE '2011-11-20', DATE '2016-11-20', NULL, 'docente.demo047@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '42813466', 'CESAR', 'SILVA MORE', 'csilvam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-04-25', DATE '2017-04-25', NULL, NULL, 'docente.demo052@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02671635', 'LUCIANO', 'CASTILLO TORRES', 'lcastillot@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-08-08', DATE '2005-08-08', DATE '2011-08-08', DATE '2016-08-08', 'docente.demo008@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02775932', 'HECTOR WILMER', 'FIESTAS BANCAYAN', 'hfiestasb@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-06-18', DATE '2004-06-18', DATE '2008-06-18', DATE '2016-06-18', 'docente.demo018@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02802701', 'CARMEN LUCILA', 'INFANTE SAAVEDRA', 'cinfantes@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '1998-11-23', DATE '1998-11-23', DATE '2003-11-23', DATE '2009-11-23', 'docente.demo023@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '03691805', 'HOOWER AUGUSTO', 'PUICON ZAPATA', 'hpuiconz@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-02-11', DATE '2018-02-11', NULL, NULL, 'docente.demo038@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02638182', 'OSCAR LUIS', 'REYES GONZALES', 'oreyesg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-07-16', DATE '2007-07-16', DATE '2012-07-16', NULL, 'docente.demo043@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02624196', 'CARLOS ENRIQUE MARIANO', 'COELLO OBALLE', 'ccoelloo@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-09-09', DATE '2013-09-09', DATE '2016-09-09', NULL, 'docente.demo009@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02804991', 'FRANCISCO JAVIER', 'CRUZ VILCHEZ', 'fcruzv@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2000-02-14', DATE '2000-02-14', DATE '2004-02-14', DATE '2015-02-14', 'docente.demo014@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '40682528', 'ROLANDO ELIAS', 'IPANAQUE SILVA', 'ripanaques@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-12-24', DATE '2019-12-24', NULL, NULL, 'docente.demo024@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02887733', 'ARTURO', 'SANDOVAL RIVERA', 'asandovalr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-01-22', DATE '2013-01-22', DATE '2016-01-22', NULL, 'docente.demo049@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02715290', 'REUCHER ANDRES', 'CORREA MOROCHO', 'rcorream@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-10-10', DATE '2007-10-10', DATE '2011-10-10', DATE '2018-10-10', 'docente.demo010@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02635949', 'WILFREDO', 'CRUZ YARLEQUE', 'wcruzy@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2009-03-15', DATE '2009-03-15', DATE '2014-03-15', NULL, 'docente.demo015@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02668535', 'MARTIN EDUARDO', 'HERRERA LOZADA', 'mherreral@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2014-08-20', DATE '2014-08-20', DATE '2020-08-20', NULL, 'docente.demo020@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'ASOCIADO', '02792435', 'CARMEN ZULEMA', 'QUITO RODRIGUEZ', 'cquitor@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-04-13', DATE '2014-04-13', DATE '2020-04-13', NULL, 'docente.demo040@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'AUXILIAR', '42867712', 'MOISES DAVID', 'SAAVEDRA ARANGO', 'msaavedraa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-09-18', DATE '2020-09-18', NULL, NULL, 'docente.demo045@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Informática', 'PRINCIPAL', '02786563', 'JORGE LUIS', 'SANDOVAL RIVERA', 'jsandovalr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-02-23', DATE '2003-02-23', DATE '2007-02-23', DATE '2012-02-23', 'docente.demo050@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Industrial | Departamento: Departamento Académico de Agroindustria e Industrias Alimentarias (7 docentes)
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'AUXILIAR', '42400975', 'GRETTEL LIZBETH', 'DIOS CASTRO', 'gdiosc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-05-17', DATE '2017-05-17', NULL, NULL, 'docente.demo017@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'PRINCIPAL', '07557252', 'ALFREDO LAZARO', 'LUDEÑA GUTIERREZ', 'aludenag@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-08-05', DATE '2007-08-05', DATE '2013-08-05', DATE '2021-08-05', 'docente.demo032@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'ASOCIADO', '03577113', 'JORGE FLORENTINO', 'MA SAN ZAPATA', 'jmas@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2007-09-06', DATE '2007-09-06', DATE '2010-09-06', NULL, 'docente.demo033@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'AUXILIAR', '42606022', 'SMITH', 'TIMANA ROJAS', 'stimanar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-05-26', DATE '2018-05-26', NULL, NULL, 'docente.demo053@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'AUXILIAR', '16410239', 'ALEJANDRO ANTONIO', 'LAZO SILVA', 'alazos@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-05-02', DATE '2019-05-02', NULL, NULL, 'docente.demo029@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'PRINCIPAL', '07033069', 'JUAN IGNACIO', 'QUISPE NEYRA', 'jquispen@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-03-12', DATE '2003-03-12', DATE '2008-03-12', DATE '2016-03-12', 'docente.demo039@unp.edu.pe'),
    ('Departamento Académico de Agroindustria e Industrias Alimentarias', 'AUXILIAR', '02897931', 'RUBEN ALEXANDER', 'MORE VALENCIA', 'rmorev@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-11-08', DATE '2020-11-08', NULL, NULL, 'docente.demo035@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Industrial | Departamento: Departamento Académico de Investigación de Operaciones (5 docentes)
    ('Departamento Académico de Investigación de Operaciones', 'PRINCIPAL', '27681723', 'PABLO', 'DELGADO DIAZ', 'pdelgadod@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-04-16', DATE '2002-04-16', DATE '2008-04-16', DATE '2014-04-16', 'docente.demo016@unp.edu.pe'),
    ('Departamento Académico de Investigación de Operaciones', 'PRINCIPAL', '02617379', 'JULIO CESAR', 'JIMENEZ CHAVESTA', 'jjimenezc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-02-26', DATE '2001-02-26', DATE '2005-02-26', DATE '2014-02-26', 'docente.demo026@unp.edu.pe'),
    ('Departamento Académico de Investigación de Operaciones', 'PRINCIPAL', '02784611', 'NESTOR MANUEL', 'CASTILLO BURGOS', 'ncastillob@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-07-07', DATE '2004-07-07', DATE '2009-07-07', DATE '2020-07-07', 'docente.demo007@unp.edu.pe'),
    ('Departamento Académico de Investigación de Operaciones', 'ASOCIADO', '02854952', 'LUCIANA MERCEDES', 'TORRES LUDEÑA', 'ltorresl@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-06-27', DATE '2008-06-27', DATE '2012-06-27', NULL, 'docente.demo054@unp.edu.pe'),
    ('Departamento Académico de Investigación de Operaciones', 'PRINCIPAL', '02688266', 'TEOBALDO', 'LEON GARCIA', 'tleong@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2005-06-03', DATE '2005-06-03', DATE '2009-06-03', DATE '2015-06-03', 'docente.demo030@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Industrial | Departamento: Departamento Académico de Ingeniería Mecatrónica (7 docentes)
    ('Departamento Académico de Ingeniería Mecatrónica', 'ASOCIADO', '18066945', 'LUIS ALBERTO', 'CALDERON PINEDO', 'lcalderonp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-06-06', DATE '2010-06-06', DATE '2014-06-06', NULL, 'docente.demo006@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'ASOCIADO', '02881683', 'MANNOLIO', 'HUACCHILLO CALLE', 'mhuacchilloc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2005-09-21', DATE '2005-09-21', DATE '2008-09-21', NULL, 'docente.demo021@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'PRINCIPAL', '02645404', 'JOSE', 'JULIAN IPANAQUE', 'jjuliani@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-03-27', DATE '2002-03-27', DATE '2007-03-27', DATE '2017-03-27', 'docente.demo027@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'PRINCIPAL', '03647267', 'ROXANI', 'KEEWONG ZAPATA', 'rkeewongz@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-04-01', DATE '2003-04-01', DATE '2009-04-01', DATE '2020-04-01', 'docente.demo028@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'ASOCIADO', '02858742', 'FERNANDO', 'MADRID GUEVARA', 'fmadridg@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-10-07', DATE '2008-10-07', DATE '2012-10-07', NULL, 'docente.demo034@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'PRINCIPAL', '02650156', 'DUBERT', 'REYES VASQUEZ', 'dreyesv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-08-17', DATE '2008-08-17', DATE '2014-08-17', DATE '2020-08-17', 'docente.demo044@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Mecatrónica', 'PRINCIPAL', '02655464', 'MIGUEL', 'JIMENEZ CARRION', 'mjimenezc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-01-25', DATE '2000-01-25', DATE '2003-01-25', DATE '2011-01-25', 'docente.demo025@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería de Minas | Departamento: Departamento Académico de Ingeniería de Minas (12 docentes)
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '02883627', 'GABRIEL', 'ALARCON MELGAR', 'galarconm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-05-17', DATE '2008-05-17', DATE '2011-05-17', DATE '2020-05-17', 'docente.demo341@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '07556400', 'WILMER', 'AREVALO NIMA', 'warevalon@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-10-22', DATE '2002-10-22', DATE '2006-10-22', DATE '2013-10-22', 'docente.demo346@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '18175726', 'ROYVELI', 'CARHUACHIN GUTIERREZ', 'rcarhuaching@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-03-27', DATE '2007-03-27', DATE '2012-03-27', DATE '2017-03-27', 'docente.demo351@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'ASOCIADO', '03385887', 'ARTURO', 'CORDOVA AGUILAR', 'acordovaa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2010-08-05', DATE '2010-08-05', DATE '2016-08-05', NULL, 'docente.demo356@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'ASOCIADO', '18132280', 'RAUL', 'IZQUIERDO GONZALEZ', 'rizquierdog@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-01-10', DATE '2005-01-10', DATE '2008-01-10', NULL, 'docente.demo361@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '17875956', 'SUSANA ESTHER', 'MORALES CABEZA', 'smoralesc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2000-06-15', DATE '2000-06-15', DATE '2004-06-15', DATE '2010-06-15', 'docente.demo366@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'AUXILIAR', '03898244', 'MARIA DEL ROSARIO', 'RAMOS ABAD', 'mramosa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-11-20', DATE '2016-11-20', NULL, NULL, 'docente.demo371@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '02680313', 'JOSE RAUL', 'RODRIGUEZ LICHTENHELDT', 'jrodriguezl@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-04-25', DATE '1999-04-25', DATE '2005-04-25', DATE '2014-04-25', 'docente.demo376@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '00218733', 'EDUARDO AMALFI', 'SALAZAR CASTILLO', 'esalazarc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-09-03', DATE '2004-09-03', DATE '2007-09-03', DATE '2014-09-03', 'docente.demo381@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '17844935', 'GLICERIO', 'TAYPE QUINTANILLA', 'gtaypeq@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-02-08', DATE '1998-02-08', DATE '2002-02-08', DATE '2007-02-08', 'docente.demo386@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '03497274', 'WALTER', 'UMERES RIVEROS', 'wumeresr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-07-13', DATE '2003-07-13', DATE '2008-07-13', DATE '2018-07-13', 'docente.demo391@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Minas', 'PRINCIPAL', '02618115', 'ORLANDO BARTOLOME', 'ZAPATA COLOMA', 'ozapatac@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2008-12-18', DATE '2008-12-18', DATE '2014-12-18', DATE '2022-12-18', 'docente.demo396@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería de Minas | Departamento: Departamento Académico de Ingeniería de Petróleo (12 docentes)
    ('Departamento Académico de Ingeniería de Petróleo', 'ASOCIADO', '02890638', 'MIGUEL ANGEL', 'ALBURQUEQUE VELASCO', 'malburquequev@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2006-06-18', DATE '2006-06-18', DATE '2010-06-18', NULL, 'docente.demo342@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'AUXILIAR', '03898812', 'JULIO PEDRO', 'ATOCHE CORNEJO', 'jatochec@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-11-23', DATE '2017-11-23', NULL, NULL, 'docente.demo347@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'PRINCIPAL', '02619950', 'DANTE JESUS', 'CASTRO CORONADO', 'dcastroc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-04-01', DATE '2008-04-01', DATE '2014-04-01', DATE '2020-04-01', 'docente.demo352@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'PRINCIPAL', '02665861', 'JUAN FRANCISCO', 'CRUZ GUTIERREZ', 'jcruzg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-09-06', DATE '2002-09-06', DATE '2005-09-06', DATE '2016-09-06', 'docente.demo357@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'ASOCIADO', '02861651', 'ANIBAL HERACLITO', 'LLACZA BARRERA', 'allaczab@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-02-11', DATE '2006-02-11', DATE '2010-02-11', NULL, 'docente.demo362@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'PRINCIPAL', '02845289', 'JUAN FRANCISCO', 'MOREANO SEGOVIA', 'jmoreanos@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-07-16', DATE '2001-07-16', DATE '2006-07-16', DATE '2013-07-16', 'docente.demo367@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'AUXILIAR', '40404196', 'RONALD ROGGERS', 'RAMOS MORAN', 'rramosm@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-12-21', DATE '2017-12-21', NULL, NULL, 'docente.demo372@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'AUXILIAR', '18142675', 'LENIN OMAR', 'RUESTA VALENCIA', 'lruestav@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-05-26', DATE '2017-05-26', NULL, NULL, 'docente.demo377@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'PRINCIPAL', '02621831', 'WILSON GERONIMO', 'SANCARRANCO CORDOVA', 'wsancarrancoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-10-04', DATE '2005-10-04', DATE '2009-10-04', DATE '2017-10-04', 'docente.demo382@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'PRINCIPAL', '02604700', 'BALDEMAR', 'TENE FARFAN', 'btenef@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-03-09', DATE '1999-03-09', DATE '2004-03-09', DATE '2010-03-09', 'docente.demo387@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'AUXILIAR', '42427711', 'ALEXIS MANUEL', 'VALDIVIEZO CHAPOÑÁN', 'avaldiviezoc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-08-14', DATE '2017-08-14', NULL, NULL, 'docente.demo392@unp.edu.pe'),
    ('Departamento Académico de Ingeniería de Petróleo', 'ASOCIADO', '02825301', 'MARTÍN ROBERTO', 'ZETA FLORES', 'mzetaf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-01-19', DATE '2011-01-19', DATE '2014-01-19', NULL, 'docente.demo397@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería de Minas | Departamento: Departamento Académico de Ingeniería Geológica (11 docentes)
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '18100669', 'OSCAR ANTONIO', 'ALIAGA FLORES', 'oaliagaf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-07-19', DATE '1999-07-19', DATE '2004-07-19', DATE '2015-07-19', 'docente.demo343@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'AUXILIAR', '03896006', 'RICARDO FRANCISCO', 'AYALA ORIHUELA', 'rayalao@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2018-12-24', DATE '2018-12-24', NULL, NULL, 'docente.demo348@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '02800492', 'JOSE HALBERT', 'CHANG VALDIVIEZO', 'jchangv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-05-02', DATE '1998-05-02', DATE '2001-05-02', DATE '2008-05-02', 'docente.demo353@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'AUXILIAR', '05643630', 'ALEX ENRICO', 'DE LA CRUZ PRADO', 'adelacruzp@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-10-07', DATE '2018-10-07', NULL, NULL, 'docente.demo358@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'ASOCIADO', '02863680', 'CARLOS IVAN', 'MARCHENA TORRES', 'cmarchenat@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-03-12', DATE '2007-03-12', DATE '2012-03-12', NULL, 'docente.demo363@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '02615566', 'FRANCISCO NOE', 'OJEDA CERRO', 'fojedac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-08-17', DATE '2002-08-17', DATE '2008-08-17', DATE '2016-08-17', 'docente.demo368@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'AUXILIAR', '46082474', 'CESAR AUGUSTO', 'REYES ALVARADO', 'creyesa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-01-22', DATE '2018-01-22', NULL, NULL, 'docente.demo373@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '02816455', 'VICENTE SEGUNDO', 'RUIZ JACINTO', 'vruizj@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2001-06-27', DATE '2001-06-27', DATE '2005-06-27', DATE '2016-06-27', 'docente.demo378@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'ASOCIADO', '45547035', 'JONATHAN WILSON', 'SANCARRANCO ESTELA', 'jsancarrancoe@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-11-05', DATE '2007-11-05', DATE '2012-11-05', NULL, 'docente.demo383@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '02655365', 'GUIDO ROGER', 'TICONA OLARTE', 'gticonao@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-04-10', DATE '2000-04-10', DATE '2006-04-10', DATE '2013-04-10', 'docente.demo388@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Geológica', 'PRINCIPAL', '02601438', 'ALEJANDRO', 'VASQUEZ ARRIETA', 'avasqueza@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-09-15', DATE '2005-09-15', DATE '2008-09-15', DATE '2013-09-15', 'docente.demo393@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería de Minas | Departamento: Departamento Académico de Ingeniería Química (11 docentes)
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '03835865', 'JUAN CARLOS', 'ALIAGA RODRIGUEZ', 'jaliagar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-08-20', DATE '2008-08-20', DATE '2014-08-20', NULL, 'docente.demo344@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '17808644', 'SEGUNDO JUAN', 'CABALLERO CARDENAS', 'scaballeroc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-01-25', DATE '2013-01-25', DATE '2016-01-25', NULL, 'docente.demo349@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '06799757', 'JOSE CARLOS ALEJANDRO', 'COBEÑA URBINA', 'jcobenau@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-06-03', DATE '2008-06-03', DATE '2012-06-03', NULL, 'docente.demo354@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'PRINCIPAL', '07389587', 'HECTOR', 'FELIX MENDOZA', 'hfelixm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-11-08', DATE '2004-11-08', DATE '2009-11-08', DATE '2015-11-08', 'docente.demo359@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '03896702', 'GREGORIO', 'MECHATO QUINTANA', 'gmechatoq@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-04-13', DATE '2008-04-13', DATE '2014-04-13', NULL, 'docente.demo364@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '03848086', 'AQUILES DOMINGO', 'PORTAL TAFUR', 'aportalt@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-09-18', DATE '2013-09-18', DATE '2016-09-18', NULL, 'docente.demo369@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'PRINCIPAL', '02653616', 'CESAR AUGUSTO', 'REYES PEÑA', 'creyesp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-02-23', DATE '2008-02-23', DATE '2012-02-23', DATE '2019-02-23', 'docente.demo374@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'PRINCIPAL', '02639786', 'GRIMALDO EDMUNDO', 'SAAVEDRA FRIAS', 'gsaavedraf@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2002-07-01', DATE '2002-07-01', DATE '2007-07-01', DATE '2012-07-01', 'docente.demo379@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'PRINCIPAL', '02849293', 'EDINSON JESUS', 'SANCHEZ VELASQUEZ', 'esanchezv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-12-06', DATE '2007-12-06', DATE '2013-12-06', DATE '2023-12-06', 'docente.demo384@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'ASOCIADO', '03825196', 'PEDRO BIENVENIDO', 'TIMANA JARAMILLO', 'ptimanaj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2013-05-11', DATE '2013-05-11', DATE '2016-05-11', NULL, 'docente.demo389@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Química', 'PRINCIPAL', '03579557', 'JOSE LUIS', 'VEGA FARFAN', 'jvegaf@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-10-16', DATE '2006-10-16', DATE '2010-10-16', DATE '2016-10-16', 'docente.demo394@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería de Minas | Departamento: Departamento Académico de Ingeniería Ambiental y Seguridad Industrial (11 docentes)
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'PRINCIPAL', '18118738', 'ELMER RONALD', 'ARENAS RIOS', 'earenasr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-09-21', DATE '2001-09-21', DATE '2004-09-21', DATE '2010-09-21', 'docente.demo345@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'ASOCIADO', '02862981', 'CARLOS ALBERTO', 'CALLE GUTIERREZ', 'ccalleg@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2014-02-26', DATE '2014-02-26', DATE '2018-02-26', NULL, 'docente.demo350@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'ASOCIADO', '02881733', 'RUTH AIDA', 'CONCHA VELARDE', 'rconchav@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2009-07-04', DATE '2009-07-04', DATE '2014-07-04', NULL, 'docente.demo355@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'PRINCIPAL', '18882856', 'ALFREDO', 'FERNANDEZ REYES', 'afernandezr@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2005-12-09', DATE '2005-12-09', DATE '2011-12-09', DATE '2018-12-09', 'docente.demo360@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'AUXILIAR', '02690077', 'JORGE FELIPE', 'MEDINA RUESTA', 'jmedinar@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-05-14', DATE '2020-05-14', NULL, NULL, 'docente.demo365@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'ASOCIADO', '03674546', 'ELVIS ERYCK', 'RAMIREZ RIVERA', 'eramirezr@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2014-10-19', DATE '2014-10-19', DATE '2018-10-19', NULL, 'docente.demo370@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'AUXILIAR', '41892402', 'PEDRO MANUEL', 'RIVERA CALLE', 'priverac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-03-24', DATE '2020-03-24', NULL, NULL, 'docente.demo375@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'PRINCIPAL', '02621920', 'LUIS GERARDO', 'SAAVEDRA FRIAS', 'lsaavedraf@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2003-08-02', DATE '2003-08-02', DATE '2009-08-02', DATE '2015-08-02', 'docente.demo380@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'PRINCIPAL', '03893887', 'JUAN CARLOS IGNACIO', 'TANTARUNA OCSAS', 'jtantarunao@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2008-01-07', DATE '2008-01-07', DATE '2011-01-07', DATE '2022-01-07', 'docente.demo385@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'PRINCIPAL', '02890025', 'RENATO FELIPE', 'UMERES CACERES', 'rumeresc@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2002-06-12', DATE '2002-06-12', DATE '2006-06-12', DATE '2015-06-12', 'docente.demo390@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Ambiental y Seguridad Industrial', 'ASOCIADO', '03825102', 'MIQUEAS DANIEL', 'VELASQUEZ VARELA', 'mvelasquezv@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2009-11-17', DATE '2009-11-17', DATE '2014-11-17', NULL, 'docente.demo395@unp.edu.pe'),
    -- Facultad: Facultad de Ingeniería Pesquera | Departamento: Departamento Académico de Ingeniería Pesquera (22 docentes)
    ('Departamento Académico de Ingeniería Pesquera', 'ASOCIADO', '02786051', 'SEGUNDO TOMAS', 'ALBINES SALAZAR', 'salbiness@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2009-09-12', DATE '2009-09-12', DATE '2012-09-12', NULL, 'docente.demo525@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'AUXILIAR', '40223526', 'LEONARDO ALFREDO', 'ALVA CAMPOS', 'lalvac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2016-10-13', DATE '2016-10-13', NULL, NULL, 'docente.demo526@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'ASOCIADO', '02631139', 'JORGE ALBERTO', 'CHUNGA CARMEN', 'jchungac@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2011-11-14', DATE '2011-11-14', DATE '2016-11-14', NULL, 'docente.demo527@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02725735', 'RODOLFO', 'GARCIA MARTINEZ', 'rgarciam@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-12-15', DATE '2008-12-15', DATE '2014-12-15', DATE '2021-12-15', 'docente.demo528@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'ASOCIADO', '02881494', 'FIDEL', 'GONZALES MECHATO', 'fgonzalesm@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2013-01-16', DATE '2013-01-16', DATE '2016-01-16', NULL, 'docente.demo529@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02621640', 'JUAN NEPOMUCENO', 'JIMENEZ BELLASMIL', 'jjimenezb@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '1999-02-17', DATE '1999-02-17', DATE '2003-02-17', DATE '2012-02-17', 'docente.demo530@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '03624708', 'MARIA', 'JIMENEZ DE BENITES', 'mjimenezb@unp.edu.pe', 'Tiempo Parcial', 'Concurso público de méritos', DATE '2000-03-18', DATE '2000-03-18', DATE '2005-03-18', DATE '2015-03-18', 'docente.demo531@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02630067', 'VICTOR HUGO', 'JUAREZ PEÑA', 'vjuarezp@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-04-19', DATE '2001-04-19', DATE '2007-04-19', DATE '2018-04-19', 'docente.demo532@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02828903', 'JUAN ALBERTO', 'JULCAHUANGA DOMINGUEZ', 'jjulcahuangad@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-05-20', DATE '2002-05-20', DATE '2005-05-20', DATE '2010-05-20', 'docente.demo533@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02883821', 'JOSE', 'LACHIRA COVEÑAS', 'jlachirac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-06-21', DATE '2003-06-21', DATE '2007-06-21', DATE '2013-06-21', 'docente.demo534@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02638978', 'WILLIAM RICARDO', 'LEON VILLAVICENCIO', 'wleonv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2004-07-22', DATE '2004-07-22', DATE '2009-07-22', DATE '2016-07-22', 'docente.demo535@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '03461047', 'HUALTER', 'LEYTON MASIAS', 'hleytonm@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2005-08-23', DATE '2005-08-23', DATE '2011-08-23', DATE '2019-08-23', 'docente.demo536@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'AUXILIAR', '02788705', 'BERNARDINO', 'LOPEZ IBAÑEZ', 'blopezi@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2017-09-24', DATE '2017-09-24', NULL, NULL, 'docente.demo537@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02781441', 'RICARDO OCTAVIO', 'MONTERO GOMEZ', 'rmonterog@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-10-25', DATE '2007-10-25', DATE '2011-10-25', DATE '2021-10-25', 'docente.demo538@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02611651', 'JOSE DEL CARMEN', 'PAICO CHERO', 'jpaicoc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-11-26', DATE '2008-11-26', DATE '2013-11-26', DATE '2024-11-26', 'docente.demo539@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'ASOCIADO', '03696351', 'MANUEL DOMINGO', 'QUEREVALU TUME', 'mquerevalut@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2014-12-27', DATE '2014-12-27', DATE '2020-12-27', NULL, 'docente.demo540@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02812933', 'EDGARDO DAVID', 'QUINDE RENTERIA', 'equinder@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1999-01-01', DATE '1999-01-01', DATE '2002-01-01', DATE '2008-01-01', 'docente.demo541@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02660548', 'CESAR AUGUSTO', 'RAMOS CHUNGA', 'cramosc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2000-02-02', DATE '2000-02-02', DATE '2004-02-02', DATE '2011-02-02', 'docente.demo542@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'AUXILIAR', '02820642', 'ANTÍA', 'RANGEL VEGA', 'arangelv@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-03-03', DATE '2018-03-03', NULL, NULL, 'docente.demo543@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02645112', 'MAXIMO', 'SANDOVAL CRUZ', 'msandovalc@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-04-04', DATE '2002-04-04', DATE '2008-04-04', DATE '2017-04-04', 'docente.demo544@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '03494013', 'JUAN MANUEL', 'TUME RUIZ', 'jtumer@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2003-05-05', DATE '2003-05-05', DATE '2006-05-05', DATE '2016-05-05', 'docente.demo545@unp.edu.pe'),
    ('Departamento Académico de Ingeniería Pesquera', 'PRINCIPAL', '02657385', 'OSCAR ARMANDO', 'VASQUEZ RAMOS', 'ovasquezr@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-06-06', DATE '2004-06-06', DATE '2008-06-06', DATE '2019-06-06', 'docente.demo546@unp.edu.pe'),
    -- Facultad: Facultad de Zootecnia | Departamento: Departamento Académico de Producción Animal (11 docentes)
    ('Departamento Académico de Producción Animal', 'ASOCIADO', '02680353', 'JOSE ALBERTO', 'ATTO MENDIVES', 'jattom@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-11-17', DATE '2007-11-17', DATE '2012-11-17', NULL, 'docente.demo503@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '02652022', 'MANUEL ALEJANDRO', 'CALLE ALTUNA', 'mcallea@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-01-19', DATE '2007-01-19', DATE '2010-01-19', DATE '2015-01-19', 'docente.demo505@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '17530074', 'HABACUC SEGUNDO', 'CELIS ANTICONA', 'hcelisa@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '1998-03-21', DATE '1998-03-21', DATE '2003-03-21', DATE '2010-03-21', 'docente.demo507@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'AUXILIAR', '26704762', 'ROSMERY', 'CRUZ CERNA', 'rcruzc@unp.edu.pe', 'Tiempo Completo', 'Ley especial', DATE '2019-05-23', DATE '2019-05-23', NULL, NULL, 'docente.demo509@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '16681228', 'ROSARIO NELLY', 'ELERA OJEDA DE GUERRA', 'relerao@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2002-07-25', DATE '2002-07-25', DATE '2007-07-25', DATE '2018-07-25', 'docente.demo511@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '03563302', 'ADRIAN WILFREDO', 'GUZMAN ZEGARRA', 'aguzmanz@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2004-09-27', DATE '2004-09-27', DATE '2007-09-27', DATE '2013-09-27', 'docente.demo513@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '16466000', 'VICENTE LUIS', 'PAREDES MURO', 'vparedesm@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2006-11-02', DATE '2006-11-02', DATE '2011-11-02', DATE '2019-11-02', 'docente.demo515@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'ASOCIADO', '02780393', 'JORGE EDUARDO MARIA', 'REYES OTERO', 'jreyeso@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2011-01-04', DATE '2011-01-04', DATE '2014-01-04', NULL, 'docente.demo517@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'ASOCIADO', '26952199', 'JUAN SANTIAGO', 'SANCHEZ ACOSTA', 'jsancheza@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2013-03-06', DATE '2013-03-06', DATE '2018-03-06', NULL, 'docente.demo519@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'PRINCIPAL', '16406728', 'FRANCISCO', 'TAKAYAMA CIEZA', 'ftakayamac@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2001-05-08', DATE '2001-05-08', DATE '2004-05-08', DATE '2011-05-08', 'docente.demo521@unp.edu.pe'),
    ('Departamento Académico de Producción Animal', 'ASOCIADO', '02600742', 'NAPOLEON ENRIQUE', 'TEJADA SALAZAR', 'ntejadas@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2007-07-10', DATE '2007-07-10', DATE '2012-07-10', NULL, 'docente.demo523@unp.edu.pe'),
    -- Facultad: Facultad de Zootecnia | Departamento: Departamento Académico de Salud Animal (12 docentes)
    ('Departamento Académico de Salud Animal', 'ASOCIADO', '17526995', 'FERNANDO AMADO', 'ACOSTA RUESTA', 'facostar@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2006-10-16', DATE '2006-10-16', DATE '2010-10-16', NULL, 'docente.demo502@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'AUXILIAR', '40147862', 'JENNY JANET', 'BAYONA MATHEUS', 'jbayonam@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-12-18', DATE '2019-12-18', NULL, NULL, 'docente.demo504@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'PRINCIPAL', '02843178', 'VICTOR CRUZ', 'CARRASCO PEÑA', 'vcarrascop@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2008-02-20', DATE '2008-02-20', DATE '2012-02-20', DATE '2018-02-20', 'docente.demo506@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'AUXILIAR', '42416660', 'GRACIELA ISABEL', 'CHOQUEHUANCA ALONSO', 'gchoquehuancaa@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2018-04-22', DATE '2018-04-22', NULL, NULL, 'docente.demo508@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'AUXILIAR', '02897217', 'JOEL', 'DOMINGUEZ CORDOVA', 'jdominguezc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2020-06-24', DATE '2020-06-24', NULL, NULL, 'docente.demo510@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'PRINCIPAL', '16636603', 'MARCO SERGIO', 'GUERRA DELGADO', 'mguerrad@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2003-08-26', DATE '2003-08-26', DATE '2009-08-26', DATE '2014-08-26', 'docente.demo512@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'ASOCIADO', '16449910', 'JULIO WILFREDO', 'PALACIOS VILELA', 'jpalaciosv@unp.edu.pe', 'Dedicación Exclusiva', 'Ley especial', DATE '2008-10-01', DATE '2008-10-01', DATE '2012-10-01', NULL, 'docente.demo514@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'AUXILIAR', '02880404', 'ESTEBAN FELIPE', 'PINAO JIMENEZ', 'epinaoj@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2016-12-03', DATE '2016-12-03', NULL, NULL, 'docente.demo516@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'ASOCIADO', '02652314', 'LUCIANO', 'RONDOY INFANTE', 'lrondoyi@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2012-02-05', DATE '2012-02-05', DATE '2016-02-05', NULL, 'docente.demo518@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'ASOCIADO', '16480862', 'SONIA ISABEL', 'SANCHEZ SANCHEZ', 'ssanchezs@unp.edu.pe', 'Dedicación Exclusiva', 'Concurso público de méritos', DATE '2014-04-07', DATE '2014-04-07', DATE '2020-04-07', NULL, 'docente.demo520@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'PRINCIPAL', '26703637', 'JOAQUIN MARTIN', 'TANTALEAN ODAR', 'jtantaleano@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2002-06-09', DATE '2002-06-09', DATE '2006-06-09', DATE '2014-06-09', 'docente.demo522@unp.edu.pe'),
    ('Departamento Académico de Salud Animal', 'AUXILIAR', '40045281', 'JUAN JESÚS', 'TELLO CHUMACERO', 'jtelloc@unp.edu.pe', 'Tiempo Completo', 'Concurso público de méritos', DATE '2019-08-11', DATE '2019-08-11', NULL, NULL, 'docente.demo524@unp.edu.pe')
) AS datos(departamento,categoria,dni,nombres,apellidos,correo,modalidad,regimen,fecha_nombramiento,fecha_auxiliar,fecha_asociado,fecha_principal,correo_anterior);

-- Actualiza por nombre o correo anterior para conservar las relaciones de legajo y usuario.
UPDATE app.Docente d
SET dni=datos.dni, correoInstitucional=datos.correo
FROM docente_padron_2025 datos
JOIN app.DepartamentoAcademico dep ON dep.nombre=datos.departamento
WHERE ((upper(btrim(d.nombres))=upper(btrim(datos.nombres)) AND upper(btrim(d.apellidos))=upper(btrim(datos.apellidos)))
       OR d.correoInstitucional=datos.correo_anterior)
  AND (d.dni IS DISTINCT FROM datos.dni OR d.correoInstitucional IS DISTINCT FROM datos.correo);

INSERT INTO app.Docente (
    idDepartamento, categoria, dni, nombres, apellidos, correoInstitucional, modalidad, regimen,
    fechaNombramiento, fechaAuxiliar, fechaAsociado, fechaPrincipal
)
SELECT dep.id, datos.categoria::app.Categoria, datos.dni, datos.nombres, datos.apellidos,
    datos.correo, datos.modalidad, datos.regimen, datos.fecha_nombramiento, datos.fecha_auxiliar,
    datos.fecha_asociado, datos.fecha_principal
FROM docente_padron_2025 datos
JOIN app.DepartamentoAcademico dep ON dep.nombre=datos.departamento
ON CONFLICT (dni) DO UPDATE SET
    idDepartamento=EXCLUDED.idDepartamento, categoria=EXCLUDED.categoria,
    nombres=EXCLUDED.nombres, apellidos=EXCLUDED.apellidos, correoInstitucional=EXCLUDED.correoInstitucional,
    modalidad=EXCLUDED.modalidad, regimen=EXCLUDED.regimen, fechaNombramiento=EXCLUDED.fechaNombramiento,
    fechaAuxiliar=EXCLUDED.fechaAuxiliar, fechaAsociado=EXCLUDED.fechaAsociado, fechaPrincipal=EXCLUDED.fechaPrincipal;

-- 3. Legajos (apertura para los 612 docentes)
INSERT INTO app.Legajo (idDocente, fechaApertura)
SELECT d.id, d.fechaNombramiento
FROM app.Docente d
ON CONFLICT (idDocente) DO NOTHING;

-- 4. Registro de Méritos (285 méritos distribuidos en 28 docentes de muestra)
-- Elimina de forma acotada los meritos de demostracion que se cargaron previamente
-- para Agronomia; no afecta documentos ajenos a estas filas del seed.
-- Retira los registros de demostracion fuera del alcance y sus archivos v1.
-- Solo afecta las filas sinteticas de Agronomia enumeradas abajo.
CREATE TEMP TABLE tmp_meritos_demo_fuera_scope ON COMMIT DROP AS
SELECT v.dni::CHAR(8) AS dni, v.descripcion::TEXT AS descripcion, v.fecha_merito::DATE AS fecha_merito
FROM (VALUES
('02645639', 'Título Profesional universitario en la especialidad', DATE '2018-02-01'),
        ('02645639', 'Certificado de participación como ponente en congreso nacional', DATE '2019-06-12'),
        ('02645639', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2020-02-01'),
        ('02645639', 'Informe anual del Departamento Académico sobre desempeño docente', DATE '2026-03-06'),
        ('02645639', 'Reporte oficial de encuesta estudiantil semestral', DATE '2026-03-31'),
        ('02645639', 'Constancia de actividad de responsabilidad social universitaria', DATE '2026-04-10'),
        ('03613824', 'Título Profesional universitario en la especialidad', DATE '2012-01-15'),
        ('03613824', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2016-03-21'),
        ('03613824', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2016-08-08'),
        ('03613824', 'Artículo de investigación científica publicado en revista indizada', DATE '2017-11-10'),
        ('03613824', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('03613824', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2016-03-21'),
        ('03613824', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2016-11-10'),
        ('03613824', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2016-11-10'),
        ('03613824', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('03613824', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('03613824', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02602753', 'Grado Académico de Doctor en especialidad afín', DATE '2007-03-08'),
        ('02602753', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-11-26'),
        ('02602753', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2014-04-15'),
        ('02602753', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-07-16'),
        ('02602753', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02602753', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02602753', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-11-26'),
        ('02602753', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2014-07-16'),
        ('02602753', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-07-16'),
        ('02602753', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02602753', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02602753', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02647486', 'Título Profesional universitario en la especialidad', DATE '2018-04-07'),
        ('02647486', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2019-06-15'),
        ('02647486', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-11-02'),
        ('02647486', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-02-01'),
        ('02647486', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02647486', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2019-06-15'),
        ('02647486', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2020-02-01'),
        ('02647486', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-02-01'),
        ('02647486', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02647486', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02647486', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02608126', 'Grado Académico de Doctor en especialidad afín', DATE '2007-03-08'),
        ('02608126', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-11-13'),
        ('02608126', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2014-04-17'),
        ('02608126', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-07-16'),
        ('02608126', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02608126', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02608126', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-11-13'),
        ('02608126', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2014-07-16'),
        ('02608126', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-07-16'),
        ('02608126', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02608126', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02608126', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('07668251', 'Grado Académico de Doctor en especialidad afín', DATE '2007-03-08'),
        ('07668251', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-11-14'),
        ('07668251', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2014-04-18'),
        ('07668251', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-07-16'),
        ('07668251', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('07668251', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-11-14'),
        ('07668251', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2014-07-16'),
        ('07668251', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-07-16'),
        ('07668251', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('07668251', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('07668251', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02609334', 'Grado Académico de Doctor en especialidad afín', DATE '2014-10-04'),
        ('02609334', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2017-06-13'),
        ('02609334', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2017-11-15'),
        ('02609334', 'Artículo de investigación científica publicado en revista indizada', DATE '2019-02-11'),
        ('02609334', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02609334', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02609334', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2017-06-13'),
        ('02609334', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2018-02-11'),
        ('02609334', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2018-02-11'),
        ('02609334', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02609334', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02609334', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02805686', 'Grado Académico de Doctor en especialidad afín', DATE '2014-07-03'),
        ('02805686', 'Certificado de participación como ponente en congreso nacional', DATE '2016-03-12'),
        ('02805686', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2016-08-14'),
        ('02805686', 'Artículo de investigación científica publicado en revista indizada', DATE '2017-11-10'),
        ('02805686', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02805686', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02805686', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02805686', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('03352360', 'Grado Académico de Maestro en la especialidad', DATE '2020-11-07'),
        ('03352360', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2020-07-04'),
        ('03352360', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2020-12-06'),
        ('03352360', 'Artículo de investigación científica publicado en revista indizada', DATE '2022-03-02'),
        ('03352360', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('03352360', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2020-07-04'),
        ('03352360', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2021-03-02'),
        ('03352360', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('03352360', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('03352360', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02604549', 'Título Profesional universitario en la especialidad', DATE '2018-02-01'),
        ('02604549', 'Certificado de participación como ponente en congreso nacional', DATE '2019-06-06'),
        ('02604549', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2020-02-01'),
        ('02604549', 'Informe anual del Departamento Académico sobre desempeño docente', DATE '2026-08-31'),
        ('02604549', 'Reporte oficial de encuesta estudiantil semestral', DATE '2026-09-25'),
        ('02604549', 'Constancia de actividad de responsabilidad social universitaria', DATE '2026-10-05'),
        ('02628441', 'Grado Académico de Doctor en especialidad afín', DATE '2004-10-22'),
        ('02628441', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-07-06'),
        ('02628441', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2013-11-18'),
        ('02628441', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-03-02'),
        ('02628441', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02628441', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02628441', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-07-06'),
        ('02628441', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2014-03-02'),
        ('02628441', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-03-02'),
        ('02628441', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02628441', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02628441', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02653970', 'Grado Académico de Doctor en especialidad afín', DATE '2003-09-24'),
        ('02653970', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2010-06-08'),
        ('02653970', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2010-10-21'),
        ('02653970', 'Artículo de investigación científica publicado en revista indizada', DATE '2012-02-01'),
        ('02653970', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02653970', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02653970', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2010-06-08'),
        ('02653970', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2011-02-01'),
        ('02653970', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2011-02-01'),
        ('02653970', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02653970', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02653970', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('03635784', 'Título Profesional universitario en la especialidad', DATE '2013-06-07'),
        ('03635784', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2019-08-09'),
        ('03635784', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-12-22'),
        ('03635784', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-04-03'),
        ('03635784', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('03635784', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2019-08-09'),
        ('03635784', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2020-04-03'),
        ('03635784', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-04-03'),
        ('03635784', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('03635784', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('03635784', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02879944', 'Grado Académico de Maestro en la especialidad', DATE '2021-06-16'),
        ('02879944', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2021-02-15'),
        ('02879944', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2021-06-30'),
        ('02879944', 'Artículo de investigación científica publicado en revista indizada', DATE '2022-10-09'),
        ('02879944', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02879944', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02879944', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2021-02-15'),
        ('02879944', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2021-10-09'),
        ('02879944', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2021-10-09'),
        ('02879944', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('02879944', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02879944', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('03609453', 'Grado Académico de Maestro en la especialidad', DATE '2022-07-18'),
        ('03609453', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2022-03-20'),
        ('03609453', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2022-08-02'),
        ('03609453', 'Artículo de investigación científica publicado en revista indizada', DATE '2023-11-10'),
        ('03609453', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('03609453', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2022-11-10'),
        ('03609453', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-10-05'),
        ('03609453', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('03609453', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02885496', 'Grado Académico de Doctor en especialidad afín', DATE '2020-03-29'),
        ('02885496', 'Certificado de participación como ponente en congreso nacional', DATE '2021-12-16'),
        ('02885496', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2022-04-30'),
        ('02885496', 'Artículo de investigación científica publicado en revista indizada', DATE '2023-08-07'),
        ('02885496', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-08-31'),
        ('02885496', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-09-25'),
        ('02885496', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-10-05'),
        ('02885496', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-09-25'),
        ('02784925', 'Título Profesional universitario en la especialidad', DATE '2020-04-03'),
        ('02784925', 'Certificado de participación como ponente en congreso nacional', DATE '2021-08-13'),
        ('02784925', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2022-04-03'),
        ('02784925', 'Informe anual del Departamento Académico sobre desempeño docente', DATE '2026-08-31'),
        ('02784925', 'Reporte oficial de encuesta estudiantil semestral', DATE '2026-09-25'),
        ('02784925', 'Constancia de actividad de responsabilidad social universitaria', DATE '2026-10-05')
) AS v(dni, descripcion, fecha_merito);

DELETE FROM app.VersionDocumento vd
USING app.RegistroMerito rm, app.Legajo l, app.Docente d, app.DepartamentoAcademico dep, app.Facultad f, tmp_meritos_demo_fuera_scope demo
WHERE vd.idRegistroMerito = rm.id AND rm.idLegajo = l.id AND l.idDocente = d.id
  AND d.idDepartamento = dep.id AND dep.idFacultad = f.id AND f.nombre = 'Facultad de Agronomía'
  AND d.dni = demo.dni AND rm.descripcion = demo.descripcion AND rm.fechaMerito = demo.fecha_merito;

DELETE FROM app.RegistroMerito rm
USING app.Legajo l, app.Docente d, app.DepartamentoAcademico dep, app.Facultad f, tmp_meritos_demo_fuera_scope demo
WHERE rm.idLegajo = l.id AND l.idDocente = d.id
  AND d.idDepartamento = dep.id AND dep.idFacultad = f.id AND f.nombre = 'Facultad de Agronomía'
  AND d.dni = demo.dni AND rm.descripcion = demo.descripcion AND rm.fechaMerito = demo.fecha_merito;
DROP TABLE tmp_meritos_demo_fuera_scope;

INSERT INTO app.RegistroMerito (
    idLegajo, descripcion, fechaMerito, tipoDocumento, "datosespecíficos"
)
SELECT
    l.id,
    datos.descripcion,
    datos.fecha_merito,
    td.id,
    datos.datos_especificos
FROM (VALUES
    ('02606057', 'Grado Académico de Maestro en la especialidad', DATE '2019-10-09', 'Grado Académico', NULL::JSON),
    ('02606057', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2019-06-01', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02606057', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-10-19', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02606057', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-02-01', 'Artículo Científico', NULL::JSON),
    ('02606057', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2025-03-06', 'Resolución', NULL::JSON),
    ('02606057', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02606057', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2019-06-01', 'Resolución', '{"cargo":{"fecha_inicio":"2019-06-01","fecha_fin":"2020-05-31","meses_acreditados":12}}'::JSON),
    ('02606057', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2020-02-01', 'Libro / Capítulo', NULL::JSON),
    ('02606057', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-02-01', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02606057', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02606057', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02606057', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('09432202', 'Grado Académico de Maestro en la especialidad', DATE '2013-07-18', 'Grado Académico', NULL::JSON),
    ('09432202', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2016-03-10', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('09432202', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2016-07-28', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('09432202', 'Artículo de investigación científica publicado en revista indizada', DATE '2017-11-10', 'Artículo Científico', NULL::JSON),
    ('09432202', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('09432202', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2016-03-10', 'Resolución', '{"cargo":{"fecha_inicio":"2016-03-10","fecha_fin":"2017-03-10","meses_acreditados":12}}'::JSON),
    ('09432202', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2016-11-10', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('09432202', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('09432202', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":78.5}}'::JSON),
    ('09432202', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('02786563', 'Grado Académico de Doctor en especialidad afín', DATE '2007-03-08', 'Grado Académico', NULL::JSON),
    ('02786563', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-11-15', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02786563', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2014-04-04', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02786563', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-07-16', 'Artículo Científico', NULL::JSON),
    ('02786563', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2025-03-06', 'Resolución', NULL::JSON),
    ('02786563', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":90}}'::JSON),
    ('02786563', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-11-15', 'Resolución', '{"cargo":{"fecha_inicio":"2013-11-15","fecha_fin":"2014-11-15","meses_acreditados":12}}'::JSON),
    ('02786563', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-07-16', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02786563', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02786563', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02786563', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('02784330', 'Título Profesional universitario en la especialidad', DATE '2018-02-01', 'Título Profesional', NULL::JSON),
    ('02784330', 'Certificado de participación como ponente en congreso nacional', DATE '2019-06-04', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":false}}'::JSON),
    ('02784330', 'Capacitación universitaria de 48 horas en metodología docente', DATE '2020-02-01', 'Certificado', '{"capacitacion":{"extranjero":false}}'::JSON),
    ('02784330', 'Informe anual del Departamento Académico sobre desempeño docente', DATE '2025-03-06', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":80}}'::JSON),
    ('02784330', 'Reporte oficial de encuesta estudiantil semestral', DATE '2025-03-31', 'Constancia', '{"encuesta":{"resultado":58}}'::JSON),
    ('02784330', 'Constancia de actividad de responsabilidad social universitaria', DATE '2025-04-10', 'Constancia', NULL::JSON),
    ('02647251', 'Título Profesional universitario en la especialidad', DATE '2012-01-15', 'Título Profesional', NULL::JSON),
    ('02647251', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2016-03-13', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02647251', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2016-07-31', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02647251', 'Artículo de investigación científica publicado en revista indizada', DATE '2017-11-10', 'Artículo Científico', NULL::JSON),
    ('02647251', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02647251', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2016-03-13', 'Resolución', '{"cargo":{"fecha_inicio":"2016-03-13","fecha_fin":"2017-03-13","meses_acreditados":12}}'::JSON),
    ('02647251', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2016-11-10', 'Libro / Capítulo', NULL::JSON),
    ('02647251', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2016-11-10', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02647251', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02647251', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02647251', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('03565119', 'Título Profesional universitario en la especialidad', DATE '2018-04-07', 'Título Profesional', NULL::JSON),
    ('03565119', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2019-06-06', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('03565119', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-10-24', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('03565119', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-02-01', 'Artículo Científico', NULL::JSON),
    ('03565119', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('03565119', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2019-06-06', 'Resolución', '{"cargo":{"fecha_inicio":"2019-06-06","fecha_fin":"2020-06-05","meses_acreditados":12}}'::JSON),
    ('03565119', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2020-02-01', 'Libro / Capítulo', NULL::JSON),
    ('03565119', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-02-01', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('03565119', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('03565119', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('03565119', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('03588139', 'Título Profesional universitario en la especialidad', DATE '2018-04-07', 'Título Profesional', NULL::JSON),
    ('03588139', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2019-06-07', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('03588139', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-10-25', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('03588139', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-02-01', 'Artículo Científico', NULL::JSON),
    ('03588139', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('03588139', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2019-06-07', 'Resolución', '{"cargo":{"fecha_inicio":"2019-06-07","fecha_fin":"2020-06-06","meses_acreditados":12}}'::JSON),
    ('03588139', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2020-02-01', 'Libro / Capítulo', NULL::JSON),
    ('03588139', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-02-01', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('03588139', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('03588139', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('03588139', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('02688277', 'Grado Académico de Maestro en la especialidad', DATE '2013-11-07', 'Grado Académico', NULL::JSON),
    ('02688277', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2017-07-07', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02688277', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2017-11-24', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02688277', 'Artículo de investigación científica publicado en revista indizada', DATE '2019-03-02', 'Artículo Científico', NULL::JSON),
    ('02688277', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02688277', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2017-07-07', 'Resolución', '{"cargo":{"fecha_inicio":"2017-07-07","fecha_fin":"2018-07-07","meses_acreditados":12}}'::JSON),
    ('02688277', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2018-03-02', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02688277', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02688277', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":78.5}}'::JSON),
    ('02688277', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('02647906', 'Grado Académico de Doctor en especialidad afín', DATE '2004-10-22', 'Grado Académico', NULL::JSON),
    ('02647906', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2013-07-08', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02647906', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2013-11-25', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02647906', 'Artículo de investigación científica publicado en revista indizada', DATE '2015-03-02', 'Artículo Científico', NULL::JSON),
    ('02647906', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2025-03-06', 'Resolución', NULL::JSON),
    ('02647906', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02647906', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2013-07-08', 'Resolución', '{"cargo":{"fecha_inicio":"2013-07-08","fecha_fin":"2014-07-08","meses_acreditados":12}}'::JSON),
    ('02647906', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2014-03-02', 'Libro / Capítulo', NULL::JSON),
    ('02647906', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2014-03-02', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02647906', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2025-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02647906', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02647906', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2025-03-31', 'Resolución', NULL::JSON),
    ('02666472', 'Grado Académico de Maestro en la especialidad', DATE '2020-05-15', 'Grado Académico', NULL::JSON),
    ('02666472', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2020-01-15', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02666472', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2020-06-03', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02666472', 'Artículo de investigación científica publicado en revista indizada', DATE '2021-09-08', 'Artículo Científico', NULL::JSON),
    ('02666472', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02666472', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2020-01-15', 'Resolución', '{"cargo":{"fecha_inicio":"2020-01-15","fecha_fin":"2021-01-14","meses_acreditados":12}}'::JSON),
    ('02666472', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2020-09-08', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02666472', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02666472', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02666472', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-03-31', 'Resolución', NULL::JSON),
    ('02683258', 'Grado Académico de Doctor en especialidad afín', DATE '2016-12-24', 'Grado Académico', NULL::JSON),
    ('02683258', 'Certificado como ponente en congreso internacional de la especialidad', DATE '2018-09-11', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":true}}'::JSON),
    ('02683258', 'Certificado de diplomado universitario de especialización (120 horas)', DATE '2019-01-29', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
    ('02683258', 'Artículo de investigación científica publicado en revista indizada', DATE '2020-05-04', 'Artículo Científico', NULL::JSON),
    ('02683258', 'Segundo trabajo de investigación reconocido por el Instituto de Investigación UNP', DATE '2026-03-06', 'Resolución', NULL::JSON),
    ('02683258', 'Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2026-03-31', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":100}}'::JSON),
    ('02683258', 'Resolución de encargatura de dirección de escuela o coordinación académica', DATE '2018-09-11', 'Resolución', '{"cargo":{"fecha_inicio":"2018-09-11","fecha_fin":"2019-09-11","meses_acreditados":12}}'::JSON),
    ('02683258', 'Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2019-05-04', 'Libro / Capítulo', NULL::JSON),
    ('02683258', 'Certificado de dominio de idioma inglés nivel intermedio (Instituto de Idiomas UNP)', DATE '2019-05-04', 'Certificado', '{"idioma":{"codigo":"en","es_materno":false,"certificado_instituto_unp":true,"certificado_instituto_acreditado":false}}'::JSON),
    ('02683258', 'Constancia del Jefe de Departamento por labor de consejería al 100%', DATE '2026-04-10', 'Constancia', '{"consejeria":{"porcentaje_cumplimiento":100,"constancia_jefe_departamento":true}}'::JSON),
    ('02683258', 'Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2026-04-10', 'Constancia', '{"encuesta":{"resultado":88.5}}'::JSON),
    ('02683258', 'Resolución de participación en proyecto de responsabilidad social universitaria', DATE '2026-03-31', 'Resolución', NULL::JSON)
) AS datos(dni, descripcion, fecha_merito, tipo_nombre, datos_especificos)
JOIN app.Docente doc ON doc.dni = datos.dni
JOIN app.Legajo l ON l.idDocente = doc.id
JOIN app.tipoDocumento td ON td.nombre = datos.tipo_nombre
WHERE NOT EXISTS (
    SELECT 1
    FROM app.RegistroMerito rm
    WHERE rm.idLegajo = l.id
      AND rm.descripcion = datos.descripcion
      AND rm.fechaMerito = datos.fecha_merito
);


-- 5. Grado mas alto del padron en la seccion Grados del legajo.
-- Solo se completa para Ciencias Contables y Financieras e Ingenieria Industrial, excepto Ivan Iman.
-- El padron no informa fecha de obtencion: fechaMerito usa la fecha del nombramiento
-- en la categoria vigente como fecha de referencia para la demostracion.
CREATE TEMP TABLE tmp_padron_grados_demo ON COMMIT DROP AS
SELECT v.dni::CHAR(8) AS dni, v.grado::TEXT AS grado, v.nivel::TEXT AS nivel
FROM (VALUES
  ('02652655', 'Magister en Administración con mención en Gerencia Empresarial', 'maestro'),
  ('02606057', 'Ingeniero Industrial', 'titulo'),
  ('03303253', 'Doctor en Ciencias Administrativas con mención en Dirección de Empresas', 'doctor'),
  ('02872013', 'Ingeniero Industrial', 'titulo'),
  ('03894345', 'Doctor en Medio Ambiente y Desarrollo Sostenible // Doctor en Ingeniería Industrial', 'doctor'),
  ('18066945', 'Maestro en Ingeniería Informática (16/06/2022 – UNP)', 'maestro'),
  ('02784611', 'Ingeniero Industrial', 'titulo'),
  ('02671635', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('02624196', 'Magister en Administración con mención en Gerencia Empresarial', 'maestro'),
  ('02715290', 'Doctor en Economía // Doctor en Ciencias Administrativas // Doctor en TIC', 'doctor'),
  ('02817835', 'Doctor en Tecnología de la Información y Comunicaciones', 'doctor'),
  ('02600232', 'Magister en Administración de Negocios', 'maestro'),
  ('02680169', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('02804991', 'Doctor en Tecnología de la Información y Comunicaciones', 'doctor'),
  ('02635949', 'Ingeniero Industrial', 'titulo'),
  ('27681723', 'Magister en Docencia Universitaria', 'maestro'),
  ('42400975', 'Maestro en Ingeniería Industrial', 'maestro'),
  ('02775932', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('02876443', 'Doctor en Gestión y Ciencias de la Educación', 'doctor'),
  ('02668535', 'Ingeniero Industrial', 'titulo'),
  ('02881683', 'Magister en Administración con mención en Gerencia Empresarial', 'maestro'),
  ('02802701', 'Magister en Ciencias con mención en Informática', 'maestro'),
  ('40682528', 'Maestro en Ingeniería Informática', 'maestro'),
  ('02655464', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('02617379', 'Doctor en Ciencias de la Educación', 'doctor'),
  ('02645404', 'Magister en Ciencias Económicas con mención en Proyectos de Inversión', 'maestro'),
  ('03647267', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('16410239', 'Maestro en Administración y Dirección de Empresas (Alas Peruanas)', 'maestro'),
  ('02688266', 'Magister en Ciencias Económicas con mención en Economía de Empresas', 'maestro'),
  ('02810146', 'Magister en Administración con mención en Gerencia Empresarial', 'maestro'),
  ('07557252', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('03577113', 'Maestro en Administración y Dirección de Empresas', 'maestro'),
  ('02858742', 'Magister en Ciencias de la Educación Superior', 'maestro'),
  ('02897931', 'Magister en Administración de la Educación', 'maestro'),
  ('42627674', 'Doctor en Tecnología de la Información y Comunicación', 'doctor'),
  ('41446194', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('03691805', 'Doctor en Tecnologías de la Información y Comunicaciones', 'doctor'),
  ('07033069', 'Doctor en Ciencias de los Alimentos', 'doctor'),
  ('02792435', 'Magister en Ciencias Económicas con mención en Proyectos de Inversión', 'maestro'),
  ('02876082', 'Doctor en Ciencias Administrativas con mención en Dirección de Empresas /// Doctor en Ingeniería Industrial', 'doctor'),
  ('02660549', 'Magister en ''Ingeniero Industrial (como figura en el padrón)', 'maestro'),
  ('02638182', 'Ingeniero Industrial', 'titulo'),
  ('02650156', 'Magister en Ciencias Económicas con mención en Proyectos de Inversión', 'maestro'),
  ('42867712', 'Doctor en Tecnología de la Información y Comunicación', 'doctor'),
  ('02849179', 'Magister en Ingeniería Informática', 'maestro'),
  ('08195765', 'Ingeniero en Industrias Alimenticias', 'titulo'),
  ('03312748', 'Magister en Zumos Tropicales', 'maestro'),
  ('02887733', 'Maestro en Ingeniería Informática', 'maestro'),
  ('02786563', 'Doctor en Tecnologías de la Información y Comunicaciones', 'doctor'),
  ('02658064', 'Doctor en Ingeniería Industrial', 'doctor'),
  ('42813466', 'Maestro en Ingeniería Informática', 'maestro'),
  ('42606022', 'Magister en Ingeniería Ambiental y Seguridad Industrial', 'maestro'),
  ('02854952', 'Maestro en Administración (MBA) con mención Gerencia Empresarial', 'maestro'),
  ('02667267', 'Doctor en Ciencias Ambientales', 'doctor'),
  ('02631510', 'Doctor en Ciencias de la Educación', 'doctor'),
  ('02848390', 'Magister en Ciencias Contables y Financieras', 'maestro'),
  ('02655931', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('09432202', 'Doctor en Educación', 'doctor'),
  ('02685418', 'Doctor en Ciencias Económicas y Financieras', 'doctor'),
  ('17914687', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02812003', 'Master en Dirección y Gestión Empresarial', 'maestro'),
  ('02784330', 'Doctor en Ciencias Administrativas con mención en Dirección de Empresas //// Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02766938', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02647251', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('03565119', 'Doctor en Ciencias Administrativas con mención en Dirección de Empresas', 'doctor'),
  ('03588139', 'Doctor en Ciencias Administrativas con mención en Dirección de Empresas // Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02626388', 'Maestro en Gerencia Gubernamental', 'maestro'),
  ('02825475', 'Doctor en Administración', 'doctor'),
  ('03880221', 'Doctorado en Gestión Empresarial', 'doctor'),
  ('03470746', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02814246', 'Doctor en Ciencias Contables y Empresariales', 'doctor'),
  ('02688277', 'Doctor en Ciencias de la Educación', 'doctor'),
  ('02689865', 'Magister en Ciencias Contables y Financieras con mención en Auditoría y Control', 'maestro'),
  ('17531720', 'Maestro en Administración con mención en Gerencia Empresarial', 'maestro'),
  ('02888255', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02618490', 'Magister en Ciencia Política', 'maestro'),
  ('02647906', 'Doctor en Ciencias de la Educación', 'doctor'),
  ('02666472', 'Doctor en Contabilidad y Finanzas', 'doctor'),
  ('02683258', 'Magister en Ciencias Contables y Financieras con mención en Tributación', 'maestro'),
  ('08149936', 'Magister en Ciencias Económicas con mención Tributación', 'maestro')
) AS v(dni, grado, nivel);

UPDATE app.RegistroMerito rm
SET descripcion = CASE pg.nivel
      WHEN 'doctor' THEN 'Grado Académico de Doctor según padrón: ' || pg.grado
      WHEN 'maestro' THEN 'Grado Académico de Maestro según padrón: ' || pg.grado
      ELSE 'Título Profesional según padrón: ' || pg.grado
    END,
    fechaMerito = COALESCE(d.fechaPrincipal, d.fechaAsociado, d.fechaAuxiliar, d.fechaNombramiento),
    tipoDocumento = td.id, "datosespecíficos" = json_build_object('fuente', 'padron_docentes_unp.md', 'gradoPadron', pg.grado, 'nivel', pg.nivel)
FROM tmp_padron_grados_demo pg
JOIN app.Docente d ON d.dni = pg.dni
JOIN app.DepartamentoAcademico dep ON dep.id = d.idDepartamento
JOIN app.Facultad f ON f.id = dep.idFacultad
JOIN app.Legajo l ON l.idDocente = d.id
JOIN app.tipoDocumento td ON td.nombre = CASE WHEN pg.nivel = 'titulo' THEN 'Título Profesional' ELSE 'Grado Académico' END
WHERE f.nombre IN ('Facultad de Ciencias Contables y Financieras', 'Facultad de Ingeniería Industrial')
  AND rm.id = (SELECT rm2.id FROM app.RegistroMerito rm2 WHERE rm2.idLegajo = l.id
    AND (rm2.descripcion LIKE 'Grado Académico%' OR rm2.descripcion LIKE 'Título Profesional%') ORDER BY rm2.id LIMIT 1);

INSERT INTO app.RegistroMerito (idLegajo, descripcion, fechaMerito, tipoDocumento, "datosespecíficos")
SELECT l.id, CASE pg.nivel
         WHEN 'doctor' THEN 'Grado Académico de Doctor según padrón: ' || pg.grado
         WHEN 'maestro' THEN 'Grado Académico de Maestro según padrón: ' || pg.grado
         ELSE 'Título Profesional según padrón: ' || pg.grado
       END, COALESCE(d.fechaPrincipal, d.fechaAsociado, d.fechaAuxiliar, d.fechaNombramiento), td.id,
       json_build_object('fuente', 'padron_docentes_unp.md', 'gradoPadron', pg.grado, 'nivel', pg.nivel)
FROM tmp_padron_grados_demo pg
JOIN app.Docente d ON d.dni = pg.dni
JOIN app.DepartamentoAcademico dep ON dep.id = d.idDepartamento
JOIN app.Facultad f ON f.id = dep.idFacultad
JOIN app.Legajo l ON l.idDocente = d.id
JOIN app.tipoDocumento td ON td.nombre = CASE WHEN pg.nivel = 'titulo' THEN 'Título Profesional' ELSE 'Grado Académico' END
WHERE f.nombre IN ('Facultad de Ciencias Contables y Financieras', 'Facultad de Ingeniería Industrial')
  AND NOT EXISTS (SELECT 1 FROM app.RegistroMerito rm WHERE rm.idLegajo = l.id
    AND (rm.descripcion LIKE 'Grado Académico%' OR rm.descripcion LIKE 'Título Profesional%'));

-- Mantiene a Ivan Iman sin registros de merito, incluso si el seed previo ya se ejecuto.
DELETE FROM app.VersionDocumento vd
USING app.RegistroMerito rm, app.Legajo l, app.Docente d
WHERE vd.idRegistroMerito = rm.id AND rm.idLegajo = l.id AND l.idDocente = d.id
  AND d.dni = '02867046';
DELETE FROM app.RegistroMerito rm
USING app.Legajo l, app.Docente d
WHERE rm.idLegajo = l.id AND l.idDocente = d.id AND d.dni = '02867046';

-- Completa los legajos de todos los docentes de Contabilidad e Ingenieria Industrial, excepto Ivan Iman.
-- Los meritos complementarios son datos sinteticos para la demostracion; el grado procede del padron.
INSERT INTO app.RegistroMerito (idLegajo, descripcion, fechaMerito, tipoDocumento, "datosespecíficos")
SELECT l.id, p.descripcion, p.fecha_merito, td.id, p.datos_especificos
FROM app.Docente d
JOIN app.DepartamentoAcademico dep ON dep.id = d.idDepartamento
JOIN app.Facultad f ON f.id = dep.idFacultad
JOIN app.Legajo l ON l.idDocente = d.id
CROSS JOIN (VALUES
  ('Certificado de participación como ponente en congreso nacional', DATE '2021-06-12', 'Certificado', '{"evento":{"extranjero":false,"caracter_internacional":false}}'::JSON),
  ('Capacitación universitaria de 48 horas en metodología docente', DATE '2022-02-01', 'Certificado', '{"capacitacion":{"extranjero":false}}'::JSON),
  ('Certificado de diplomado universitario de especializacióon (120 horas)', DATE '2022-10-19', 'Certificado', '{"capacitacion":{"extranjero":true,"implica_calificacion":true,"institucion_publica":false,"universidad_acreditada":true}}'::JSON),
  ('Artículo de investigación científica publicado en revista indizada', DATE '2023-08-07', 'Artículo Científico', NULL::JSON),
  ('Segundo trabajo de investigacióon reconocido por el Instituto de Investigacióon UNP', DATE '2024-03-06', 'Resolución', NULL::JSON),
  ('Informe anual del Departamento Académico (asistencia, actas y desempeño)', DATE '2025-09-25', 'Constancia', '{"informe_departamental":{"porcentaje_cumplimiento":90}}'::JSON),
  ('Reporte oficial de evaluación de desempeño por encuesta estudiantil', DATE '2025-10-05', 'Constancia', '{"encuesta":{"resultado":75}}'::JSON),
  ('Resolución de participacion en proyecto de responsabilidad social universitaria', DATE '2025-09-25', 'Resolución', NULL::JSON),
  ('Módulo de enseñanza universitaria validado por pares y Biblioteca', DATE '2023-04-03', 'Libro / Capítulo', NULL::JSON)
) AS p(descripcion, fecha_merito, tipo_nombre, datos_especificos)
JOIN app.tipoDocumento td ON td.nombre = p.tipo_nombre
WHERE f.nombre IN ('Facultad de Ciencias Contables y Financieras', 'Facultad de Ingeniería Industrial')
  AND d.dni <> '02867046'
  AND NOT EXISTS (
    SELECT 1 FROM app.RegistroMerito rm
    WHERE rm.idLegajo = l.id AND rm.descripcion = p.descripcion
  );

DROP TABLE tmp_padron_grados_demo;

DO $$
DECLARE
    v_deptos INTEGER;
    v_docentes INTEGER;
    v_legajos INTEGER;
    v_sin_legajo INTEGER;
    v_meritos INTEGER;
    v_docentes_con_meritos INTEGER;
    v_legajos_completos INTEGER;
    v_meritos_ivan INTEGER;
BEGIN
    SELECT count(*) INTO v_deptos
    FROM app.DepartamentoAcademico d
    JOIN app.Facultad f ON f.id = d.idFacultad
    WHERE d.abreviatura LIKE 'DA%' AND char_length(d.abreviatura) = 7;
    IF v_deptos < 44 THEN
        RAISE EXCEPTION 'Se esperaban 44 departamentos académicos con abreviatura DA* (encontrados: %).', v_deptos;
    END IF;

    SELECT count(*) INTO v_docentes FROM app.Docente;
    IF v_docentes < 612 THEN
        RAISE EXCEPTION 'Se esperaban al menos 612 docentes registrados (encontrados: %).', v_docentes;
    END IF;

    SELECT count(*) INTO v_legajos FROM app.Legajo;
    SELECT count(*) INTO v_sin_legajo
    FROM app.Docente d
    WHERE NOT EXISTS (SELECT 1 FROM app.Legajo l WHERE l.idDocente = d.id);
    IF v_legajos < 612 OR v_sin_legajo > 0 THEN
        RAISE EXCEPTION 'Legajos incompletos (total: %, docentes sin legajo: %).', v_legajos, v_sin_legajo;
    END IF;

    SELECT count(*), count(DISTINCT l.idDocente)
    INTO v_meritos, v_docentes_con_meritos
    FROM app.RegistroMerito rm
    JOIN app.Legajo l ON l.id = rm.idLegajo;
    IF v_meritos < 800 OR v_docentes_con_meritos < 80 THEN
        RAISE EXCEPTION 'Expected at least 800 merit records across 80 complete demo files (merits: %, teachers: %).', v_meritos, v_docentes_con_meritos;
    END IF;

    SELECT count(*) INTO v_legajos_completos
    FROM (
        SELECT d.id
        FROM app.Docente d
        JOIN app.DepartamentoAcademico dep ON dep.id = d.idDepartamento
        JOIN app.Facultad f ON f.id = dep.idFacultad
        JOIN app.Legajo l ON l.idDocente = d.id
        JOIN app.RegistroMerito rm ON rm.idLegajo = l.id
        WHERE f.nombre IN ('Facultad de Ciencias Contables y Financieras', 'Facultad de Ingeniería Industrial')
          AND d.dni <> '02867046'
        GROUP BY d.id
        HAVING count(rm.id) >= 10
           AND count(*) FILTER (WHERE rm.descripcion LIKE 'Grado Académico%' OR rm.descripcion LIKE 'Título Profesional%') >= 1
    ) completos;
    IF v_legajos_completos < 80 THEN
        RAISE EXCEPTION 'Expected 80 complete demo files outside Ivan Iman; found %.', v_legajos_completos;
    END IF;

    SELECT count(*) INTO v_meritos_ivan
    FROM app.RegistroMerito rm
    JOIN app.Legajo l ON l.id = rm.idLegajo
    JOIN app.Docente d ON d.id = l.idDocente
    WHERE d.dni = '02867046';
    IF v_meritos_ivan <> 0 THEN
        RAISE EXCEPTION 'Ivan Iman must have no merit records; found %.', v_meritos_ivan;
    END IF;
END $$;

COMMIT;

-- Responsable: LeslyMuñoz | Agente: Antigravity | Modelo: Gemini 4 Neon (High) | Fecha: 2026-11-25 08:50:00-05:00
