# UNPEX — Guía técnica consolidada de base de datos, backend y despliegue

> **Propósito.** Reunir los apuntes de desarrollo de UNPEX en una guía de consulta y aprendizaje: qué se eligió, cómo funciona cada componente, por qué se tomó cada decisión y qué se implementó o quedó propuesto.
>
> **Alcance de las fuentes.** Consolidación de `Descripcion de Proceso como Backend.txt`, `Windows PowerShell_CREACIÓN DE TABLAS EN UNPEX.txt` y `Despliegue.txt`. Se eliminaron transcripciones repetidas, comentarios circunstanciales y salidas de consola sin valor explicativo. Los ejemplos de credenciales se sustituyeron por valores ficticios. El esquema SQL del anexo corresponde a una **versión inicial**, no necesariamente a la versión definitiva de la base de datos.

## 1. Visión general del sistema

### 1.1. Objetivo técnico

UNPEX se planteó como una aplicación web con **arquitectura cliente-servidor de tres capas**. La interfaz, la lógica de atención a solicitudes y el almacenamiento permanecen separados para poder desarrollarlos, probarlos y desplegarlos de forma relativamente independiente.

| Capa o componente | Tecnología elegida | Responsabilidad |
|---|---|---|
| Presentación | **React**, **Vite** y **React Router** | Mostrar páginas, navegar entre vistas y realizar solicitudes HTTP. |
| Aplicación | **Rust** y **Axum** | Exponer la API REST, recibir solicitudes y devolver respuestas. |
| Persistencia | **PostgreSQL** | Almacenar la información y garantizar sus relaciones y restricciones. |
| Acceso a datos | **SQLx** | Conectar Rust con PostgreSQL, ejecutar consultas y mapear resultados. |
| Ejecución asíncrona | **Tokio** | Ejecutar tareas `async`, operaciones de red y atención concurrente. |

**Flujo general:**

```text
Usuario
   │
   ▼
React + Vite + React Router
   │ Solicitud HTTP (GET, POST, PUT, PATCH, DELETE)
   ▼
API REST: Axum + Tokio
   │
   ├── Router → Handler → Repository
   │                         │
   │                         ▼
   │                        SQLx
   │                         │
   │                         ▼
   └──────────────────── PostgreSQL
                    (respuesta de vuelta)
```

SQLx **no es una cuarta capa de despliegue**: es la biblioteca que el backend utiliza para comunicarse con la capa de datos.

### 1.2. Razón de esta arquitectura

- **Separación de responsabilidades:** React no necesita conocer la estructura de las tablas ni las consultas SQL. Se comunica con la API mediante contratos HTTP.
- **Mantenibilidad:** la conexión, las rutas, la atención de peticiones y el acceso a datos tienen módulos propios.
- **Colaboración:** los integrantes pueden avanzar en frontend, backend y esquema de datos con menos interferencias.
- **Portabilidad:** el sistema puede reproducirse en otros equipos y, posteriormente, desplegarse en servicios externos.

**Decisión registrada:** la arquitectura base del backend llegó a funcionar con conexión a PostgreSQL, migraciones, servidor HTTP, CORS y operaciones iniciales sobre `Facultad`. Esto no significa que todos los módulos ni todas las operaciones CRUD estuvieran completados.

---

## 2. PostgreSQL: creación y uso de la base de datos

### 2.1. ¿Por qué una base de datos relacional?

El proyecto partió de entidades relacionadas, por ejemplo, una **facultad** que agrupa **programas**, programas que cuentan con **planes curriculares**, planes que contienen **cursos** y cursos que pueden tener **requisitos** y **etiquetas**. PostgreSQL permite expresar estas relaciones mediante claves primarias y foráneas, además de restricciones de integridad.

La elección de PostgreSQL quedó registrada; los documentos no incluyen una evaluación comparativa formal frente a otros motores.

### 2.2. `psql`: diferencia entre la terminal del sistema y la consola SQL

`psql` es el cliente de línea de comandos de PostgreSQL. Desde **PowerShell** se inicia una conexión:

```powershell
psql -h localhost -p 5432 -U postgres -d unpexdb
```

| Opción | Significado |
|---|---|
| `-h localhost` | Servidor al cual conectarse. |
| `-p 5432` | Puerto del servicio PostgreSQL. |
| `-U postgres` | Usuario utilizado para autenticarse. |
| `-d unpexdb` | Base de datos de destino. |

Una vez dentro de `psql`, se introducen **sentencias SQL** y **metacomandos de `psql`**, no un nuevo comando `psql ...`:

```sql
-- Sentencias SQL, terminadas en punto y coma:
CREATE DATABASE unpexdb;

-- Metacomandos de psql (no requieren punto y coma):
\l
\c unpexdb
\q
```

**Dificultades documentadas y su explicación:**

1. **Contraseña incorrecta:** el primer intento de acceso como `postgres` falló por autenticación; una conexión posterior tuvo éxito.
2. **Nombre `unpexDB` frente a `unpexdb`:** PostgreSQL convierte a minúsculas los identificadores *no entrecomillados*. Por ello, `CREATE DATABASE unpexDB;` creó realmente `unpexdb`. Para evitar confusiones se adoptó su uso en minúsculas.
3. **Intentar escribir `psql -U ...` dentro de `psql`:** ese comando corresponde a PowerShell; dentro de la sesión se utiliza `\c` para cambiar de base de datos.
4. **Advertencia de codificación de Windows:** el registro mostraba diferencias entre páginas de códigos 850 y 1252, que pueden afectar la representación de acentos y otros caracteres, aunque no impidieron crear las tablas.

### 2.3. Usuario de aplicación y propiedad de la base de datos

Inicialmente se trabajó con el superusuario `postgres`. Después se creó una cuenta específica para el proyecto, `unpex_usuario`, y se recreó `unpexdb` con esa cuenta como propietaria:

```sql
-- Ejemplo conceptual: sustituir la contraseña por una segura.
CREATE USER unpex_usuario WITH PASSWORD '<CONTRASEÑA_SEGURA>';
CREATE DATABASE unpexdb OWNER unpex_usuario;
```

El registro incluye un `DROP DATABASE` porque una base con ese nombre ya existía. **No debe reproducirse esa instrucción automáticamente**: elimina el contenido de la base de datos y solo procede cuando se ha decidido descartarlo y se cuenta con respaldos si corresponde.

**Razón de la decisión:** emplear una cuenta del proyecto permite configurar el acceso del backend sin usar necesariamente la cuenta administrativa `postgres`. En un entorno real conviene además conceder únicamente los permisos necesarios.

### 2.4. Datos iniciales del dominio

Después de crear las tablas se prepararon archivos para poblar facultades, programas y cursos, tomando como referencia información institucional:

- [Organización académica de la Universidad Nacional de Piura](https://www.unp.edu.pe/organizacion-academica/).
- [Planes de estudio publicados en el portal de transparencia](https://transparencia.unp.edu.pe/facultades/plan-estudio).

Los apuntes también registran una investigación posterior sobre departamentos académicos y modificaciones al esquema. **No se adjuntó el SQL íntegro de esa evolución**, por lo que el anexo conserva únicamente las ocho tablas visibles en la transcripción inicial.

---

## 3. Esquema relacional inicial: entidades y relaciones

### 3.1. Tablas identificadas

| Tabla | Representa | Relaciones principales |
|---|---|---|
| `Facultad` | Unidad académica. | Es referenciada por `Programa`. |
| `Programa` | Programa académico. | Pertenece a `Facultad`; se relaciona con `Curso` y `PlanCurricular`. |
| `Curso` | Curso identificado por código. | Puede tener un programa de origen; participa en `CursoTag` y `PlanCurso`. |
| `Tag` | Etiqueta para clasificar cursos. | Se vincula con `Curso` mediante `CursoTag`. |
| `CursoTag` | Asociación curso-etiqueta. | FK a `Curso` y `Tag`. |
| `PlanCurricular` | Versión de un plan de estudios. | FK a `Programa`; contiene registros de `PlanCurso`. |
| `PlanCurso` | Inclusión de un curso dentro de un plan, con ciclo, créditos y características. | FK a `Curso` y `PlanCurricular`. |
| `Requisitos` | Prerrequisito entre cursos incluidos en planes. | Dos FK a `PlanCurso`. |

**Decisiones de modelado relevantes:**

- `PRIMARY KEY` identifica de forma única los registros.
- `FOREIGN KEY` mantiene referencias válidas entre tablas.
- `NOT NULL` señala campos obligatorios.
- `SERIAL` aparece en varias claves numéricas para generar identificadores automáticamente.
- `CHAR(3)` y `CHAR(6)` se emplearon para códigos académicos de longitud definida.
- `BOOLEAN` expresa propiedades como `activo`, `obligatorio` y `deEspecialidad`.
- `CursoTag` materializa una relación muchos-a-muchos entre cursos y etiquetas.
- `Requisitos` relaciona dos registros de `PlanCurso`: el curso al que se aplica el requisito y el curso requerido.

El SQL original está reproducido, sin los prefijos de consola, en el **Anexo A**. Se evita presentarlo como esquema final porque los apuntes mencionan migraciones posteriores, una entidad `Departamento` y atributos de contenido.

---

## 4. Scripts y migraciones: reproducibilidad de la base de datos

### 4.1. Problema inicial

Crear las tablas manualmente en una instalación local permite experimentar, pero no deja necesariamente registrado **cómo reproducir ese estado** en otro equipo. Si el proyecto es colaborativo, cada integrante podría acabar con una base de datos diferente.

**Decisión:** guardar el esquema y sus cambios en scripts versionados dentro del repositorio.

### 4.2. ¿Qué es una migración?

Una **migración** es un archivo SQL que describe una modificación de la estructura o de los datos de la base de datos. Permite aplicar cambios de manera ordenada y comprobar qué transformaciones ya se ejecutaron.

Flujo adoptado:

```text
Diseño del esquema o cambio requerido
             │
             ▼
Nuevo script SQL en migrations/
             │
             ▼
Ejecutar migraciones pendientes
             │
             ▼
PostgreSQL actualizado
             │
             ▼
Versionar la migración en Git
```

Se recurrió a **SQLx CLI** para gestionar migraciones:

```bash
cargo install sqlx-cli --no-default-features --features postgres
cargo sqlx migrate run
```

Los scripts iniciales `CREATE TABLE` y los datos semilla (`INSERT`) se trasladaron al directorio de migraciones. Más adelante se agregó una migración con `ALTER TABLE ... ADD ...` para cambiar la estructura de `Tag`. Esto ejemplifica una decisión importante: **añadir una nueva migración para cambios posteriores, en vez de depender de ejecutar instrucciones manuales en cada equipo**.

> **Distinción importante:** las migraciones actualizan el **esquema y, si lo especifican, los datos**; no son una conexión de consulta en tiempo real ni reemplazan al código de los repositorios.

### 4.3. Migraciones al iniciar el backend

En `main.rs` también se registró la ejecución de migraciones pendientes al arrancar la aplicación:

```rust
sqlx::migrate!("./migrations")
    .run(&pool)
    .await
    .expect("Error al ejecutar las migraciones");
```

**Razón de la decisión:** disminuir las diferencias de esquema entre la aplicación y la base conectada. Si la migración falla, `expect` detiene el inicio para que el backend no continúe suponiendo una estructura inexistente.

**Precaución:** esta automatización exige controlar qué migraciones llegan a producción y cómo se hacen los respaldos; la decisión de ejecutar migraciones en el arranque depende del entorno de despliegue.

---

## 5. Entorno Rust: Cargo, compilación y configuración

### 5.1. Cargo y la creación del proyecto

**Cargo** es el gestor oficial de proyectos de Rust. Permite iniciar proyectos, resolver dependencias, compilar, ejecutar, probar y generar documentación. Ocupa un papel comparable al de `npm` en JavaScript o Maven/Gradle en Java.

Dado que la carpeta `backend/` ya existía, se empleó **`cargo init`** en lugar de crear otra carpeta mediante `cargo new`.

Comandos utilizados o pertinentes al flujo descrito:

```bash
cd backend
cargo init       # Solo si aún no es un proyecto Cargo.
cargo build
cargo run
cargo test
```

**Archivos principales:**

- `Cargo.toml`: manifiesto del paquete y sus dependencias.
- `Cargo.lock`: versiones concretas resueltas para construir de forma consistente.
- `src/main.rs`: punto de entrada del ejecutable.
- `target/`: productos de compilación, regenerables; se excluyen de Git.

**Proceso conceptual de compilación:** Cargo obtiene las bibliotecas (*crates*) desde `crates.io`, invoca el compilador `rustc` y se genera el ejecutable mediante el enlazador correspondiente.

### 5.2. Particularidad de Windows: MSVC

Los apuntes verificaron la salida de `rustc -Vv` y el objetivo `x86_64-pc-windows-msvc`, asociado a las herramientas de compilación de Microsoft. El proceso conceptual descrito fue:

```text
Código Rust → rustc → archivos objeto → enlazador MSVC → backend.exe
```

Se intentó localizar `link.exe` desde la terminal. Aunque el comando usado no mostró la ruta esperada, **`cargo run` logró compilar y ejecutar** el backend. El éxito de la compilación confirma que se dispuso de una cadena de herramientas funcional en ese entorno concreto.

### 5.3. Configuración mediante `.env`

Una aplicación necesita información que cambia entre máquinas o entornos: URL de la base de datos y, potencialmente, puerto del servidor. Mantener esos valores **fuera del código fuente** facilita trasladarla sin modificar los módulos.

```dotenv
DATABASE_URL=postgresql://unpex_usuario:<CONTRASEÑA>@localhost:5432/unpexdb
PORT=3000
```

Estructura de la URL:

```text
postgresql://usuario:contraseña@servidor:puerto/base_de_datos
```

`postgresql://` indica el esquema de conexión; los demás segmentos especifican el usuario, la credencial, el servidor, el puerto y la base de datos. **`5432` corresponde a PostgreSQL**, no al puerto público de la API.

La biblioteca `dotenvy` permite cargar variables de un archivo `.env`:

```rust
use dotenvy::dotenv;
use std::env;

fn main() {
    dotenv().ok();
    let database_url = env::var("DATABASE_URL")
        .expect("DATABASE_URL no encontrada");
    // Utilizar database_url para crear la conexión.
}
```

**Razón de seguridad:** `.env` no debe subirse al repositorio cuando contiene credenciales. En su lugar se comparte un `.env.example` con nombres de variables y valores de muestra. El archivo `target/` también debe ignorarse, pero por una razón diferente: contiene resultados de compilación que Cargo puede recrear.

Ejemplo de `.gitignore`:

```gitignore
/target/
.env
```

> Las fuentes contenían credenciales literales usadas durante el aprendizaje. Se omitieron deliberadamente de esta guía. Si esas contraseñas todavía están activas o llegaron a un repositorio, deben cambiarse.

### 5.4. Bibliotecas y funciones elegidas

| Biblioteca / característica | ¿Qué hace? | ¿Por qué se utiliza? |
|---|---|---|
| `sqlx` (con soporte `postgres`) | Ejecuta SQL de forma asíncrona y ofrece `PgPool`. | Vincular el backend con PostgreSQL. |
| `tokio` | Proporciona un *runtime* de tareas asíncronas y E/S. | Atender conexiones y esperas sin bloquear todo el programa. |
| `axum` | Framework web sobre HTTP. | Definir rutas, extractores y respuestas de la API. |
| `serde` | Infraestructura de serialización/deserialización. | Convertir estructuras de Rust a otros formatos y viceversa. |
| `serde_json` | Soporte concreto para JSON. | Intercambiar JSON con React y manipular valores JSON. |
| `dotenvy` | Carga valores de `.env`. | Separar configuración y código. |
| `tower` | Abstracciones de servicios y capas. | Composición de middleware usado por el ecosistema Axum. |
| `tower-http` con `cors` | Middleware HTTP, incluido CORS. | Permitir solicitudes del navegador desde el origen del frontend cuando esté autorizado. |
| `sqlx-cli` | Utilidad de línea de comandos. | Ejecutar y administrar migraciones. |

En los registros se anotaron las versiones **Axum `0.8`**, **Tower `0.5`** y **Tower HTTP `0.6`**. Son las versiones consignadas en esos apuntes, no una recomendación de versiones más recientes.

---

## 6. SQLx: validación de consultas y acceso a PostgreSQL

### 6.1. Modo *online* frente a *offline*

Algunas macros de SQLx pueden validar consultas utilizando información del esquema de PostgreSQL **durante la compilación**. Se analizaron dos opciones:

| Aspecto | *Online mode* | *Offline mode* |
|---|---|---|
| Validación de consultas en compilación | Consulta una base de datos accesible. | Utiliza metadatos preparados anteriormente. |
| Base disponible durante la compilación | Normalmente sí, para macros verificadas. | No, si los metadatos están completos y actualizados. |
| Carpeta `.sqlx/` | No es necesaria para esa comprobación. | Se genera/actualiza con `cargo sqlx prepare` y se versiona. |
| Coste de coordinación | Contar con una BD accesible al compilar. | Regenerar metadatos cuando cambian esquema o consultas. |

**Decisión registrada: utilizar *Online mode*.** Se priorizó evitar la tarea adicional de regenerar y coordinar `.sqlx/` en el trabajo colaborativo. En los apuntes se relacionó esta elección con no obligar al frontend a mantener una base local.

**Precisión conceptual:** esa dependencia no es del frontend. Tanto en modo *online* como *offline*, **React se comunica con la API**, nunca directamente con PostgreSQL. La diferencia entre ambos modos afecta principalmente a la **validación de SQL en el entorno donde se compila el backend**.

En un flujo *offline*, los cambios que afectan a las consultas verificadas pueden exigir:

```bash
cargo sqlx prepare
git add .sqlx/
git commit -m "chore(database): actualiza metadatos de SQLx"
```

Olvidar actualizarlos puede producir fallos de compilación o inconsistencias; varios integrantes editando metadatos también pueden generar conflictos en Git.

### 6.2. `PgPool`: conexiones reutilizables

Crear una conexión con PostgreSQL para cada solicitud sería costoso. Por eso SQLx ofrece **`PgPool`**, un conjunto compartido de conexiones administradas y reutilizadas.

```text
Handler A ──┐
Handler B ──┼──► PgPool ──► PostgreSQL
Handler C ──┘
```

Cuando una operación necesita acceder a datos, obtiene una conexión del pool; cuando termina, la devuelve para que pueda reutilizarse. El pool puede abrir conexiones según su configuración y necesidades: no implica que todas permanezcan siempre abiertas.

La función responsable de prepararlo se colocó en `config/database.rs`:

```rust
pub async fn conectar() -> Result<PgPool, sqlx::Error> {
    // Crear y devolver el pool de conexiones.
    // La implementación completa no figura en los apuntes adjuntos.
}
```

Significado de sus elementos:

- `pub`: permite acceder a la función desde otros módulos autorizados.
- `async`: permite esperar operaciones asíncronas de red.
- `Result<PgPool, sqlx::Error>`: devuelve **un pool** cuando funciona (`Ok`) o **un error** cuando falla (`Err`).

**Razón del módulo propio:** concentrar la configuración de conexión evita duplicarla. Aplica el principio de **responsabilidad única**: cada componente tiene una finalidad clara, aunque este principio no significa literalmente que cada archivo deba contener una sola función.

---

## 7. Tokio y la ejecución asíncrona

### 7.1. ¿Qué resuelve un *runtime*?

En Rust, una función `async` devuelve una tarea futura (*future*). Declararla no basta para ejecutar por sí sola todas las operaciones pendientes: se necesita un ejecutor o **runtime** que avance las tareas.

**Tokio** proporciona ese entorno para las tareas asíncronas y las operaciones de E/S, como conexiones TCP, sockets, temporizadores y llamadas a SQLx.

```rust
#[tokio::main]
async fn main() {
    // Inicialización asíncrona del backend.
}
```

El atributo `#[tokio::main]` genera el código necesario para iniciar un runtime y ejecutar el cuerpo asíncrono de `main`. La idea se ilustra, de forma simplificada, con:

```rust
fn main() {
    let runtime = tokio::runtime::Runtime::new().unwrap();
    runtime.block_on(async {
        // Código asíncrono de la aplicación.
    });
}
```

`await` **suspende la tarea asíncrona** hasta disponer del resultado sin tener que bloquear el hilo de ejecución en todos los casos. `unwrap()` extrae el valor de `Ok` o provoca un fallo del programa si recibe `Err`; por eso es útil distinguir errores esperados de errores fatales de arranque.

### 7.2. Sintaxis que aparece en los apuntes

- `#[...]` es un **atributo** que modifica cómo se interpreta o genera código asociado a un elemento.
- `tokio::main` usa el separador de rutas `::` para referirse a `main` dentro del espacio de nombres de Tokio.
- `match resultado { Ok(valor) => ..., Err(error) => ... }` permite tratar de forma diferenciada éxito y fallo.
- `.await` espera una operación asíncrona dentro de una función o bloque `async`.

---

## 8. Organización interna del backend

### 8.1. Evolución hacia responsabilidades separadas

Se partió de un backend sencillo y progresivamente se separaron configuración, entidades, consultas, rutas y handlers. La estructura resultante **conceptual** es:

```text
backend/
├── migrations/                 # Cambios versionados de PostgreSQL
├── src/
│   ├── config/
│   │   └── database.rs         # Creación del PgPool
│   ├── entities/               # Structs de datos
│   ├── repositories/           # Consultas SQL / llamadas a funciones de BD
│   ├── handlers/               # Recepción de peticiones y respuestas HTTP
│   ├── routes/                 # Asociación método + URL → handler
│   └── main.rs                 # Arranque e integración
├── .env                        # Configuración local (no versionar)
├── Cargo.toml
└── Cargo.lock
```

Los apuntes recogen dos etapas: primero algunos handlers se encontraban junto a las rutas; después se trasladaron a `handlers/`. La segunda organización es la decisión más reciente documentada.

| Módulo | Responsabilidad | Qué evita |
|---|---|---|
| `config/` | Preparar conexiones y configuración general. | Repetir inicialización en múltiples archivos. |
| `entities/` | Describir los datos como tipos de Rust. | Trabajar solo con filas y valores sin estructuras explícitas. |
| `repositories/` | Centralizar las operaciones con PostgreSQL. | Dispersar SQL por rutas y handlers. |
| `handlers/` | Extraer datos de la solicitud, invocar repositorios y generar respuestas HTTP. | Mezclar detalles de HTTP con acceso directo a datos. |
| `routes/` | Registrar rutas y métodos HTTP asociados a handlers. | Convertir el router en un bloque con toda la lógica. |
| `main.rs` | Cargar configuración, conectar BD, migrar, armar router e iniciar servidor. | Distribuir el proceso de arranque por distintos módulos. |

**Decisión sobre `services/`:** se consideró una capa adicional para reglas de negocio, pero inicialmente **no se creó** porque las primeras operaciones eran consultas y actualizaciones sencillas. Puede añadirse cuando exista lógica de dominio que no deba residir ni en el handler ni en el repositorio.

**Nota de módulos Rust:** crear una carpeta por sí sola no la convierte automáticamente en módulo. Debe existir la declaración de módulos pertinente y archivos como `config.rs` o `config/mod.rs`, según la organización elegida. La necesidad es declarar los módulos, no crear archivos vacíos indiscriminadamente.

### 8.2. Flujo de una petición

```text
React
  │ GET /facultades
  ▼
Route (Axum)
  │ Selecciona el handler según método y ruta
  ▼
Handler
  │ Extrae State / Path / Json; llama al repositorio
  ▼
Repository
  │ Consulta o actualiza mediante SQLx
  ▼
PostgreSQL
  │ Devuelve filas, confirmación o error
  ▼
Repository → Handler → Respuesta HTTP/JSON → React
```

La **ruta** identifica qué handler se ejecuta; el **handler** adapta HTTP a las operaciones internas; el **repositorio** aísla la persistencia. La dirección de vuelta es tan importante como la de ida, porque hay que transformar el resultado en una respuesta útil para React.

---

## 9. Servidor HTTP, API REST, endpoints y CORS

### 9.1. Conceptos que no deben confundirse

| Concepto | Explicación dentro de UNPEX |
|---|---|
| **Servidor HTTP** | Proceso que escucha un puerto y atiende conexiones, utilizando Tokio y Axum. |
| **API** | Contrato de comunicación ofrecido a los clientes: operaciones, rutas y formatos. |
| **Router** | Componente que asocia cada combinación de método HTTP y ruta con el handler correspondiente. |
| **Ruta / endpoint** | Punto de acceso concreto, por ejemplo `GET /facultades`; su handler ejecuta el comportamiento asociado. |
| **Handler** | Función que procesa una petición específica y genera la respuesta HTTP. |
| **`TcpListener`** | Recurso que escucha conexiones TCP en una dirección y puerto. |

Puertos utilizados en el entorno local de los apuntes:

| Servicio | Puerto ilustrativo | Uso |
|---|---:|---|
| PostgreSQL | `5432` | Conexiones a la base de datos. |
| Axum | `3000` | Peticiones a la API. |
| Vite (React) | `5173` | Servidor de desarrollo del frontend. |

Se empezó con **`GET /`** como prueba de funcionamiento. Una ruta inicial de comprobación sirve para verificar que Axum recibe conexiones antes de desarrollar la lógica completa.

Los métodos HTTP mencionados fueron `GET`, `POST`, `PUT`, `PATCH` y `DELETE`. En el contexto del proyecto, permiten consultar, crear, reemplazar o actualizar parcialmente, y eliminar recursos, según el contrato concreto definido para cada endpoint.

### 9.2. ¿Qué aporta el estilo REST?

Los apuntes destacan cuatro principios:

1. **Cliente-servidor:** React se separa del procesamiento y almacenamiento.
2. **Sin estado de sesión (*stateless*):** cada petición contiene la información necesaria para interpretarse, sin depender de una conversación HTTP previa almacenada en el servidor.
3. **Posibilidad de caché:** las respuestas pueden definir políticas para almacenarse temporalmente.
4. **Interfaz uniforme:** la API ofrece convenciones previsibles para acceder a recursos.

**Razón de emplear una API REST:** el frontend consume operaciones conocidas sin tener que conocer cómo se organiza PostgreSQL. Esto convierte la API en un **contrato entre equipos y componentes**.

### 9.3. Extractores usados con Axum

- **`State`**: da acceso a un estado compartido, como el `PgPool`, desde los handlers.
- **`Path`**: obtiene segmentos variables de una ruta; por ejemplo, la ruta de una facultad.
- **`Json`**: recibe o construye documentos JSON utilizando los tipos de Rust y Serde.

En Axum `0.8`, un segmento de ruta variable se expresa como **`{id}`**, por ejemplo `/facultades/{id}`. Algunas notas antiguas usaban la notación `:id`.

### 9.4. ¿Por qué fue necesario CORS?

Aunque React y Axum se ejecuten en la misma máquina, `http://localhost:5173` y `http://localhost:3000` son **orígenes distintos** por sus puertos. Por seguridad, los navegadores aplican restricciones a ciertas solicitudes entre orígenes.

Se habilitó CORS con middleware de `tower-http`:

```bash
cargo add tower-http --features cors
```

En el código de prueba se utilizó:

```rust
let cors = CorsLayer::permissive();
let app = routes::router()
    .layer(cors)
    .with_state(pool);
```

**Razón de la decisión:** permitir que el navegador entregue solicitudes del frontend al backend bajo una política CORS adecuada. **CORS no habilita el acceso de React directamente a PostgreSQL**: React sigue llamando a Axum; SQLx sigue conectando Axum con la base.

`CorsLayer::permissive()` facilitó el desarrollo, pero en un despliegue público debe revisarse y, de ser posible, restringir los orígenes, métodos y encabezados permitidos.

### 9.5. Arranque del backend documentado

El siguiente código es una **versión ordenada del flujo de `main.rs`** presente en `Despliegue.txt`. Supone que las dependencias y los módulos `config` y `routes` ya existen; no es un proyecto autónomo completo.

```rust
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() {
    // 1. Conectar con PostgreSQL.
    match config::database::conectar().await {
        Ok(pool) => {
            println!("Conexión exitosa con PostgreSQL");

            // 2. Aplicar las migraciones pendientes.
            sqlx::migrate!("./migrations")
                .run(&pool)
                .await
                .expect("Error al ejecutar las migraciones");

            // 3. Construir el router y compartir el pool.
            let app = routes::router()
                .layer(CorsLayer::permissive())
                .with_state(pool);

            // 4. Escuchar peticiones HTTP.
            let listener = tokio::net::TcpListener::bind("localhost:3000")
                .await
                .unwrap();

            println!("Servidor iniciado en http://localhost:3000");

            // 5. Mantener el servidor atendiendo solicitudes.
            axum::serve(listener, app).await.unwrap();
        }
        Err(error) => {
            eprintln!("Error al conectar con PostgreSQL: {error}");
        }
    }
}
```

El orden es deliberado: **primero se obtiene la conexión, luego se actualiza el esquema, después se arma el router y finalmente se abre el servidor**. Así, las rutas reciben un pool ya creado mediante `.with_state(pool)`.

`localhost:3000` funciona como dirección de escucha local. Para un despliegue externo hará falta adaptar la interfaz de escucha y, posiblemente, el puerto que proporciona la plataforma; esa adaptación no aparece implementada en el código adjunto.

---

## 10. Entidades, repositorios y primera funcionalidad

### 10.1. Entidades como `struct`

Una entidad representa datos estructurados del dominio en Rust. El ejemplo trabajado fue **`Facultad`**, que refleja campos de su tabla correspondiente.

Los apuntes presentan los siguientes rasgos (`derive`) como herramientas de trabajo:

```rust
#[derive(Debug, sqlx::FromRow, Clone, serde::Serialize, serde::Deserialize)]
pub struct Facultad {
    // Campos definidos según el esquema y los tipos correspondientes.
}
```

| Rasgo | Función |
|---|---|
| `Debug` | Facilitar la representación para depuración (`{:?}`). |
| `FromRow` | Construir una estructura a partir de una fila consultada con SQLx. |
| `Clone` | Permitir duplicar valores de la estructura cuando sea necesario. |
| `Serialize` | Convertir la estructura a formatos como JSON. |
| `Deserialize` | Reconstruir la estructura a partir de datos serializados. |

**Razón de utilizar entidades:** explicitar tipos, hacer el código más legible y reutilizable, facilitar la transformación de filas y ofrecer datos consistentes a los handlers. Los campos `pub` permiten acceso desde otros módulos; no todos tienen que ser públicos por una exigencia universal de SQLx, sino según el uso y la visibilidad requerida.

Se incorporó posteriormente un atributo de contenido JSON en datos como `Facultad`. La fuente incluye ejemplos conceptuales de `contenido` y de actualización de contenido, pero no proporciona en los archivos adjuntos un script completo y definitivo para ese atributo.

### 10.2. ¿Qué hace un repositorio?

El repositorio reúne las operaciones de acceso a los datos de una entidad o agregado:

1. Recibe un `PgPool` o una referencia al estado de conexión.
2. Ejecuta una consulta SQL o invoca una función de PostgreSQL.
3. Obtiene filas, confirmaciones o errores.
4. Transforma los datos en estructuras de Rust cuando corresponde.
5. Devuelve al handler un resultado tipado.

Por ejemplo, un repositorio de facultades puede ofrecer `obtener_por_ruta()` o `actualizar_contenido()`. La decisión de concentrar el SQL en `repositories/` evita que una modificación de la base de datos obligue a reescribir los handlers y rutas de toda la aplicación.

**`query` frente a `query_as`:**

- `sqlx::query(...)` se usa para ejecutar consultas y trabajar con filas genéricas o resultados de ejecución, según el método posterior.
- `sqlx::query_as(...)` se utiliza cuando se pretende mapear el resultado a un tipo concreto, como `Facultad`.

En ambos casos el resultado depende de cómo se ejecuta la consulta (`fetch_one`, `fetch_all`, `execute`, etc.).

### 10.3. Funcionalidad implementada con `Facultad`

El progreso documentado incluye **consultar facultades**, consultar una facultad por identificador o ruta según la etapa de trabajo y **actualizar su contenido**. En los apuntes se utilizaron como ejemplos:

```http
GET /facultades
GET /facultades/{id}
PUT /facultades/{id}/contenido
```

También se mencionó obtener registros por el campo `ruta`, y la posterior consulta de un programa por su ruta. Los detalles exactos de parámetros e identificadores de la versión final de la API no figuran en las fuentes, por lo que las rutas anteriores son **ejemplos de la etapa documentada**, no una especificación contractual definitiva.

**Recorrido de una actualización:**

```text
React envía PUT + JSON
        ↓
Axum identifica la ruta
        ↓
Handler recibe parámetro, cuerpo JSON y State
        ↓
Repositorio ejecuta UPDATE mediante SQLx
        ↓
PostgreSQL persiste el cambio
        ↓
Handler devuelve confirmación o error HTTP
        ↓
React actualiza la interfaz
```

La arquitectura quedó probada con estas primeras operaciones y pudo extenderse a `Programa`, `Departamento`, `Curso`, `PlanCurricular`, `PlanCurso`, `Requisitos` y `Tag`.

---

## 11. Reglas, procedimientos de base de datos y manejo de errores

### 11.1. ¿Dónde colocar las reglas?

Durante el desarrollo se contempló trasladar parte de la lógica de acceso a la base a **funciones y procedimientos almacenados**. Las notas asignaron estas responsabilidades:

| Componente | Tipo de responsabilidad |
|---|---|
| PostgreSQL (funciones, procedimientos, restricciones) | Operaciones y validaciones de datos centralizadas. |
| SQLx / repositorio | Ejecutar la operación e informar el resultado o error. |
| Handler | Traducir el resultado a una respuesta HTTP adecuada. |
| React | Presentar datos o mensajes al usuario. |

Ejemplo del razonamiento original:

- «No existe una facultad con la ruta solicitada» → condición de dominio que puede detectarse en una función de BD o en la aplicación.
- «El contenido obligatorio está vacío» → validación que puede expresarse también como restricción o lógica de negocio.
- «No hay conexión con PostgreSQL» → problema de infraestructura tratado desde SQLx y el backend.
- «La consulta excedió el tiempo permitido» → problema de infraestructura o ejecución.

Una función de PostgreSQL puede lanzar `RAISE EXCEPTION`; SQLx recibe el error y el handler puede mapearlo a una respuesta como `400`, `404` o `500`, **según el significado específico del fallo**. No es correcto convertir todos los errores de base de datos automáticamente en `500` o asumir que cada `RAISE EXCEPTION` significa `404`.

### 11.2. `FUNCTION` frente a `PROCEDURE`

Para una **búsqueda que debe devolver una tabla de resultados**, se propuso una `FUNCTION` con una consulta y un valor de retorno. PostgreSQL también dispone de `PROCEDURE`, invocable mediante `CALL`, con características distintas para la ejecución de procedimientos y, bajo ciertas condiciones, control de transacciones.

**Matiz:** no existe una división absoluta de «funciones solo consultan» y «procedimientos siempre modifican». Las funciones también pueden modificar datos. La elección se basa en cómo se quiere **invocar la operación, devolver resultados y manejar las transacciones**, no solamente en si se usa `SELECT` o `UPDATE`.

### 11.3. Operaciones contempladas

Las notas enumeran **candidatos de operaciones SQL**, no evidencias de que todas hayan sido implementadas. Se agrupan para eliminar duplicidades:

| Grupo | Operaciones contempladas |
|---|---|
| Búsquedas | Facultades, programas y cursos por nombre; búsqueda global/universal por texto. |
| Navegación académica | Programas de una facultad; cursos de un programa o plan; planes curriculares; malla curricular. |
| Relaciones entre cursos | Etiquetas de un curso, prerrequisitos y cursos dependientes. |
| Estadísticas | Créditos por plan, estadísticas de un plan y registros aleatorios de `PlanCurso` con límite. |
| Gestión | Registrar cursos con etiquetas, modificar etiquetas, clonar o eliminar planes. |
| Comparación | Comparar planes curriculares. |

**Nombres de referencia aparecidos en el análisis:**

```text
sp_buscar_facultades_por_nombre
sp_buscar_programas_por_nombre
sp_buscar_cursos_por_nombre
sp_buscar_global_por_nombre / sp_busqueda_global / sp_busqueda_universal
sp_obtener_planes_curso_aleatorios
sp_obtener_cursos_por_programa
sp_obtener_cursos_por_plan
sp_obtener_tags_de_curso
sp_obtener_prerrequisitos
sp_obtener_cursos_dependientes
sp_obtener_creditos_por_plan
sp_obtener_estadisticas_plan
sp_registrar_curso_con_tags / sp_registrar_curso_completo
sp_actualizar_tags_curso
sp_clonar_plan
sp_eliminar_plan_completo
sp_obtener_malla_curricular
sp_buscar_cursos
sp_comparar_planes
```

El prefijo `sp_` procede del borrador y no demuestra que todos estos elementos deban implementarse como procedimientos `PROCEDURE`; algunos encajan mejor como funciones que devuelven resultados. Los grupos separados por `/` representan propuestas alternativas o parcialmente redundantes, no funciones que deban coexistir obligatoriamente.

---

## 12. Trabajo colaborativo y control de versiones

### 12.1. Organización registrada

En el repositorio se consideraron ramas o líneas de trabajo para **base de datos**, **backend Rust**, **sistema de tesis** y **módulo de orientación**. Los apuntes también señalan una distribución de tareas en la que la base de datos y la información estaban a cargo de diferentes integrantes, junto con el trabajo web.

**Razón de utilizar Git:** mantener un historial de cambios y coordinar componentes desarrollados en paralelo. La inclusión de migraciones es especialmente importante, porque permite sincronizar cambios de estructura con cambios de código.

### 12.2. Convención de mensajes de commit

Se registró el patrón de *Conventional Commits*:

```text
tipo(ámbito): descripción breve
```

Por ejemplo:

```text
feat(database): agrega esquema inicial y datos semilla
```

| Tipo | Uso registrado |
|---|---|
| `feat` | Nueva funcionalidad. |
| `fix` | Corrección de defectos. |
| `docs` | Documentación. |
| `style` | Cambios de formato sin modificar la lógica. |
| `refactor` | Reorganización del código. |
| `test` | Pruebas. |
| `chore` | Mantenimiento y tareas auxiliares. |

`database` es el **ámbito** afectado, no un tipo de commit.

### 12.3. Secuencia de trabajo con Git

Para incorporar los cambios existentes de la rama principal y registrar trabajo nuevo, el flujo descrito puede escribirse de forma coherente así:

```bash
# Actualizar la rama principal local.
git switch main
git pull

# Cambiar a la rama de trabajo ya creada.
git switch nombre-de-mi-rama

# Incorporar las novedades de main a la rama de trabajo.
git merge main

# Registrar cambios propios.
git add .
git commit -m "feat(database): agrega nueva migración"
git push
```

**Corrección explícita de la transcripción:** el apunte decía `git commit -b`, pero para escribir un mensaje de commit se usa **`git commit -m`**. La opción `-b` se asocia a otros comandos, por ejemplo la creación de una rama con variantes de `git switch` o `git checkout`.

Para ver el frontend durante el desarrollo se anotó:

```bash
npm run dev
```

Este comando se ejecuta dentro del directorio del frontend, con sus dependencias instaladas.

---

## 13. Despliegue propuesto

### 13.1. Topología planteada

El material de despliegue propone alojar frontend, backend y PostgreSQL en servicios separados, partiendo de un repositorio GitHub:

```text
                   GitHub
                     │
             ┌───────┴───────┐
             ▼               ▼
           Vercel          Railway
             │               │
             ▼               ▼
       Frontend React     Backend Rust
                             │
                             ▼
                         PostgreSQL
                      Railway o Neon
```

- **GitHub:** repositorio y origen de versiones.
- **Vercel:** destino propuesto para el frontend React.
- **Railway:** destino propuesto para ejecutar la API Rust.
- **PostgreSQL en Railway o Neon:** alternativas señaladas para alojar la base de datos.

**Estado:** es una **propuesta de despliegue**; los archivos no acreditan que el sistema ya se haya publicado exitosamente. El enlace registrado para iniciar esa etapa fue [railway.com](https://railway.com/).

### 13.2. Qué exige pasar de local a producción

La separación por servicios explica por qué conviene externalizar la configuración mediante variables de entorno. Al desplegar, se tendrá que suministrar una `DATABASE_URL` propia del proveedor y la dirección/puerto de escucha apropiados para el backend, además de configurar la URL de la API consumida por React y revisar CORS.

El código documentado escuchaba **solo en `localhost:3000`**, adecuado para pruebas locales. Los archivos **no incluyen** el ajuste concreto para escuchar conexiones externas ni un procedimiento de Railway o Vercel paso a paso. Por ello no se presenta ninguno como ya realizado.

Los apuntes mencionan **AWS EC2, RDS y S3** al plantear un módulo de proceso de tesis; eso fue una exploración separada y **no sustituye** a la topología principal Vercel/Railway/PostgreSQL.

### 13.3. Entregables de cierre mencionados

- Repositorio del proyecto.
- Manual técnico del trabajo realizado por cada integrante.
- Aplicación desplegable y demostración final del proyecto.

No se especifican en los adjuntos criterios formales de aceptación ni un procedimiento completo de publicación.

---

## 14. Estado consolidado y continuidad

| Tema | Estado respaldado por los apuntes | Alcance o pendiente |
|---|---|---|
| PostgreSQL | Se creó `unpexdb` y tablas iniciales. | Las migraciones posteriores modificaron el esquema; el SQL definitivo no está adjunto. |
| Datos iniciales | Se prepararon scripts para información académica. | No están anexados íntegramente sus `INSERT`. |
| Rust y Cargo | Proyecto inicializado, dependencias configuradas y compilación funcional. | Sin inventario final de versiones de todas las dependencias. |
| Conexión SQLx | Conexión a PostgreSQL y `PgPool` comprobados. | La implementación íntegra de `database.rs` no aparece en los tres archivos. |
| Migraciones | Se ejecutaron y se registró una modificación de `Tag` por migración. | No constan todos los scripts completos de `migrations/`. |
| Servidor Axum | Arranque en puerto local, router, estado compartido y CORS. | Requiere adaptar configuración para producción. |
| API | Consultas iniciales y actualización de contenido relacionadas con `Facultad`; consulta por ruta para `Programa`. | No se evidencia implementación de todas las operaciones listadas. |
| Arquitectura interna | Separación de `entities`, `repositories`, `handlers`, `routes` y `config`. | `services/` quedó pospuesto por simplicidad inicial. |
| Consultas avanzadas | Lista de funciones/procedimientos candidatos. | No deben darse por implementados. |
| Despliegue | Diagrama de destinos: GitHub, Vercel, Railway y PostgreSQL. | Sin constancia de despliegue exitoso. |

### 14.1. Patrón para añadir una funcionalidad nueva

El siguiente procedimiento resume la arquitectura que se consolidó:

1. **Determinar la operación** que necesita React y los datos de entrada/salida.
2. **Comprobar el esquema:** si hace falta modificarlo, crear una nueva migración.
3. **Definir o ajustar la entidad** en `entities/`, con tipos compatibles con los datos.
4. **Implementar el repositorio** con la consulta SQL o la función de PostgreSQL.
5. **Implementar el handler** para extraer parámetros, tratar errores y devolver respuestas.
6. **Registrar la ruta** correspondiente en `routes/`.
7. **Consumir el endpoint desde React** y comprobar la interacción de extremo a extremo.
8. **Versionar los cambios** de código y migración en Git.

**Idea central:** una vez establecida la infraestructura, muchas funcionalidades nuevas siguen el mismo recorrido **entidad → repositorio → handler → ruta → consumo desde React**. Sin embargo, las funcionalidades complejas pueden necesitar reglas de negocio y una capa de servicios adicional.

---

## Anexo A. SQL inicial de las tablas registradas

El siguiente script reproduce las **ocho tablas creadas con éxito** en la sesión original de `psql`, eliminando los prefijos de consola. Se conserva el diseño visible sin añadir restricciones que la transcripción no incluyó. **Es un registro histórico, no una sustitución de las migraciones actuales.**

```sql
CREATE TABLE Facultad (
    id INT PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    ruta VARCHAR(255) NOT NULL
);

CREATE TABLE Programa (
    codigo CHAR(3) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    ruta VARCHAR(255) NOT NULL,
    idFacultad INT NOT NULL,
    CONSTRAINT fkProgramaFacultad
        FOREIGN KEY (idFacultad) REFERENCES Facultad(id)
);

CREATE TABLE Curso (
    codigo CHAR(6) PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    codProgramaOrigen CHAR(3),
    CONSTRAINT fkCursoPrograma
        FOREIGN KEY (codProgramaOrigen) REFERENCES Programa(codigo)
);

CREATE TABLE Tag (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE CursoTag (
    id SERIAL PRIMARY KEY,
    codCurso CHAR(6) NOT NULL,
    idTag INT NOT NULL,
    CONSTRAINT fkCursotagCurso
        FOREIGN KEY (codCurso) REFERENCES Curso(codigo),
    CONSTRAINT fkCursotagTag
        FOREIGN KEY (idTag) REFERENCES Tag(id)
);

CREATE TABLE PlanCurricular (
    id SERIAL PRIMARY KEY,
    codigoPC CHAR(3),
    codPrograma CHAR(3) NOT NULL,
    creacion INT NOT NULL,
    periodoCreacion VARCHAR(8),
    activo BOOLEAN NOT NULL,
    CONSTRAINT fkPlanPrograma
        FOREIGN KEY (codPrograma) REFERENCES Programa(codigo)
);

CREATE TABLE PlanCurso (
    id SERIAL PRIMARY KEY,
    codCurso CHAR(6) NOT NULL,
    ciclo INT NOT NULL,
    obligatorio BOOLEAN NOT NULL,
    deEspecialidad BOOLEAN NOT NULL,
    creditos INT NOT NULL,
    idPlanRecibe INT NOT NULL,
    ruta VARCHAR(255),
    CONSTRAINT fkPlanCursoCurso
        FOREIGN KEY (codCurso) REFERENCES Curso(codigo),
    CONSTRAINT fkPlanCursoPlanCurricular
        FOREIGN KEY (idPlanRecibe) REFERENCES PlanCurricular(id)
);

CREATE TABLE Requisitos (
    id SERIAL PRIMARY KEY,
    idPlanCurso INT NOT NULL,
    idPCRequerido INT NOT NULL,
    CONSTRAINT fkRequisitoPlancurso
        FOREIGN KEY (idPlanCurso) REFERENCES PlanCurso(id),
    CONSTRAINT fkRequisitoRequerido
        FOREIGN KEY (idPCRequerido) REFERENCES PlanCurso(id)
);
```

### Lectura del esquema

- **`Programa.idFacultad`**: todo programa registrado en la tabla debe tener una facultad existente.
- **`Curso.codProgramaOrigen`**: al permitir `NULL`, el esquema inicial no exige que cada curso tenga un programa de origen.
- **`CursoTag`**: la existencia de una tabla puente permite asignar varias etiquetas a un curso y una misma etiqueta a varios cursos.
- **`PlanCurso`**: distingue el catálogo de cursos (`Curso`) de su participación concreta en un plan, donde adquiere ciclo, créditos y características propias.
- **`Requisitos.idPlanCurso` y `Requisitos.idPCRequerido`**: ambas columnas apuntan a `PlanCurso`, expresando una relación entre dos registros de esa misma entidad.

Los apuntes no muestran restricciones `UNIQUE` adicionales, reglas de eliminación en cascada ni controles contra ciclos en prerrequisitos. Tampoco se debe presumir que la estructura definitiva conserva exactamente estos campos.

---

## Anexo B. Referencia rápida

### B.1. Comandos esenciales

| Operación | Comando |
|---|---|
| Abrir `psql` desde PowerShell | `psql -h localhost -p 5432 -U postgres -d unpexdb` |
| Listar bases dentro de `psql` | `\l` |
| Cambiar de base en `psql` | `\c unpexdb` |
| Salir de `psql` | `\q` |
| Inicializar Rust en carpeta existente | `cargo init` |
| Compilar backend | `cargo build` |
| Ejecutar backend | `cargo run` |
| Instalar SQLx CLI para PostgreSQL | `cargo install sqlx-cli --no-default-features --features postgres` |
| Aplicar migraciones pendientes | `cargo sqlx migrate run` |
| Preparar metadatos de SQLx *offline* | `cargo sqlx prepare` |
| Agregar middleware CORS | `cargo add tower-http --features cors` |
| Iniciar Vite en desarrollo | `npm run dev` |

### B.2. Vocabulario mínimo

| Término | Definición breve |
|---|---|
| *Crate* | Paquete/biblioteca de Rust administrado por Cargo. |
| *Runtime* | Entorno que ejecuta tareas asíncronas. |
| `PgPool` | Conjunto administrado y reutilizable de conexiones a PostgreSQL. |
| *Router* | Registro que asocia método y URL con el handler. |
| *Handler* | Función que atiende una petición HTTP concreta. |
| *Repository* | Módulo dedicado al acceso a datos. |
| *Migration* | Cambio SQL versionado de la base de datos. |
| `FromRow` | Conversión de una fila de SQLx a una estructura de Rust. |
| CORS | Política que controla ciertas solicitudes del navegador entre orígenes. |
| *Endpoint* | Operación accesible por una URL y un método HTTP. |

### B.3. Material complementario citado en los apuntes

- [Introducción a rutas/servidor en Axum (video señalado en las notas)](https://www.youtube.com/watch?v=zXYN6dGDC0E&t=712).
- [Explicación de API REST (video señalado en las notas)](https://www.youtube.com/watch?v=9rMKy_VtqvY&t=130).
- [Railway](https://railway.com/), servicio considerado en el diagrama de despliegue.

> **Criterio editorial:** los conceptos y las razones de las decisiones se integraron en el cuerpo principal; los comandos, fragmentos de código y la versión inicial del esquema quedaron como ejemplos de consulta. Los detalles incompletos, exploratorios o contradictorios de los apuntes se identificaron como tales, sin atribuirles una implementación que las fuentes no acreditan.

## Notas relacionadas

- [[02-Análisis/Modelo de Base de Datos]]
- [[04-Implementación/Decisiones técnicas]]
