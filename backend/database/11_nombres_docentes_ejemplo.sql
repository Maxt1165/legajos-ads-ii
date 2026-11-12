-- Nombres ficticios para el lote de prueba. No modifica usuarios ni documentos.
BEGIN;
UPDATE app.docente d SET nombres = v.nombres, apellidos = v.apellidos
FROM (VALUES
(1, 'Lucía', 'Salazar Vega'),
(2, 'Mateo', 'Rivas Campos'),
(3, 'Valeria', 'Medina Torres'),
(4, 'Diego', 'Paredes Luna'),
(5, 'Camila', 'Navarro León'),
(6, 'Gabriel', 'Castro Silva'),
(7, 'Daniela', 'Mendoza Ríos'),
(8, 'Andrés', 'Vargas Soto'),
(9, 'Sofía', 'Cabrera Flores'),
(10, 'Sebastián', 'Herrera Díaz')) AS v(numero, nombres, apellidos)
WHERE d.correoinstitucional = 'docente.ejemplo.' || lpad(v.numero::text, 2, '0') || '@example.invalid';
COMMIT;
