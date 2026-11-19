# Backend — Sistema de Legajos (UNP)

> Inventario actualizado: [API.md](API.md). Ya están montadas las rutas del esquema app: docentes, catálogo, expedientes y evaluación mediante procedimientos. Los apartados históricos siguientes describen la primera versión. Para iniciar: `cargo run --bin backend`.

Rust + Axum + SQLx + PostgreSQL. Misma estructura por capas que el backend de ejemplo:

```
routes/        URLs → qué handler responde            (routes/usuario.rs …)
handlers/      valida la petición, llama al repo      (handlers/usuario.rs …)
repositories/  única capa que toca la base de datos   (repositories/usuario.rs …)
entities/      structs de filas y de JSON             (entities/usuario.rs …)
auth/          login, sesión por cookie, Argon2, límite de intentos
config/        conexión, migraciones, AppState
error.rs       AppError: un solo tipo de error para toda la API
migrations/    SQL numerado (nunca se edita una migración ya aplicada)
```

> **Estado:** compilable y funcional. `cargo check` pasa limpio (sin errores ni advertencias).
> Probado con PostgreSQL local (sin Docker): `cargo run --bin backend` aplica las migraciones y
> escucha en `http://0.0.0.0:3000`. El primer administrador se creó con `cargo run --bin crear_admin`.

## Qué incluye (primera rebanada)

| Caso de uso | Endpoints |
|---|---|
| CU00 Iniciar sesión | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| CU12 Usuarios y roles | `GET/POST /api/admin/usuarios`, `PUT /api/admin/usuarios/{id}`, `GET /api/admin/roles`, `GET /api/admin/docentes` |
| CU13 Tabla de calificaciones (parte 1) | `GET /api/admin/tablas`, `GET /api/admin/tablas/{id}`, `PUT /api/admin/tablas/{id}/publicar` |
| CU14 Convocatorias | `GET/POST /api/admin/convocatorias`, `PUT /api/admin/convocatorias/{id}/estado`, `GET /api/admin/facultades` |
| RF19 Actividad | `GET /api/actividad?q=` (admin: todo; comisión: lo suyo; docente: 403) |

Cada operación que escribe registra la actividad **en la misma transacción**. La tabla
`registroactividad` es de solo escritura (trigger, RNF12). `GET /health` responde `ok`.

## Cómo correrlo (Windows)

1. Instalar **Rust** (`rustup`, versión ≥ 1.85) y las **Visual Studio Build Tools** (carga "Desarrollo para el escritorio con C++").
2. Tener **PostgreSQL local** (≥ 14). Crear la base de datos `legajos` (por pgAdmin o `CREATE DATABASE legajos;`). Alternativa con Docker: `docker compose up -d`.
3. `copy .env.example .env` y ajustar `DATABASE_URL` con las credenciales locales (`postgres://postgres:<tu_clave>@localhost:5432/legajos`).
4. `cargo run --bin backend` — crea el esquema `app`, aplica las migraciones y escucha en `http://localhost:3000`.
5. En otra terminal: `cargo run --bin crear_admin` (primer administrador; usar p. ej. `legajos@unp.edu.pe` / `Legajos2026!`).
6. *(Opcional, demo)* ejecutar `database/datos_demo.sql` con DBeaver/psql: docentes y la convocatoria 2026-II.
7. `cargo test` — pruebas de validaciones (no necesitan base de datos).

Nota: el servidor corre con `cargo run --bin backend` (o `cargo run`, que arranca el mismo binario por defecto).

Probar sin frontend (PowerShell):
```powershell
curl.exe -i -c c.txt -H "Content-Type: application/json" -d "{\"correo\":\"tu@unp.edu.pe\",\"password\":\"tu_clave\"}" http://localhost:3000/api/auth/login
curl.exe -b c.txt http://localhost:3000/api/admin/usuarios
```

## Conectar con el frontend (modo `server` de SessionGateway)

- Las peticiones deben ir con `credentials: 'include'` (la sesión viaja en una cookie `HttpOnly`).
- Login: `{ correo, password, recordar, rol? }` → `{ usuario, rol_activo, roles }`.
  Sin `rol`, entra con Administrador > Comisión > Docente.
- `restore()` → `GET /api/auth/me` (401 si no hay sesión). `signOut()` → `POST /api/auth/logout`.
- Los campos de la API van en `snake_case` (`correo_institucional`, `docente_id`…); el frontend usa `camelCase`: hace falta una capa de mapeo.
- `FRONTEND_URL` del `.env` debe coincidir con el origen del frontend (Vite: `http://localhost:5173`).

## Qué se cambió respecto al ejemplo y por qué

- **No se borra el esquema** si cambian las migraciones (el ejemplo hace `DROP SCHEMA … CASCADE`).
- **Sesiones de usuario con rol** (`sesion`, `usuariorol`) en vez de una tabla `admin`; el middleware deja
  el usuario y su rol disponibles y cada handler llama a `exigir_rol(...)`.
- **`AppError`** en vez de devolver `e.to_string()` al cliente (los detalles internos van al log).
- Auditoría transaccional, hash del token de sesión, sesión cerrada al desactivar la cuenta o cambiar la contraseña.

## Siguiente (en este orden)

1. **CU13 completo**: crear versión (clonar tabla con rubros, ítems y criterios), CRUD de `item` y `criterioCalificacion`,
   cargar los criterios del reglamento (están en `frontend/src/features/admin/model.ts`) y bloquear tablas usadas por una convocatoria.
2. **CU11 consulta de resultados** y, antes, el modelo de evaluación.
3. **Legajo y méritos** (CU01–CU02): `legajodocente`, `registromerito`, `documento` / `versiondocumento` (decidir dónde se guardan los archivos).
4. **Postulación** y plazos, **observaciones y subsanación** (CU03–CU04), **validación** (CU06), **evaluación y puntajes** (CU05, CU07), **informes** (CU08–CU09).
5. Comisión: `comisionevaluadora` y `miembrocomision` (hoy el rol "Comisión" no está ligado a un departamento ni a una convocatoria).

## Pendientes que hay que decidir con el equipo

- Dónde se almacenan los PDF/PNG (disco del servidor, S3, o base de datos).
- Permisos por rol: el reparto de `migrations/3_datos_iniciales.sql` es **provisional**.
- Los datos de `database/datos_demo.sql` (categoría, modalidad, régimen, fecha) son **de relleno**.
- Puntajes: hoy `f64`; el motor de cálculo debería usar `rust_decimal` (el reglamento exige sin redondeo).
- Calendario/plazos (3 días hábiles) y circuito de órganos: siguen abiertos en las notas del proyecto.
