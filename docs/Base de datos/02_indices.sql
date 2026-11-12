-- 02: índices adicionales; las PK y UNIQUE de 01 ya generan sus índices.
CREATE UNIQUE INDEX ux_usuario_admin_activo ON app.Usuario (esAdministrador)
    WHERE esAdministrador = TRUE AND activo = TRUE;

CREATE UNIQUE INDEX ux_miembro_vigente ON app.MiembroComision (idComision, idUsuario)
    WHERE fechaTermino IS NULL;

CREATE UNIQUE INDEX ux_tabla_activa ON app.TablaCalificaciones (activa)
    WHERE activa = TRUE;
