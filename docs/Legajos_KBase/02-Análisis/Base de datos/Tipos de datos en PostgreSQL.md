
> Referencia: documentación oficial de PostgreSQL 18. Los tamaños indicados corresponden al valor almacenado y, cuando son variables, no incluyen necesariamente todos los costes de la fila, índices o estructuras auxiliares.

## 1. Tipos de datos numéricos

| Categoría             | Tipo principal     | Nombre equivalente | Almacenamiento                                        | Rango o precisión                                                  | Observación                                                                        |
| --------------------- | ------------------ | ------------------ | ----------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Enteros               | `SMALLINT`         | `INT2`             | 2 bytes                                               | -32 768 a 32 767                                                   | Entero con signo; no autoincrementa.                                               |
|                       | `INTEGER`          | `INT`, `INT4`      | 4 bytes                                               | -2 147 483 648 a 2 147 483 647                                     | Entero con signo; no autoincrementa.                                               |
|                       | `BIGINT`           | `INT8`             | 8 bytes                                               | -9 223 372 036 854 775 808 a 9 223 372 036 854 775 807             | Entero con signo; no autoincrementa.                                               |
| Decimales exactos     | `NUMERIC(p,s)`     | `DECIMAL(p,s)`     | Variable: aprox. 2 bytes por 4 dígitos, más 3–8 bytes | `p`: dígitos totales; `s`: decimales.                              | `p` y `s` son parámetros numéricos, no alias.                                      |
|                       | `NUMERIC`          | `DECIMAL`          | Variable                                              | Hasta 131 072 dígitos antes y 16 383 después del separador decimal | Sin precisión declarada; capacidad no ilimitada.                                   |
| Monetarios            | `MONEY`            | -                  | 8 bytes                                               | Rango dependiente de la precisión fraccionaria configurada;        | La presentación y escala dependen de configuración regional; optar `NUMERIC(p,s)`. |
| Decimales aproximados | `REAL`             | `FLOAT4`           | 4 bytes                                               | Aprox. 6 dígitos significativos                                    | Puede haber errores de redondeo.                                                   |
|                       | `DOUBLE PRECISION` | `FLOAT8`           | 8 bytes                                               | Aprox. 15 dígitos significativos                                   | Precisión doble.                                                                   |
-  | `FLOAT(p)` |  | 4 u 8 bytes | `p` mide **bits**: 1–24 → 4 bytes; 25–53 → 8 bytes | `p` es un parámetro entero, no un alias. |

**Regla para claves primarias:** 
* Tipo entero común: `SMALLINT`, `INTEGER`, `BIGINT`  
* Tipos que configuran autoincremento `SMALLSERIAL`, `SERIAL` y `BIGSERIAL`  
* `CHECK (id > 0)` es una restricción independiente para prohibir cualquier valor no positivo, incluso inserciones manuales.

```sql
CREATE TABLE ejemplo (
    id SMALLSERIAL PRIMARY KEY CHECK (id > 0),
    cantidad SMALLINT NOT NULL, 
);
```

### 1.1. Identificadores autoincrementales y claves primarias

**Nota:** `SMALLSERIAL`, `SERIAL` y `BIGSERIAL` son **pseudotipos de declaración**, no tipos independientes almacenados. Crean columnas enteras con un valor por defecto obtenido de una secuencia. `IDENTITY` es una **propiedad** de una columna entera, no otro tipo de dato.

| Declaración                          | Nombre equivalente | Tipo real almacenado | Tamaño  | ¿Autoincrementa?            | ¿Crea PK por sí sola? | ¿Prohíbe negativos insertados manualmente? |
| ------------------------------------ | ------------------ | -------------------- | ------- | --------------------------- | --------------------- | ------------------------------------------ |
| `SMALLINT`                           | `INT2`             | `SMALLINT`           | 2 bytes | No                          | No                    | No                                         |
| `INTEGER`                            | `INT`, `INT4`      | `INTEGER`            | 4 bytes | No                          | No                    | No                                         |
| `BIGINT`                             | `INT8`             | `BIGINT`             | 8 bytes | No                          | No                    | No                                         |
| `SMALLSERIAL`                        | `SERIAL2`          | `SMALLINT`           | 2 bytes | Sí; inicia normalmente en 1 | No                    | No                                         |
| `SERIAL`                             | `SERIAL4`          | `INTEGER`            | 4 bytes | Sí; inicia normalmente en 1 | No                    | No                                         |
| `BIGSERIAL`                          | `SERIAL8`          | `BIGINT`             | 8 bytes | Sí; inicia normalmente en 1 | No                    | No                                         |
| `SMALLINT GENERATED ... AS IDENTITY` | -                  | `SMALLINT`           | 2 bytes | Sí                          | No                    | No, si se permiten valores explícitos      |
| `INTEGER GENERATED ... AS IDENTITY`  | -                  | `INTEGER`            | 4 bytes | Sí                          | No                    | No, si se permiten valores explícitos -    |
| `BIGINT GENERATED ... AS IDENTITY`   |                    | `BIGINT`             | 8 bytes | Sí                          | No                    | No, si se permiten valores explícitos      |
 
**Precisión importante:**  `PRIMARY KEY` garantiza unicidad y `NOT NULL`; `CHECK (id > 0)` añade la restricción de positividad. Una secuencia con `MINVALUE 1` limita los valores *generados* por la secuencia, no los introducidos manualmente.

```sql
-- Opción recomendada: identidad y PK estrictamente positiva
CREATE TABLE cliente (
    id_cliente BIGINT GENERATED ALWAYS AS IDENTITY
        (START WITH 1 INCREMENT BY 1 MINVALUE 1)
        PRIMARY KEY
        CHECK (id_cliente > 0),
    nombre TEXT NOT NULL
);

-- Variante que permite suministrar un ID explícito en INSERT:
CREATE TABLE categoria (
    id_categoria INTEGER GENERATED BY DEFAULT AS IDENTITY
        PRIMARY KEY
        CHECK (id_categoria > 0),
    nombre VARCHAR(100) NOT NULL
);

-- Alternativa tradicional con SERIAL:
CREATE TABLE producto (
    id_producto SERIAL PRIMARY KEY CHECK (id_producto > 0),
    nombre TEXT NOT NULL
);
```

|Declaración|Almacenamiento|Autoincremento|Uso recomendado|
|---|---|---|---|
|`SMALLINT PRIMARY KEY`|2 bytes|No|IDs asignados manualmente|
|`SMALLSERIAL PRIMARY KEY`|2 bytes|Sí|Tablas pequeñas|
|`SERIAL PRIMARY KEY`|4 bytes|Sí|Tablas convencionales|
|`BIGSERIAL PRIMARY KEY`|8 bytes|Sí|Tablas de gran crecimiento|
|`SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`|2 bytes|Sí|Alternativa moderna a `SMALLSERIAL`|
|`INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY`|4 bytes|Sí|Alternativa moderna a `SERIAL`|

`SERIAL` es válido y sencillo. `IDENTITY` es la alternativa estandarizada moderna de PostgreSQL 

La declaración:
```
id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY
```

Se compone de cinco elementos:

|Elemento|Función|
|---|---|
|`id`|Nombre de la columna.|
|`INTEGER`|Tipo de dato entero de 4 bytes.|
|`GENERATED`|Indica que PostgreSQL generará valores automáticamente.|
|`ALWAYS AS IDENTITY`|Establece que los valores se generarán mediante una secuencia, sin permitir normalmente su asignación manual.|
|`PRIMARY KEY`|Define la columna como clave primaria, garantizando unicidad y prohibiendo valores `NULL`.|

**`ALWAYS` vs. `BY DEFAULT`

| Declaración                        | Comportamiento                                                                    |
| ---------------------------------- | --------------------------------------------------------------------------------- |
| `GENERATED ALWAYS AS IDENTITY`     | Genera el ID automáticamente y rechaza normalmente valores asignados manualmente. |
| `GENERATED BY DEFAULT AS IDENTITY` | Genera el ID automáticamente, pero permite proporcionar uno manualmente.          |
 
## 2. Tipos de datos de texto

| Categoría                              | Tipo principal | Nombre equivalente     | Almacenamiento                         | Longitud o precisión                       | Observación                                                        |
| -------------------------------------- | -------------- | ---------------------- | -------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------ |
| Longitud fija                          | `CHAR(n)`      | `CHARACTER(n)`         | Variable, incluye relleno con espacios | Exactamente `n` caracteres de longitud     | Rellena con espacios a la derecha si el texto tiene menor longitud |
| Longitud variable limitada             | `VARCHAR(n)`   | `CHARACTER VARYING(n)` | Variable, según bytes reales           | Hasta `n` caracteres                       | Útil cuando la longitud máxima es una regla del negocio.           |
| Longitud variable sin límite declarado | `VARCHAR`      | `CHARACTER VARYING`    | Variable                               | Límite práctico de un valor cercano a 1 GB | Comportamiento similar a `TEXT`.                                   |
| Texto general                          | `T- XT`        |                        | Variable                               | Límite práctico de un valor cercano a 1 GB | Opción habitual para texto sin longitud máxima específica.         |

El tamaño depende de la codificación: en UTF-8, **un carácter puede ocupar varios bytes**. Para valores cortos se suele añadir 1 byte de cabecera; para valores más largos, 4 bytes, con posibles mecanismos de compresión o almacenamiento externo (`TOAST`). `CHAR(n)` no ofrece una ventaja general de rendimiento frente a `VARCHAR(n)` o `TEXT`.

## 3. Booleanos y cadenas de bits

| Categoría                 | Tipo principal   | Alias       | Almacenamiento                                                | Valores o longitud      | Observación                                                         |
| ------------------------- | ---------------- | ----------- | ------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------- |
| Booleano                  | `BOOLEAN`        | `BOOL`      | 1 byte                                                        | `TRUE`, `FALSE`, `NULL` | `NULL` representa un valor desconocido                              |
| Bits de longitud fija     | `BIT(n)`         | -           | Aproximadamente `ceil(n/8)` bytes + 5 u 8 bytes de sobrecarga | Exactamente `n` bits    | Para máscaras binarias de longitud fija. `BIT` equivale a `BIT(1)`. |
| Bits de longitud variable | `BIT VARYING(n)` | `VARBIT(n)` | Variable; bits + sobrecarga                                   | Hasta `n` bits          |  Sin `n` no establece máximo declarado.                             |

**Diferencia respecto a SQL Server:** el equivalente habitual de `BIT` usado como bandera (`0`/`1`) es `BOOLEAN`, no `BIT(1)`. Ejemplo: `activo BOOLEAN NOT NULL DEFAULT TRUE`.

## 4. Tipos de fecha y hora

| Sintaxis                         | Nombre Equivalente | Almacenamiento | Uso y precisión                                        | Rango o característica                | Observación                                                     |
| -------------------------------- | ------------------ | -------------- | ------------------------------------------------------ | ------------------------------------- | --------------------------------------------------------------- |
| `DATE`                           | -                  | 4 bytes        | Fecha sin hora; resolución de 1 día                    | 4713 a. C. a 5 874 897 d. C.          | Ideal para cumpleaños, vencimientos y días calendario.          |
| `TIME(p) WITHOUT TIME ZONE`      | `TIME(p)`          | 8 bytes        | Hora sin fecha; `p` de 0 - 6 decimales de segundo      | 00:00:00 a 24:00:00                   | Útil para horarios locales.                                     |
| `TIME(p) WITH TIME ZONE`         | `TIMETZ(p)`        | 12 bytes       | Hora y desplazamiento UTC; `p` de 0 a 6                | No incluye fecha                      | No se recomienda: el desplazamiento puede depender de la fecha. |
| `TIMESTAMP(p) WITHOUT TIME ZONE` | `TIMESTAMP(p)`     | 8 bytes        | Fecha y hora sin zona; `p` de 0 a 6                    | 4713 a. C. a 294 276 d. C.            | Apropiado para fechas-hora locales                              |
| `TIMESTAMP(p) WITH TIME ZONE`    | `TIMESTAMPTZ(p)`   | 8 bytes        | Instante absoluto; `p` de 0 a 6                        | 4713 a. C. a 294 276 d. C.            | Se normaliza  a UTC y se muestra según la zona de la sesión.    |
| `INTERVAL(p)`                    | -                  | 16 bytes       | Duraciones (meses, días y microsegundos); `p` de 0 a 6 | Aproximadamente ±178 millones de años | Para periodos y cálculos temporales.                            |

- `TIMESTAMP(3)` registra milisegundos; `TIMESTAMP(6)`, microsegundos.
- `TIMESTAMPTZ` **no conserva la zona horaria ni el desplazamiento original** que acompañó al valor insertado; almacena el instante. 
- Para eventos, pagos y auditoría suele ser preferible `TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`. Para fechas civiles sin hora, `DATE`.

```sql
CREATE TABLE evento (
    id_evento BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha_evento DATE NOT NULL,
    hora_apertura TIME(0),
    creado_en TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    duracion INTERVAL
);
```

## 5. Otros tipos de datos principales

| Categoría         | Tipo de dato                             | Almacenamiento | Uso y característica                                | Observación                                                                      |
| ----------------- | ---------------------------------------- | -------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- |
| Identificadores   | `UUID`                                   | 16 bytes       | Identificador de 128 bits                           | Puede generarse mediante `gen_random_uuid()`.                                    |
| Binarios          | `BYTEA`                                  | Variable       | Cadena de bytes                                     | Útil para archivos pequeños, hashes y contenido binario.                         |
| JSON              | `JSON`                                   | Variable       | Conserva el texto JSON de entrada                   | Preserva detalles de representación, incluidos espacios y orden de claves.       |
|                   | `JSONB`                                  | Variable       | Representación binaria procesada                    | Preferido para consultar e indexar JSON; no conserva orden ni claves duplicadas. |
| Arreglos          | `INTEGER[]`, `TEXT[]`, etc.              | Variable       | Colecciones de elementos del mismo tipo             | Útiles en casos concretos; no reemplazan automáticamente una tabla relacional.   |
| Enumerados        | `ENUM` (tipo definido con `CREATE TYPE`) | 4 bytes        | Conjunto cerrado de etiquetas                       | Requiere definir el tipo antes de usarlo.                                        |
| Redes             | `INET`                                   | 7 u 19 bytes   | Dirección IPv4 o IPv6, opcionalmente con prefijo    | Para direcciones de host o redes.                                                |
|                   | `CIDR`                                   | 7 u 19 bytes   | Bloque de red IPv4/IPv6                             | Almacena la dirección de red y prefijo.                                          |
|                   | `MACADDR`                                | 6 bytes        | Dirección MAC de 48 bits                            | También existe `MACADDR8` (8 bytes).                                             |
| Rangos            | `INT4RANGE`, `INT8RANGE`, `NUMRANGE`     | Variable       | Intervalos de valores enteros o numéricos           | Admiten límites inclusivos/exclusivos.                                           |
| Rangos temporales | `DATERANGE`, `TSRANGE`, `TSTZRANGE`      | Variable       | Intervalos de fechas o instantes                    | Útiles para disponibilidad y vigencia.                                           |
| Búsqueda de texto | `TSVECTOR`                               | Variable       | Documento preparado para búsqueda de texto completo | Puede combinarse con índices GIN.                                                |
|                   | `TSQUERY`                                | Variable       | Consulta de búsqueda textual                        | Orientado a motores de búsqueda dentro de PostgreSQL.                            |
| XML               | `XML`                                    | Variable       | Documento o fragmento XML validado sintácticamente  | Se manipula con funciones de XML.                                                |

## 6. Equivalencias habituales con SQL Server

| SQL Server | PostgreSQL | Consideración |
| --- | --- | --- |
| `TINYINT` | `SMALLINT CHECK (valor BETWEEN 0 AND 255)` | No hay `TINYINT` nativo de uso general. |
| `INT IDENTITY(1,1)` | `INTEGER GENERATED BY DEFAULT AS IDENTITY` | O `GENERATED ALWAYS`; definir aparte `PRIMARY KEY`. |
| `BIGINT IDENTITY(1,1)` | `BIGINT GENERATED ALWAYS AS IDENTITY` | Para claves de gran capacidad. |
| `BIT` | `BOOLEAN` | `TRUE` y `FALSE`, no el tipo de cadena de bits. |
| `NVARCHAR(n)` | `VARCHAR(n)` o `TEXT` | Con base configurada en UTF-8 admite Unicode; no se necesita un `NVARCHAR` aparte. |
| `VARCHAR(MAX)` / `NVARCHAR(MAX)` | `TEXT` | Texto extenso sin tamaño máximo declarado. |
| `VARBINARY(MAX)` | `BYTEA` | Binarios con límite de tamaño por valor. |
| `DECIMAL(p,s)` | `NUMERIC(p,s)` | Exactos; diferente capacidad máxima de precisión. |
| `SMALLMONEY` / `MONEY` | `NUMERIC(p,s)` | Preferible para importes del negocio. Existe `MONEY` en PostgreSQL, pero su tratamiento regional difiere. |
| `DATETIME` / `DATETIME2(3)` | `TIMESTAMP(3)` | Fecha-hora sin huso. |
| `DATETIMEOFFSET(3)` | `TIMESTAMPTZ(3)` | No equivalentes exactos: PostgreSQL no retiene el desplazamiento original. |
| `UNIQUEIDENTIFIER` | `UUID` | Identificador de 128 bits. |
| `JSON` almacenado como `NVARCHAR` | `JSONB` | Permite consulta e indexación especializadas. |

## 7. Recomendaciones para diseño de tablas

1. **Claves primarias:** `INTEGER` o `BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY CHECK (id > 0)`, según volumen esperado. La restricción `CHECK` es la que impide valores negativos.
2. **Cantidades y precios:** `NUMERIC(12,2)` para importes monetarios si se requieren dos decimales; para cálculos de áreas o medidas, considerar `NUMERIC(12,4)` u otra escala definida por el negocio.
3. **Cadenas:** `TEXT` si no existe una regla real de longitud; `VARCHAR(n)` cuando el máximo debe validarse en la base.
4. **Estados sencillos:** `BOOLEAN` solo para dos estados; para flujos de varios estados usar una clave foránea a catálogo, un `ENUM` o una restricción apropiada.
5. **Auditoría y registros de eventos:** `TIMESTAMPTZ(3)` para conservar instantes inequívocos; `DATE` para fechas sin hora.
6. **Restricciones:** complementar los tipos con `NOT NULL`, `CHECK`, `UNIQUE`, `FOREIGN KEY` y `PRIMARY KEY`; la selección del tipo por sí sola no sustituye las reglas del negocio.

## 8. Fuentes oficiales

- [PostgreSQL 18: Numeric Types](https://www.postgresql.org/docs/18/datatype-numeric.html)
- [PostgreSQL 18: Monetary Types](https://www.postgresql.org/docs/18/datatype-money.html)
- [PostgreSQL 18: Character Types](https://www.postgresql.org/docs/18/datatype-character.html)
- [PostgreSQL 18: Boolean Type](https://www.postgresql.org/docs/18/datatype-boolean.html)
- [PostgreSQL 18: Bit String Types](https://www.postgresql.org/docs/18/datatype-bit.html)
- [PostgreSQL 18: Date/Time Types](https://www.postgresql.org/docs/18/datatype-datetime.html)
- [PostgreSQL 18: Data Types](https://www.postgresql.org/docs/18/datatype.html)
- [PostgreSQL 18: Identity Columns](https://www.postgresql.org/docs/18/ddl-identity-columns.html)
