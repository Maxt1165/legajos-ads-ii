use sqlx::PgPool;

/// Ejecuta las migraciones pendientes de ./migrations.
///
/// A DIFERENCIA DEL EJEMPLO, aquí NUNCA se borra el esquema: en Legajos hay documentos,
/// evaluaciones y auditoría que no se pueden perder. Regla de oro: una migración ya
/// aplicada no se edita; cualquier cambio va en una migración nueva (N_descripcion.sql).
pub async fn ejecutar_migraciones(pool: &PgPool) {
    sqlx::query("CREATE SCHEMA IF NOT EXISTS app")
        .execute(pool)
        .await
        .expect("No se pudo crear el esquema app");

    sqlx::migrate!("./migrations")
        .run(pool)
        .await
        .expect("No se pudieron ejecutar las migraciones (¿editaste una ya aplicada?)");

    println!("Migraciones verificadas correctamente.");
}
