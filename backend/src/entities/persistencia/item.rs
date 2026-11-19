//! Fila de `app.item`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Item {
    #[sqlx(rename = "id")]
    pub id: i16,
    #[sqlx(rename = "idsubrubro")]
    pub id_sub_rubro: i16,
    #[sqlx(rename = "unidad")]
    pub unidad: String,
    #[sqlx(rename = "descripcion")]
    pub descripcion: String,
    #[sqlx(rename = "puntajeporunidad")]
    pub puntaje_por_unidad: rust_decimal::Decimal,
    #[sqlx(rename = "limiteaplicable")]
    pub limite_aplicable: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "bonificacionporunidad")]
    pub bonificacion_por_unidad: Option<rust_decimal::Decimal>,
}
