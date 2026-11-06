# Backend — Sistema de Legajos (UNP) — Versión completa y funcional

## Estructura del proyecto (backend)

```
backend/
├── src/
│   ├── main.rs              # Punto de entrada: CORS, servidor Axum, puerto
│   ├── lib.rs               # Módulos raíz
│   ├── config/
│   │   ├── mod.rs
│   │   ├── app_state.rs     # Estado compartido (todos los repositorios)
│   │   ├── database.rs      # Conexión PostgreSQL (schema app)
│   │   └── migrations.rs    # Ejecuta migraciones SQL al arrancar
│   ├── entities/            # Structs de filas y JSON (FromRow / Serialize / Deserialize)
│   │   ├── actividad.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── docente.rs
│   │   ├── evaluacion.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── documento.rs
│   │   ├── rol.rs
│   │   ├── sesion.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   └── validacion.rs
│   ├── error.rs             # AppError (único tipo de error, códigos HTTP)
│   ├── handlers/            # Valida petición, llama al repositorio
│   │   ├── actividad.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   └── validacion.rs
│   ├── repositories/        # Única capa que toca la base de datos
│   │   ├── actividad.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── sesion.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   └── validacion.rs
│   ├── routes/              # URLs → handlers
│   │   ├── actividad.rs
│   │   ├── auth.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   ├── validacion.rs
│   │   └── mod.rs           # Router principal con middleware de sesión
│   └── auth/                # Login, sesión por cookie, Argon2, rate limit
│       ├── login.rs
│       ├── logout.rs
│       ├── mod.rs
│       ├── password.rs
│   │   ├── rate_limit.rs
│   │   └── session.rs
├── migrations/              # SQL numerado (nunca editar una ya aplicada)
│   ├── 1_identidad_y_auditoria.sql
│   ├── 2_tabla_calificaciones_y_convocatoria.sql
│   ├── 3_datos_iniciales.sql
│   ├── 4_legajos_y_meritos.sql
│   ├── 5_evaluaciones_y_observaciones.sql
│   └── 6_comisiones_y_miembros.sql
├── database/
│   └── datos_demo.sql       # Datos de relleno para desarrollo
├── .env.example             # Copiar a .env antes de ejecutar
├── Cargo.toml               # Dependencias (axum, sqlx, tokio, argon2, etc.)
├── build.rs                 # Recompilar al cambiar migraciones
├── docker-compose.yml       # PostgreSQL local para desarrollo
├── Dockerfile
└── README.md                # Documentación original
```

## Qué se agregó respecto a la versión original

| Área | Qué se agregó |
|------|---------------|
| **Tablas BD** | `legajodocente`, `registromerito`, `versiondocumento`, `evaluacion`, `puntuerubro`, `validacion`, `observacion`, `comisionevaluadora`, `miembrocomision` |
| **Entidades Rust** | `legajo`, `merito`, `documento`, `evaluacion`, `comision`, `validacion` |
| **Repositorios** | `legajo`, `merito`, `documento`, `evaluacion`, `comision`, `validacion` (incluye observaciones) |
| **Handlers** | CRUD de legajos, méritos, documentos, evaluaciones, puntajes, comisiones, miembros, validaciones, observaciones |
| **Rutas** | `/api/legajos`, `/api/meritos`, `/api/documentos`, `/api/evaluaciones`, `/api/comisiones`, `/api/validaciones`, `/api/observaciones` |
| **CORS** | Agregados métodos `PATCH` y headers `AUTHORIZATION`, `ACCEPT`, `COOKIE` |
| **AppState** | Incluye todos los nuevos repositorios |

## Endpoints disponibles

### Autenticación (público)
- `POST /api/auth/login` — iniciar sesión (cookie `legajos_session`)
- `POST /api/auth/logout` — cerrar sesión
- `GET /api/auth/me` — restaurar sesión (requiere cookie)

### Administración (requiere rol Administrador)
- `GET/POST /api/admin/usuarios` — listar/crear usuarios
- `PUT /api/admin/usuarios/{id}` — actualizar usuario
- `GET /api/admin/roles` — listar roles
- `GET /api/admin/docentes` — listar docentes
- `GET/POST /api/admin/convocatorias` — listar/crear convocatorias
- `PUT /api/admin/convocatorias/{id}/estado` — cambiar estado
- `GET /api/admin/facultades` — listar facultades
- `GET /api/admin/tablas` — listar tablas de calificaciones
- `GET /api/admin/tablas/{id}` — detalle de tabla
- `PUT /api/admin/tablas/{id}/publicar` — publicar tabla
- `GET /api/actividad` — registro de actividad (admin: todo; comisión: propia)

### Legajos y méritos (docente)
- `GET /api/legajos` — listar legajos
- `POST /api/legajos` — crear legajo para una convocatoria
- `GET /api/legajos/{id}` — obtener legajo
- `PATCH /api/legajos/{id}/estado` — cambiar estado (Borrador/Presentado/…)
- `DELETE /api/legajos/{id}` — eliminar legajo
- `GET /api/meritos?legajo_id=` — listar méritos de un legajo
- `POST /api/meritos` — crear mérito
- `PUT /api/meritos/{id}` — actualizar mérito
- `DELETE /api/meritos/{id}` — eliminar mérito

### Documentos/evidencias
- `GET /api/documentos?merito_id=` — listar versiones de documento
- `POST /api/documentos` — subir versión (contenido base64)
- `DELETE /api/documentos/{id}` — eliminar documento

### Evaluación (comisión)
- `GET /api/evaluaciones` — listar evaluaciones
- `POST /api/evaluaciones` — crear evaluación
- `GET /api/evaluaciones/legajo/{legajo_id}` — última evaluación de un legajo
- `PUT /api/evaluaciones/{id}/puntaje` — asignar puntaje a un rubro (0..10)
- `GET /api/evaluaciones/{id}/puntajes` — listar puntajes
- `PUT /api/evaluaciones/{id}/estado` — cambiar estado (Borrador/Completa/En acta)

### Comisión
- `GET /api/comisiones` — listar comisiones
- `POST /api/comisiones` — crear comisión
- `GET /api/comisiones/{id}/miembros` — listar miembros
- `POST /api/comisiones/{id}/miembros` — agregar miembro

### Validaciones y observaciones
- `GET /api/validaciones?documento_id=` — listar validaciones
- `POST /api/validaciones` — validar documento (aprobado/observado/rechazado)
- `GET /api/observaciones?legajo_id=` — listar observaciones
- `POST /api/observaciones` — registrar observación
- `PUT /api/observaciones/{id}/corregir` — marcar como corregida

### Salud
- `GET /health` — responde `ok`

## Cómo ejecutar (Windows)

1. **Instalar Rust** (rustup ≥ 1.85) y **Visual Studio Build Tools** (carga "Desarrollo para el escritorio con C++").

2. **Levantar PostgreSQL** con Docker:
   ```powershell
   cd "C:\Users\ACER\Desktop\Proyecto ADS\legajos-ads-ii\backend"
   docker compose up -d
   ```

3. **Configurar variables de entorno**:
   ```powershell
   copy .env.example .env
   ```
   Editar `.env` si es necesario (`DATABASE_URL`, `FRONTEND_URL`, `PORT`, `COOKIE_SECURE`).

4. **Compilar y ejecutar**:
   ```powershell
   cargo check      # verificar que no haya errores de compilación
   cargo run        # arranca el servidor en http://localhost:3000
   ```

5. **(Opcional) Datos de demo**: ejecutar `database/datos_demo.sql` con psql o DBeaver contra la base `legajos` (schema `app`).

6. **Crear primer administrador**: el README menciona `cargo run --bin crear_admin`; si no existe ese binario, crear el usuario directamente en la BD o agregar el binario.

## Conectar con el frontend

- El frontend debe enviar peticiones con `credentials: 'include'` (la sesión viaja en cookie `HttpOnly`).
- Login: `{ correo, password, recordar, rol? }` → `{ usuario, rol_activo, roles }`.
- `restore()` → `GET /api/auth/me` (401 si no hay sesión). `signOut()` → `POST /api/auth/logout`.
- Los campos de la API van en `snake_case` (`correo_institucional`, `docente_id`, `fecha_apertura`, etc.). El frontend usa `camelCase`: se necesita una capa de mapeo o adaptar los nombres del frontend.
- `FRONTEND_URL` del `.env` debe coincidir con el origen del frontend (Vite: `http://localhost:5173`).

## Almacenamiento de archivos

Los documentos/evidencias se guardan como **data-URL base64** en la columna `contenido_base64` de la tabla `versiondocumento`. Esto funciona para desarrollo/demo. En producción, mover el almacenamiento a S3, Azure Blob o disco del servidor y guardar solo la ruta/URL en la BD.

## Pendientes (decidir con el equipo)

- Permisos por rol: el reparto en `migrations/3_datos_iniciales.sql` es provisional.
- Datos de `database/datos_demo.sql` son valores de relleno.
- Puntajes: actualmente `f64`; el reglamento exige `rust_decimal` (sin redondeo).
- Calendario/plazos (3 días hábiles) y circuito de órganos: siguen abiertos.
