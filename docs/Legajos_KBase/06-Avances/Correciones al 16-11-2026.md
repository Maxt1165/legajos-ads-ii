## Frontend
### Usarios y Roles
- En el registro de usuario, el campo de las contraseñas está descuadrado del de confirmar
- No hay botón de cerrar sesión, implementar después de verificar que existe endpoint para cerrar sesión
- Qquitar botón de Limpiar filtros y reemplazar por una flecha de recarga a la esquina superior derecha del contenedor de búsqueda. Reemplazar el botón de limpiar filtros por una x en un botón rojo. Quita el botón de buscar y reemplázalo por una lupa. El botón de nuevo usario reemplazar su texto por "+ Añadir". Todos estos botones a la derecha en la misma fila que la barra de búsqueda y el filtro de roles.
### Docentes y Organización
- Implementar sistema de pestañas para gestionar los docentes, facultades,departamentos y tipos de documento.
- Vista simplificada de docentes, se mostrará:
	- Primer nombre, inicial del segundo, apellido paterno, inicial del materno
	- la abreviatura del departamento (columna pendiente de implementar en la BD)
	- Modalidad
	- El resto de datos se abrirá en una ventana modal al dar click en un botón abajo a la derecha de la tarjeta del docente con un ojo que simbolizará el ver más datos
- Al lado derecho del botón de ver mas, un boton de lapiz para editar los datos del docente en una ventana modal
- Para facultades, se mostrará en una tabla el código y nombre, con un botón para editar, dentro de este modal de editar, estará el botón de eliminar
- Para departamentos, similar a facultad, una tabla con la facultad (omitiendo la palabra "Facultad" si viene con los datos), el nombre del departamento, y un botón para editar que dentro también tendrá su botón de eliminar
- El orden de las pestañas será: Docentes, Tipo de Documento, Departamentos y Facultades
### Convocatorias
- Sistema de pestañas en el orden de: Convocatorias, Comisiones, Miembros de Comisión, Asignaciones
### Tabla de calificaciones
- Diseño de dos pestañas: Tabla actual, gestionar tablas
- La pestaña de tabla actual mantendrá el campo de elegir una tabla, pero siempre elegirá la última por defecto
- mejorar la disposición de la tabla, es poco intuitiva y desordenada
- En Gestionar tablas se podrá ver el historial completo de las tablas con sus fechas de creacion y actualizacion, segun la que se seleccione y actualice, se creará una nueva versión como registro en la BD (contrastar y normalizar con la BD)
### Actividad
- Será a modo de tabla
- El id de la operación
- Mostrar formato de fecha y hora corta 
- La operación
- El usuario (pero no como id, sino con su nombre)
- Un botón para ver todos los detalles de la operación
- Una barra de búsqueda para buscar según id de operación, id de usuario, nombre de usuario, tipo de operación, o entre un rango de fechas

### Verificación de alcance en Frontend (implementable directamente sin tocar Backend)
- **Usuarios y Roles (100 % resoluble en Frontend):**
	- **Alineación de contraseñas (`frontend/src/features/admin/UserForm.tsx` y `frontend/src/styles/components.css`):** el campo `Contraseña inicial` tiene `hint` (3 filas internas en `.ui-field`) y `Confirmar contraseña` no tiene `hint` (2 filas internas). Como `.ui-field` usa `display: grid` dentro de `.grid.gap-4.md:grid-cols-2` sin `items-start` ni `align-content: start`, el segundo campo estira sus filas. Se corrige en CSS/JSX con `items-start` o `align-content: start`.
	- **Botón de cerrar sesión (`frontend/src/components/layout/WorkspaceLayout.tsx`):** el endpoint **`POST /api/auth/logout` ya existe y funciona** en `backend/src/routes/auth.rs` y `backend/src/auth/logout.rs`, y el cliente ya expone `signOut()` en `SessionProvider.tsx`. Actualmente el botón está al final del `aside.sidebar` y queda fuera de vista al hacer scroll; basta con reubicarlo en `.topbar` o fijar `.sidebar-bottom`.
	- **Barra de búsqueda y botones de acción (`frontend/src/features/admin/ConnectedUsers.tsx`):** cambio puramente visual y de disposición en una sola fila (flecha de recarga arriba a la derecha, lupa para buscar, `✕` en botón `danger` para limpiar filtros y `+ Añadir` para nuevo usuario).
- **Docentes y Organización (parcialmente en Frontend):**
	- **Pestañas (`Docentes`, `Tipo de Documento`, `Departamentos`, `Facultades`):** implementable en `frontend/src/features/connected/WorkspaceScreens.tsx` (`route === 'docentes'`).
	- **Tarjeta de docente y modales («Ver más» con ojo y «Editar» con lápiz):** el formateo del nombre (`Primer nombre + inicial del segundo + apellido paterno + inicial del materno`), la visualización de `modalidad` y los dos modales (`GET`/`PATCH /api/docentes/{id}`) se resuelven en el frontend. **Solo falta en BD/Backend la abreviatura del departamento.**
	- **Tablas y modales de Facultades y Departamentos:** `GET`, `POST`, `PATCH/PUT` y `DELETE` ya existen en `/api/facultades`, `/api/departamentos` y `/api/tipos-documento`. El recorte del prefijo `"Facultad "` o `"Facultad de "` al mostrar el nombre de la facultad en la tabla de departamentos se resuelve en el frontend.
- **Convocatorias (100 % resoluble en Frontend):**
	- **Sistema de pestañas (`Convocatorias`, `Comisiones`, `Miembros de Comisión`, `Asignaciones`):** implementable directamente en `WorkspaceScreens.tsx` (`route === 'procesos'`) sobre los endpoints actuales.
- **Tabla de calificaciones (parcialmente en Frontend):**
	- **Dos pestañas (`Tabla actual`, `Gestionar tablas`), selección por defecto de la última tabla y rediseño visual:** implementable en `frontend/src/features/connected/Catalog.tsx` seleccionando por defecto la tabla activa o de mayor `id`/`fecha_en_vigencia` al cargar `GET /api/tablas` y estructurando `CatalogTree` (`GET /api/tablas/{id}/catalogo`). **El historial con fechas de creación/actualización y la creación automática de nueva versión al editar requieren cambios en BD/Backend.**
- **Actividad (parcialmente en Frontend):**
	- **Disposición en tabla, ID de operación, fecha/hora corta y operación:** implementables en el frontend sobre `GET /api/actividad`. **El nombre del usuario, el modal de detalles completos (`antes`/`despues`) y la búsqueda completa en servidor requieren cambios en Backend.**

## Backend
### 1. Docentes y Organización — Abreviatura de Departamento y edición de claves foráneas
- **Base de datos (`backend/migrations/1_tablas.sql`):**
	- La tabla `app.DepartamentoAcademico` actualmente solo define `(id, idFacultad, nombre)`. Se debe añadir la columna `abreviatura VARCHAR(15) NOT NULL UNIQUE` (o `codigoDepartamento`, análogo a `codigoFacultad CHAR(3)` en `app.Facultad`) y actualizar los datos semilla.
- **API (`backend/src/api/resources.rs` y `backend/src/repositories/usuario.rs`):**
	- Exponer `("abreviatura", "abreviatura")` en el recurso `"departamentos"` dentro de `RESOURCES`.
	- Incluir `abreviatura_departamento` en la consulta de `GET /api/admin/docentes` o cruzar en el frontend con `GET /api/departamentos`.
	- **Edición de relaciones (`backend/src/api/mod.rs`, línea 36):** actualmente `input()` rechaza en `PATCH/PUT` cualquier campo que inicie con `id_` (`update && key.starts_with("id_")`). En el modal de edición de **Docente** o **Departamento** se requiere cambiar de departamento o de facultad a través del nombre, se debe habilitar la actualización de esas claves foráneas para el rol `Administrador`.

### 2. Tabla de Calificaciones — Historial de fechas y versionado automático en BD
- **Contraste con la BD actual (`backend/migrations/1_tablas.sql`, líneas 130–140):**
	- `app.TablaCalificaciones` solo posee `id`, `resolucion`, `fechaEnVigencia`, `fechaCese`, `activa` y `puntajeMinimo`. **No existen columnas `fechaCreacion` ni `fechaActualizacion`**, y tanto `resolucion` como `fechaEnVigencia` tienen restricción `UNIQUE`.
	- Además, en `backend/src/api/access.rs` (`catalog_unlocked`), `PATCH/PUT` sobre `tablas`, `rubros`, `subrubros` o `items` realiza un `UPDATE` directo y bloquea la edición si la tabla está vinculada a alguna convocatoria. No existe clonado ni generación automática de versiones.
- **Cambios requeridos en BD y Backend:**
	1. **Normalizar `app.TablaCalificaciones` (`backend/migrations/`):**
		- Añadir `fechaCreacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP` y `fechaActualizacion TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP` (y opcionalmente `version SMALLINT NOT NULL DEFAULT 1` o `idTablaOrigen SMALLINT REFERENCES app.TablaCalificaciones(id)`).
		- Ajustar la restricción `UNIQUE` de `resolucion` y `fechaEnVigencia` (por ejemplo, `UNIQUE (resolucion, version)`) para permitir que una nueva versión conserve la resolución o fecha de vigencia cuando se actualiza el catálogo.
	2. **Endpoint / procedimiento de nueva versión (`backend/src/api/procedures.rs` y `5_procedimientos_almacenados.sql`):**
		- Implementar un procedimiento almacenado o transacción en `POST /api/tablas/{id}/versionar` (o al actualizar desde «Gestionar tablas») que clone la fila de `app.TablaCalificaciones` junto con sus `app.Rubro`, `app.SubRubro` y `app.Item`, aplique los cambios solicitados, marque `activa = FALSE` y `fechaCese = CURRENT_DATE` en la versión anterior si la nueva pasa a ser la vigente, y registre la operación en `app.Auditoria`.

### 3. Actividad — Nombre de usuario, detalles de operación y filtros de búsqueda
- **Estado actual del endpoint (`backend/src/api/procedures.rs`, líneas 76–80):**
	- `GET /api/actividad` ejecuta `SELECT jsonb_build_object('id', a.id, 'usuario_id', a.idusuario, 'operacion', a.accion, 'fecha_hora', a.fechahora, 'version_documento_id', a.idversiondoc) FROM app.auditoria a ... LIMIT 200`.
	- No devuelve el nombre del usuario, no devuelve `idSesionUsuario`, `antes` ni `despues` (para evitar filtrar `contrasenaHash`), y no recibe parámetros de filtrado.
- **Cambios requeridos en Backend (`backend/src/api/procedures.rs`):**
	1. **Incluir datos del usuario mediante `JOIN`:** unir `app.auditoria a` con `app.usuario u ON u.id = a.idusuario` y `LEFT JOIN app.docente d ON d.id = u.iddocente` para devolver en cada fila:
		- `nombre_usuario`: `u.nombreusuario`
		- `usuario_nombre`: `COALESCE(d.nombres || ' ' || d.apellidos, u.nombreusuario)`
	2. **Exponer detalles seguros para el botón «Ver detalles»:** incluir en el JSON de respuesta `sesion_id` (`a.idsesionusuario`), `antes` (`a.antes - 'contrasenahash' - 'contrasenaHash' - 'password'`) y `despues` (`a.despues - 'contrasenahash' - 'contrasenaHash' - 'password'`), eliminando cualquier hash de contraseña antes de serializar.
	3. **Soportar filtros en `GET /api/actividad` (`Query`):** aceptar parámetros opcionales `q` (búsqueda general), `id` (id de operación), `usuario_id`, `usuario` (nombre o username con `ILIKE`), `operacion` (`accion ILIKE`), `desde` y `hasta` (rango sobre `a.fechahora`), además de `limit` y `offset`.

### 4. Convocatorias — Mensajes legibles para restricciones CHECK
- **Estado actual (`backend/src/error.rs`, líneas 35–38, y `backend/migrations/1_tablas.sql`, líneas 151–155):**
	- Ante un código PostgreSQL `23514` (violación de `CHECK`), `AppError::from` reenvía `db.message()` sin traducir. Cuando ocurre en `app.Convocatoria`, el cliente recibe el mensaje técnico en inglés (por ejemplo, `new row for relation "convocatoria" violates check constraint "convocatoria_check2"`).
- **Cambio requerido en Backend (`backend/src/error.rs`):**
	- En la rama `Some("23514")`, evaluar `db.constraint()` antes de usar `mensaje_regla(db.message().to_string())` para devolver mensajes apropiados en español:
		- `"convocatoria_check"`: `"La fecha de cierre debe ser posterior a la fecha de apertura."`
		- `"convocatoria_check1"`: `"Una convocatoria cerrada requiere indicar la fecha de cierre."`
		- `"convocatoria_check2"`: `"Una convocatoria abierta debe tener la fecha de cierre vacía."`

### 5. Flujo de legajos, postulaciones y evaluación — Manejo de duplicados, comisiones y mensajes de error
- **Registro de legajo completo (`POST /api/legajos/completo` y `app.sp_registrar_legajo_completo`):**
	- Actualmente el procedimiento ejecuta `INSERT INTO app.Legajo(idDocente, fechaApertura)` sin verificar si el docente ya posee un legajo abierto (`UNIQUE (idDocente)`), devolviendo `409 Conflict` genérico cuando ya existe.
	- **Cambio requerido:** comprobar si ya existe un `app.Legajo` para `p_docente` (para reutilizarlo al añadir `p_meritos` o devolver un error de dominio explícito en español) y traducir en `backend/src/error.rs` (código `23505`) las restricciones frecuentes del flujo (`legajo_iddocente_key`, `postulacion_idconvocatoria_idlegajo_key`, `informeevaluacion_numero_key`).
- **Validación de pruebas y comisiones en flujo de evaluación (`backend/src/error.rs` y `backend/src/api/access.rs`):**
	- Asegurar mensajes claros en español cuando un usuario `Administrador` (que no figura en `app.miembrocomision`) intenta crear evaluaciones (`POST /api/evaluaciones`), validar, calificar o cerrar un acta (`403`), así como validar que una convocatoria abierta cuente con al menos una comisión evaluadora antes de habilitar asignaciones o advertirlo en la respuesta.

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Hydrogen (Medium) | Fecha: 2026-11-20 11:36:30-05:00
