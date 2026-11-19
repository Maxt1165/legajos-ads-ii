---
tipo: proceso
tags: [proceso, ratificacion, promocion, actores, estados]
---
# Procesos del negocio, actores y estados

Síntesis operativa basada en `docs/Reglamento.pdf` (arts. 2–20) y en [[01-Contexto/Normativa del proceso]].

## 1. Participantes y composición de la comisión

| Actor / órgano | Responsabilidad en el proceso | Sustento |
| --- | --- | --- |
| Docente ordinario | Actualizar legajo, postular, subsanar observaciones (3 días hábiles), rendir clase/entrevista, consultar resultados e impugnar | Arts. 13.b–d, 15, 17, 20 |
| Comisión de Evaluación | Instalar sesión, solicitar legajo a RR. HH., validar documentos, comunicar documentos de oficio, calificar, suscribir acta, publicar resultados, atender reclamaciones y elevar informe con recomendación | Arts. 9–11, 13 |
| Consejo de Facultad | Designar comisión por departamento, iniciar ratificación, aprobar dictámenes por mayoría simple y resolver apelaciones en segunda instancia | Arts. 8–9, 12, 20 |
| Consejo Universitario | Emitir resolución final de ratificación/promoción, resolver en última instancia y decidir casos no previstos | Arts. 12, 20, Transitoria 1.ª |

**Integración de la comisión por Departamento Académico (art. 9):** Decano (presidente), Director del Departamento, Profesor especialista del departamento (titular/suplente), Decano representante del Consejo Universitario (con voz y voto) y representante del tercio estudiantil (observador). Prohibido parentesco hasta 4.º grado de consanguinidad y 2.º de afinidad (art. 10).

## 2. Etapas normativas (art. 13)

| Inciso | Actuación | Plazo normativo |
| --- | --- | --- |
| `13.a` | Instalación de la comisión tras citación del presidente | Hasta 5 días hábiles desde citación |
| `13.b` | Solicitud de legajo a RR. HH. y actualización previa por el docente | Sin plazo expreso de entrega |
| `13.c` | Sesión de evaluación tras recepción del legajo | Entre el 5.º y 10.º día hábil desde recepción |
| `13.d` | Observación de omisiones documentales y subsanación por el docente | 3 días hábiles |
| `13.e` | Comunicación de documentos de oficio, calificación por tabla, clase magistral y entrevista, acta suscrita y publicación en vitrina | Clase diferible 1 día hábil; publicación al día siguiente |
| `13.f` | Elevación de actuados e informe final con recomendación al Consejo de Facultad | 3 días hábiles (contrastar con 8 días del art. 11.b: `DN-01`) |
| `13.g` | Remisión del expediente aprobado al Consejo Universitario para resolución | Sin plazo expreso |

```mermaid
flowchart TD
    A["Actualizar legajo y postular a convocatoria"] --> B["Instalar comisión y asignar postulación"]
    B --> C["Validar documentos presentados"]
    C --> D{"¿Existen observaciones?"}
    D -->|Sí| E["Subsanar dentro del plazo (3 días hábiles)"]
    D -->|No| F["Calificar rubros 1-11, clase magistral y entrevista"]
    E --> F
    F --> G["Cerrar evaluación con acta e informe"]
    G --> H["Publicar informe y consultar resultados"]
```

## 3. Estados en el modelo de datos (`app`)

El esquema PostgreSQL (`backend/migrations/1_tablas.sql`) separa el estado de cada entidad:

- **Convocatoria (`app.Convocatoria.estado`):** `'0'` abierta (sin fecha de cierre), `'1'` cerrada (`fechaCierre` registrada), `'2'` cancelada/archivada.
- **Presentación de mérito (`app.PresentacionMerito.estado`):** `'0'` aprobada/vigente, `'1'` observada, `'2'` rechazada.
- **Validación y observación (`app.ValidacionDocumento`, `app.ObservacionDocumental`, `app.Subsanacion`):** decisión booleana (`TRUE` válido / `FALSE` observado o rechazado), observación con `fechaLimite` y `estado` de resolución, y subsanación con `estadoRevision`.
- **Evaluación (`app.EvaluacionLegajo.estado`):** `'0'` en curso, `'1'` concluida con acta (`fechaConclusion`, `puntajeTotal`, `cumpleMinimo`, `recomendacion`), `'2'` anulada.
- **Informe (`app.InformeEvaluacion`):** emitido al cerrar la evaluación y publicado mediante `estadoPublicacion = TRUE` (`fechaPublicacion`).

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:17:00-05:00
