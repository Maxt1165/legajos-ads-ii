//! Fila de `app.postulacion`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Postulacion {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idconvocatoria")]
    pub id_convocatoria: i32,
    #[sqlx(rename = "idlegajo")]
    pub id_legajo: i32,
    #[sqlx(rename = "fechahora")]
    pub fecha_hora: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "estado")]
    pub estado: Option<String>,
    #[sqlx(rename = "categoriasolicitada")]
    pub categoria_solicitada: Option<super::Categoria>,
}
