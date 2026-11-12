//! Fila de `app.rubro`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Rubro {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idtablacalificacion")]
    pub id_tabla_calificacion: i16,
    #[sqlx(rename = "numero")]
    pub numero: i32,
    #[sqlx(rename = "denominacion")]
    pub denominacion: String,
    #[sqlx(rename = "puntajemaximo")]
    pub puntaje_maximo: rust_decimal::Decimal,
    #[sqlx(rename = "modoacumulacion")]
    pub modo_acumulacion: bool,
    #[sqlx(rename = "instrucciones")]
    pub instrucciones: Option<serde_json::Value>,
}
