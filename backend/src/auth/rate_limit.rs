use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;

/// Limitador en memoria (se reinicia al reiniciar el servidor). Suficiente para el proyecto.
#[derive(Clone)]
pub struct RateLimiter {
    intentos: Arc<RwLock<HashMap<String, Vec<Instant>>>>,
    max_intentos: usize,
    ventana: Duration,
}

impl RateLimiter {
    pub fn new(max_intentos: usize, ventana_secs: u64) -> Self {
        Self {
            intentos: Arc::new(RwLock::new(HashMap::new())),
            max_intentos,
            ventana: Duration::from_secs(ventana_secs),
        }
    }

    pub async fn permitido(&self, clave: &str) -> bool {
        let mut intentos = self.intentos.write().await;
        let ahora = Instant::now();
        let registros = intentos.entry(clave.to_string()).or_insert_with(Vec::new);
        registros.retain(|t| ahora.duration_since(*t) < self.ventana);
        if registros.len() >= self.max_intentos {
            return false;
        }
        registros.push(ahora);
        true
    }
}
