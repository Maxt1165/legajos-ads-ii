-- Ejecutar después de 01_creacion_base_datos.sql:
--   psql -U postgres -d legajos -f 02_indices.sql
 
\set ON_ERROR_STOP on
\encoding UTF8
\connect legajos

 
CREATE UNIQUE INDEX ux_usuario_admin_activo ON Usuario (esAdministrador)
    WHERE esAdministrador = TRUE AND activo = TRUE;

CREATE UNIQUE INDEX ux_miembro_vigente ON MiembroComision (idComision, idUsuario)
    WHERE fechaTermino IS NULL;

CREATE UNIQUE INDEX ux_tabla_activa ON TablaCalificaciones (activa)
    WHERE activa = TRUE;
