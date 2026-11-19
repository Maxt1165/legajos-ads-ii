# Entidades de persistencia

Una estructura `sqlx::FromRow` por cada una de las 33 tablas de `migrations/1_tablas.sql`, incluida la tabla interna de control. No hay tablas adicionales en las migraciones 2–5.

Los módulos antiguos fuera de esta carpeta son DTO de la API activa o código de la versión anterior deshabilitado. Las nuevas entidades se importan desde `entities::persistencia::<modulo>`; añadirlas no habilita endpoints ni repositorios.

- Identificadores SMALLINT/INT/BIGINT: i16/i32/i64.
- Fechas: NaiveDate y DateTime<Utc>; columnas anulables: Option.
- JSON/JSONB: serde_json::Value; NUMERIC: Decimal, sin pérdida binaria.
- Categoria: enum SQLx con etiquetas AUXILIAR, ASOCIADO y PRINCIPAL.
- Nombres snake_case en Rust; `sqlx(rename)` conserva los nombres PostgreSQL, incluido `datosespecíficos`.
- La entidad Usuario excluye el hash de la serialización y no implementa Debug.
- Las restricciones CHECK, unicidad y claves foráneas siguen siendo responsabilidad de PostgreSQL; una entidad no valida por sí sola las reglas de una escritura.

`cargo test --test entidades_bd -- --ignored` comprueba lecturas del esquema y decodificación de filas construidas en SELECT para probar también entidades de tablas vacías. Requiere DATABASE_URL; no escribe en la BD.
