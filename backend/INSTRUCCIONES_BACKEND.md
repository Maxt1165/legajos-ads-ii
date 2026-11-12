# Backend — Sistema de Legajos (UNP) — Versión completa y funcional

**Fecha:** 5 de noviembre de 2026  
**Ruta:** `C:\Users\ACER\Desktop\Proyecto ADS\legajos-ads-ii\backend`  
**Tecnología:** Rust + Axum + SQLx + PostgreSQL + Argon2  

---

## 1. Estructura del proyecto

```
backend/
├── src/
│   ├── main.rs              # Punto de entrada: CORS, servidor Axum, puerto
│   ├── lib.rs               # Módulos raíz
│   ├── bin/
│   │   └── crear_admin.rs   # Binario para crear el primer administrador
│   ├── config/
│   │   ├── mod.rs
│   │   ├── app_state.rs     # Estado compartido (todos los repositorios)
│   │   ├── database.rs      # Conexión PostgreSQL (schema app)
│   │   └── migrations.rs    # Ejecuta migraciones SQL al arrancar
│   ├── entities/            # Structs de filas y JSON
│   │   ├── actividad.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── criterio_calificacion.rs
│   │   ├── docente.rs
│   │   ├── evaluacion.rs
│   │   ├── item.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── documento.rs
│   │   ├── resultado.rs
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
│   │   ├── criterio_calificacion.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── resultado.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   └── validacion.rs
│   ├── repositories/        # Única capa que toca la base de datos
│   │   ├── actividad.rs
│   │   ├── comision.rs
│   │   ├── convocatoria.rs
│   │   ├── criterio_calificacion.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── item.rs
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
│   │   ├── criterio_calificacion.rs
│   │   ├── documento.rs
│   │   ├── evaluacion.rs
│   │   ├── item.rs
│   │   ├── legajo.rs
│   │   ├── merito.rs
│   │   ├── resultado.rs
│   │   ├── tabla.rs
│   │   ├── usuario.rs
│   │   ├── validacion.rs
│   │   └── mod.rs           # Router principal con middleware de sesión
│   └── auth/                # Login, sesión por cookie, Argon2, rate limit
│       ├── login.rs
│       ├── logout.rs
│       ├── mod.rs
│       ├── password.rs
│       └── rate_limit.rs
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
├── Cargo.toml               # Dependencias
├── build.rs                 # Recompilar al cambiar migraciones
├── Dockerfile
├── docker-compose.yml       # PostgreSQL local para desarrollo
└── README.md                # Documentación original
```

---

## 2. Qué se agregó respecto a la versión original

| Área | Qué se agregó |
|------|---------------|
| **Tablas BD** (migraciones 4, 5, 6) | `legajodocente`, `registromerito`, `versiondocumento`, `evaluacion`, `puntuerubro`, `validacion`, `observacion`, `comisionevaluadora`, `miembrocomision` |
| **Entidades Rust** (10 archivos) | `legajo`, `merito`, `documento`, `evaluacion`, `comision`, `validacion`, `item`, `criterio_calificacion`, `resultado` |
| **Repositorios** (8 archivos) | `legajo`, `merito`, `documento`, `evaluacion`, `comision`, `validacion`, `item`, `criterio_calificacion` |
| **Handlers** (8 archivos) | CRUD de legajos, méritos, documentos, evaluaciones, puntajes, comisiones, miembros, validaciones, observaciones, ítems, criterios, resultados |
| **Rutas** (8 archivos + `mod.rs`) | `/api/legajos`, `/api/meritos`, `/api/documentos`, `/api/evaluaciones`, `/api/comisiones`, `/api/validaciones`, `/api/observaciones`, `/api/items`, `/api/criterios-calificacion`, `/api/resultados` |
| **Binario** | `src/bin/crear_admin.rs` — crear el primer administrador |
| **CORS** | Agregados métodos `PATCH` y headers `AUTHORIZATION`, `ACCEPT`, `COOKIE` |
| **AppState** | Incluye todos los repositorios |

---

## 3. Endpoints disponibles

### Autenticación (público)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Iniciar sesión (cookie `legajos_session`) |
| `POST` | `/api/auth/logout` | Cerrar sesión |
| `GET` | `/api/auth/me` | Restaurar sesión (requiere cookie) |

### Administración (rol Administrador)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/admin/usuarios` | Listar/crear usuarios |
| `PUT` | `/api/admin/usuarios/{id}` | Actualizar usuario |
| `GET` | `/api/admin/roles` | Listar roles |
| `GET` | `/api/admin/docentes` | Listar docentes |
| `GET/POST` | `/api/admin/convocatorias` | Listar/crear convocatorias |
| `PUT` | `/api/admin/convocatorias/{id}/estado` | Cambiar estado de convocatoria |
| `GET` | `/api/admin/facultades` | Listar facultades |
| `GET` | `/api/admin/tablas` | Listar tablas de calificaciones |
| `GET` | `/api/admin/tablas/{id}` | Detalle de tabla |
| `PUT` | `/api/admin/tablas/{id}/publicar` | Publicar tabla |

### CU13 — Tabla de calificaciones (ítems y criterios)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/items?rubro_id=` | Listar/crear ítems de un rubro |
| `GET/PUT/DELETE` | `/api/items/{id}` | Obtener/actualizar/eliminar ítem |
| `GET/POST` | `/api/criterios-calificacion?item_id=` | Listar/crear criterios de un ítem |
| `GET/PUT/DELETE` | `/api/criterios-calificacion/{id}` | Obtener/actualizar/eliminar criterio |

### CU01-CU02 — Legajos y méritos (docente)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/legajos` | Listar/crear legajos |
| `GET/DELETE` | `/api/legajos/{id}` | Obtener/eliminar legajo |
| `PATCH` | `/api/legajos/{id}/estado` | Cambiar estado (Borrador/Presentado/…) |
| `GET/POST` | `/api/meritos?legajo_id=` | Listar/crear méritos de un legajo |
| `PUT/DELETE` | `/api/meritos/{id}` | Actualizar/eliminar mérito |

### Documentos/evidencias
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/documentos?merito_id=` | Listar/subir versiones de documento |
| `DELETE` | `/api/documentos/{id}` | Eliminar documento |

### CU05-CU07 — Evaluación y puntajes (comisión)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/evaluaciones` | Listar/crear evaluaciones |
| `GET` | `/api/evaluaciones/legajo/{legajo_id}` | Última evaluación de un legajo |
| `PUT` | `/api/evaluaciones/{id}/puntaje` | Asignar puntaje a un rubro (0..10) |
| `GET` | `/api/evaluaciones/{id}/puntajes` | Listar puntajes de una evaluación |
| `PUT` | `/api/evaluaciones/{id}/estado` | Cambiar estado (Borrador/Completa/En acta) |

### CU11 — Consulta de resultados (docente)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/resultados?docente_id=&convocatoria_id=` | Consultar resultados con puntajes |
| `GET` | `/api/resultados/legajo/{legajo_id}` | Resultado de un legajo específico |

### Comisión evaluadora
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/comisiones` | Listar/crear comisiones |
| `GET/POST` | `/api/comisiones/{id}/miembros` | Listar/agregar miembros |

### CU06-CU08 — Validaciones y observaciones
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET/POST` | `/api/validaciones?documento_id=` | Listar/crear validaciones de documento |
| `GET/POST` | `/api/observaciones?legajo_id=` | Listar/crear observaciones de legajo |
| `PUT` | `/api/observaciones/{id}/corregir` | Marcar observación como corregida |

### RF19 — Registro de actividad
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/actividad` | Registro de actividad (admin: todo; comisión: propia) |

### Salud
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/health` | Responde `ok` |

---

## 4. Cómo ejecutar (Windows)

### Prerrequisitos
- **Rust** (rustup ≥ 1.85)
- **Visual Studio Build Tools** (carga "Desarrollo para el escritorio con C++")
- **PostgreSQL local** (≥ 14). Docker Desktop es opcional (alternativa vía `docker-compose.yml`).

### Pasos

```powershell
# 1. Ir al directorio del backend
cd "C:\Users\ACER\Desktop\Proyecto ADS\legajos-ads-ii\backend"

# 2. Crear la base de datos (una sola vez)
#    Opción A: en pgAdmin → clic derecho en Bases de datos → Crear → "legajos"
#    Opción B: en psql/pgAdmin:  CREATE DATABASE legajos;
#    (Alternativa con Docker: docker compose up -d)

# 3. Configurar variables de entorno
copy .env.example .env
# Editar .env con las credenciales locales:
#   DATABASE_URL=postgres://postgres:<tu_clave>@localhost:5432/legajos
#   (además: FRONTEND_URL, PORT, COOKIE_SECURE)

# 4. Verificar compilación
cargo check

# 5. Ejecutar el servidor
cargo run --bin backend

# 6. (En otra terminal) Crear el primer administrador
cargo run --bin crear_admin
#    Credenciales de demo acordadas: legajos@unp.edu.pe / Legajos2026!

# 7. (Opcional) Cargar datos de demo
# Ejecutar database/datos_demo.sql con psql o DBeaver contra la base "legajos"
```

El servidor escucha en `http://localhost:3000`. Al arrancar crea el esquema `app` y aplica
las migraciones automáticamente (6 migraciones). Verificado en PostgreSQL local sin Docker.

---

## 5. Conectar con el frontend

- El frontend debe enviar peticiones con `credentials: 'include'` (la sesión viaja en cookie `HttpOnly` `legajos_session`).
- Login: `{ correo, password, recordar, rol? }` → `{ usuario, rol_activo, roles }`.
- `restore()` → `GET /api/auth/me` (401 si no hay sesión). `signOut()` → `POST /api/auth/logout`.
- Los campos de la API van en `snake_case` (`correo_institucional`, `docente_id`, `fecha_apertura`, etc.). El frontend usa `camelCase`: se necesita una capa de mapeo o adaptar los nombres del frontend.
- `FRONTEND_URL` del `.env` debe coincidir con el origen del frontend (Vite: `http://localhost:5173`).

---

## 6. Almacenamiento de archivos

Los documentos/evidencias se guardan como **data-URL base64** en la columna `contenido_base64` de `versiondocumento`. Funciona para desarrollo/demo. En producción, mover a S3, Azure Blob o disco del servidor y guardar solo la ruta/URL en la BD.

---

## 7. Pendientes que aún requieren decisión o ajuste manual

| Ítem | Estado | Observación |
|------|--------|-------------|
| `cargo check` | ✅ Hecho | Pasa limpio (sin errores ni advertencias) tras corregir rutas duplicadas y `bind_count`. |
| Servidor levantado | ✅ Hecho | `cargo run --bin backend` corre en `http://0.0.0.0:3000` con PostgreSQL local (sin Docker). |
| Migraciones aplicadas | ✅ Hecho | 6 migraciones en el esquema `app`. Se movió `ComisionEvaluadora` a la migración 5 (FK de `Evaluacion`). |
| Primer administrador | ✅ Hecho | `cargo run --bin crear_admin`: `legajos@unp.edu.pe` / `Legajos2026!`. |
| Mapeo `snake_case` ↔ `camelCase` | ⏳ Pendiente | La API usa `snake_case`; el frontend usa `camelCase`. |
| Almacenamiento de archivos | ⏳ Pendiente | Actualmente base64 en BD. Decidir S3/disco para producción. |
| Puntajes con `rust_decimal` | ⏳ Pendiente | Actualmente `f64`. Reglamento exige sin redondeo. |
| Permisos por rol | ⏳ Provisional | `migrations/3_datos_iniciales.sql` tiene reparto provisional. |
| Datos de demo | ⏳ Relleno | `database/datos_demo.sql` tiene valores de relleno. |
| Binario `crear_admin` | ✅ Hecho | `src/bin/crear_admin.rs` creado. |
| CRUD completo CU13 | ✅ Hecho | Ítems y criterios implementados. |
| CU11 resultados | ✅ Hecho | Endpoints de consulta de resultados creados. |

---

## 8. Próximo paso sugerido

1. ~~Ejecutar `cargo check`~~ ✅ Compilación verificada y limpia.
2. ~~Levantar PostgreSQL con Docker~~ ✅ Se usa PostgreSQL local (base `legajos` creada por pgAdmin).
3. ~~Ejecutar `cargo run --bin crear_admin`~~ ✅ Administrador creado con `Legajos2026!`.
4. ~~Ejecutar `cargo run`~~ ✅ Servidor corriendo en `http://localhost:3000`.
5. En el frontend, configurar `SessionGateway` en modo `server` y reemplazar gradualmente `localStorage` por llamadas reales a los endpoints del backend (tarea de Lesly).
6. Definir con Lesly el reparto Rust/Procedimientos SQL (`sp_calcular_puntaje_rubro`, `sp_recalcular_total_evaluacion`, etc.) y la unificación de esquema con sus scripts (`public` vs `app`).
