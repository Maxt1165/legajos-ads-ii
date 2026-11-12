//! Fila de `app.presentacionmerito`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct PresentacionMerito {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idpostulacion")]
    pub id_postulacion: i32,
    #[sqlx(rename = "idregistromerito")]
    pub id_registro_merito: i32,
    #[sqlx(rename = "idversiondoc")]
    pub id_version_doc: i16,
    #[sqlx(rename = "idsubrubro")]
    pub id_sub_rubro: Option<i16>,
    #[sqlx(rename = "iditem")]
    pub id_item: Option<i16>,
    #[sqlx(rename = "cantidaddeclarada")]
    pub cantidad_declarada: i16,
    #[sqlx(rename = "estado")]
    pub estado: String,
    #[sqlx(rename = "fechapresentacion")]
    pub fecha_presentacion: chrono::DateTime<chrono::Utc>,
}
