//! Fila de `app.convocatoria`; nombres SQL explícitos para columnas sin comillas.
#[derive(Clone, serde::Serialize, sqlx::FromRow, Debug)]
pub struct Convocatoria {
    #[sqlx(rename = "id")]
    pub id: i32,
    #[sqlx(rename = "idfacultad")]
    pub id_facultad: i16,
    #[sqlx(rename = "idtablacalificacion")]
    pub id_tabla_calificacion: i16,
    #[sqlx(rename = "tipoproceso")]
    pub tipo_proceso: bool,
    #[sqlx(rename = "numresolucion")]
    pub num_resolucion: Option<String>,
    #[sqlx(rename = "fechaapertura")]
    pub fecha_apertura: chrono::DateTime<chrono::Utc>,
    #[sqlx(rename = "fechacierre")]
    pub fecha_cierre: Option<chrono::DateTime<chrono::Utc>>,
    #[sqlx(rename = "estado")]
    pub estado: String,
}
