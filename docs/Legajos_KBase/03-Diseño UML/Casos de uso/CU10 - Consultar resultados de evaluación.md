---
tipo: caso-de-uso
estado: documentado-con-prototipo-local
actor-principal: Docente
requisitos: [RF07, RDN-12]
---
# CU10 - Consultar detalle de evaluación

Nombre vigente en el informe y en el diagrama general. El nombre histórico del archivo se conserva para mantener los enlaces de Obsidian. CU11 se denomina «Consultar resultados de evaluación»; CU10 desarrolla el detalle de la evaluación propia.

## Objetivo y alcance confirmado

El docente consulta **su propio** legajo, evaluación, puntajes por rubro y calificaciones. El flujo remitido por el equipo el 15/10/2026 resuelve la diferencia anterior: **CU10 es consulta**, no publicación de resultados.

El catálogo actual de `docs/InformeADS_II_Entrega_02.typ` define RF15 como consulta de resultados según permisos. CU10 detalla esa consulta; RF07 corresponde al seguimiento del legajo. La publicación se conserva como capacidad RDN-14 distinta.

## Actor y precondiciones

Docente con evaluación disponible. En producción, identidad y autorización deben determinar el legajo accesible desde servidor. En la interfaz integrada, la consulta corresponde al docente vinculado a la cuenta activa y a sus resultados publicados; Ana Torres y Luis Mendoza son escenarios precargados. CU00 implementa acceso simulado, sin autenticación ni autorización de backend.

## Flujo principal

1. Docente abre legajo; sistema obtiene datos y lo presenta (mensajes 1-5).
2. Abre detalle de evaluación (6-7).
3. Sistema obtiene evaluación (8-9), puntajes por rubro (10-11) y calificaciones de ítems (12-13).
4. Presenta detalle de evaluación al docente (14).

## Información visible

- Identidad, categoría, departamento y proceso.
- Puntaje final y mínimo 55/100 sin redondeo.
- Once rubros con obtenido y máximo.
- Calificaciones por ítem de los once rubros, incluidos componentes de clase/entrevista, y evidencias de muestra disponibles.
- Estado y justificación de las validaciones documentales.
- Recomendación del comité, si existe, con aviso de resolución pendiente.

La evaluación de ejemplo suma 77,1. El rubro clase/entrevista muestra 0,8 + 2,6 + 2,5 + 0,8 + 1,8 = 8,5. Los documentos de muestra cubren solo tres rubros; no se presentan como un expediente institucional completo.

## Alternativas y poscondición

- Recomendación no emitida: mostrar estado pendiente sin ocultar puntajes.
- Documento sin validación: indicar pendiente, sin interpretarlo como aprobación o rechazo.
- Rubro sin documentos de muestra: explicitar ausencia de ejemplos.
- Abrir/cerrar detalle o un rubro: controla visibilidad, no modifica datos.
- Antecedentes de una versión anterior contradictorios con el cierre: mostrar aviso, puntaje registrado y recomendación como registro previo; no borrar historia.
- Datos locales ilegibles: mostrar aviso y cargar ejemplos iniciales.
- No hay acciones de edición, calificación ni publicación en la vista docente.

La consulta no cambia estado del expediente ni sustituye reclamación o impugnación. Se presenta como acceso de seguimiento; el reglamento exige publicación física y trámites específicos, no esta pantalla particular.

## Participantes y secuencia

| Tipo | Participantes |
| --- | --- |
| Boundary | ConsultarLegajo, DetalleEvaluacion |
| Control | ControlConsultaEvaluacion |
| Entity | LegajoDocente, EvaluacionLegajo, PuntajeRubro, CalificacionItem |

Se conserva la numeración manual de 14 mensajes y la nota final; se omite autonumber off porque no se utiliza numeración automática.

```mermaid
sequenceDiagram
    actor A as Docente
    box rgb(235, 245, 255) Boundary
        participant B1 as ConsultarLegajo
        participant B2 as DetalleEvaluacion
    end
    box rgb(255, 245, 225) Control
        participant C1 as ControlConsultaEvaluacion
    end
    box rgb(235, 250, 235) Entity
        participant E1 as LegajoDocente
        participant E2 as EvaluacionLegajo
        participant E3 as PuntajeRubro
        participant E4 as CalificacionItem
    end
    A->>B1: 1: abrirLegajo()
    B1->>C1: 2: solicitarLegajo()
    activate C1
    C1->>E1: 3: obtenerLegajo()
    E1-->>C1: 4: datosLegajo
    C1->>B1: 5: mostrarLegajo()
    deactivate C1
    A->>B1: 6: abrirDetalleEvaluacion()
    B1->>C1: 7: consultarEvaluacion()
    activate C1
    C1->>E2: 8: obtenerEvaluacion()
    E2-->>C1: 9: datosEvaluacion
    C1->>E3: 10: obtenerPuntajes()
    E3-->>C1: 11: puntajesPorRubro
    C1->>E4: 12: obtenerCalificaciones()
    E4-->>C1: 13: detalleCalificaciones
    C1->>B2: 14: mostrarDetalleEvaluacion()
    deactivate C1
    Note over A,B2: El docente visualiza el detalle de su evaluación
```

Fuente editable: [[03-Diseño UML/Archivos/CU10-secuencia.mmd]].

## Interfaz y validación

Ruta: `/#/mi-evaluacion`. Implementación: EvaluationResults en `frontend/src/features/evaluation/EvaluationResults.tsx`; ScoresTable en `shared.tsx`. Solo lectura.

Recorrido: abrir detalle, comprobar total y once topes, expandir un rubro y revisar las validaciones del propio legajo; comprobar recomendación emitida en CU08. Una observación de Elena en CU06 no debe aparecer en el legajo de Ana. Navegación directa a esta ruta no debe mostrar selector de otros docentes.

Referencias: [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]], [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]], [[02-Análisis/Requisitos/Catálogo de requisitos#Índice de requisitos]] y [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].

Alcance y verificación cruzada: [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]].
