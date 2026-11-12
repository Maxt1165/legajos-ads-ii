//! Fila de `app.subrubro`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct SubRubro {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idrubro")]
    pub id_rubro: i16,
    #[sqlx(rename = "descripcion")]
    pub descripcion: String,
    #[sqlx(rename = "orden")]
    pub orden: i16,
    #[sqlx(rename = "puntajemaximo")]
    pub puntaje_maximo: rust_decimal::Decimal,
    #[sqlx(rename = "modoacumulacion")]
    pub modo_acumulacion: bool,
    #[sqlx(rename = "instrucciones")]
    pub instrucciones: Option<serde_json::Value>,
}
