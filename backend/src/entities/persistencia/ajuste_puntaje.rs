//! Fila de `app.ajustepuntaje`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct AjustePuntaje {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idepruebadetalle")]
    pub id_e_prueba_detalle: Option<i32>,
    #[sqlx(rename = "idevalmerito")]
    pub id_eval_merito: Option<i32>,
    #[sqlx(rename = "puntajeanterior")]
    pub puntaje_anterior: rust_decimal::Decimal,
    #[sqlx(rename = "puntajenuevo")]
    pub puntaje_nuevo: rust_decimal::Decimal,
    #[sqlx(rename = "justificacion")]
    pub justificacion: String,
    #[sqlx(rename = "fechahora")]
    pub fecha_hora: chrono::DateTime<chrono::Utc>,
}
