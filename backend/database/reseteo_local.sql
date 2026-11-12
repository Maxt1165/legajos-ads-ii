-- RESETEO LOCAL: reemplaza el modelo antiguo del backend por el nuevo de Lesly (00-05).
-- Ejecutar UNA VEZ en pgAdmin, conectado a la base "legajos", antes de arrancar el backend.
-- ADVERTENCIA: borra TODAS las tablas y datos del esquema app (incluye el administrador creado).

DROP SCHEMA IF EXISTS app CASCADE;

-- La tabla de control de migraciones de SQLx (puede vivir en public o en app)
DROP TABLE IF EXISTS public._sqlx_migrations;
DROP TABLE IF EXISTS app._sqlx_migrations;

-- Verificación: no debe quedar ninguna tabla del modelo antiguo
-- SELECT table_schema, table_name FROM information_schema.tables
--  WHERE table_schema = 'app';
