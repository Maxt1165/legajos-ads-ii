-- 00: CONFIGURACIÓN INICIAL DE LA BASE Y CREACIÓN DEL ESQUEMA.
 
-- PASOS PREVIOS MANUALES (comentados porque NO SE EJECUTAN al aplicar la migración).

-- 1. En PowerShell, conectarse a la base administrativa postgres:
--    psql -h localhost -p 5432 -U postgres -d postgres
--    Se solicitará la contraseña del usuario postgres si la autenticación lo exige.

-- 2. Dentro de psql, comprobar si ya existen el usuario y la base:
--    \du
--    \l

-- 3. Solo si el usuario NO existe, crearlo dentro de psql:
--    CREATE USER legajos_usuario;
--    \password legajos_usuario
--    El segundo comando solicita la contraseña sin dejarla escrita en el SQL.
--    Si la cuenta ya existe, reutilizarla sin recrearla ni cambiar su contraseña.

-- 4. Solo si legajos NO existe, crearla dentro de psql:
--    CREATE DATABASE legajos
--        WITH OWNER = legajos_usuario
--             ENCODING = 'UTF8'
--             TEMPLATE = template0;
--    El usuario postgres necesita privilegios para crear el usuario y la base. 

-- 5. Dentro de psql, cambiar a legajos usando el propietario del proyecto:
--    \connect legajos legajos_usuario localhost 5432
--    SELECT current_database(), current_user;

--    Debe mostrar legajos y legajos_usuario antes de crear el esquema y las tablas.
--    Alternativa desde PowerShell, iniciando otra conexión:
--    psql -h localhost -p 5432 -U legajos_usuario -d legajos
 
-- INICIO DEL SQL EJECUTABLE COMO MIGRACIÓN TRANSACCIONAL.
-- La creación de la base requiere el paso previo: el migrador debe conectarse
-- a legajos antes de ejecutar este bloque.
CREATE SCHEMA IF NOT EXISTS app;
