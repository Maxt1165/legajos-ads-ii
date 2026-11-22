-- Normaliza los nombres de usuario que contenían correo institucional para que
-- todos los usuarios accedan únicamente con nombre de usuario (sin '@').
UPDATE app.Usuario
SET nombreUsuario = split_part(nombreUsuario, '@', 1)
WHERE nombreUsuario LIKE '%@%';
