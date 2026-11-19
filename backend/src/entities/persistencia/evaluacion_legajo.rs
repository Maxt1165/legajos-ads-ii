//! Fila de `app.evaluacionlegajo`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct EvaluacionLegajo {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idcomisionasignada")]
    pub id_comision_asignada: i32,
    #[sqlx(rename = "fechainicio")]
    pub fecha_inicio: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "fechaconclusion")]
    pub fecha_conclusion: Option<chrono::DateTime<chrono::Utc>>,
    #[sqlx(rename = "estado")]
    pub estado: String,
    #[sqlx(rename = "puntajetotal")]
    pub puntaje_total: Option<rust_decimal::Decimal>,
    #[sqlx(rename = "cumpleminimo")]
    pub cumple_minimo: Option<bool>,
    #[sqlx(rename = "puntajeporrubro")]
    pub puntaje_por_rubro: Option<serde_json::Value>,
    #[sqlx(rename = "recomendacion")]
    pub recomendacion: Option<String>,
}
