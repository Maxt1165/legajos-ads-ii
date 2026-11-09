---
tipo: caso-de-uso
estado: documentado-con-prototipo-local
actor-principal: Comité evaluador
requisitos: [RF14, RDN-12, RDN-13]
---
# CU08 - Registrar recomendaciones de evaluación

## Objetivo

Registrar una recomendación fundamentada del comité a partir de los resultados de evaluación. Se conserva el flujo recibido del equipo el 15/10/2026. “Consultar ratificación” y “mostrar ratificación” se interpretan en la interfaz como revisar antecedentes/resultados para recomendar; no representan una resolución ya emitida.

## Precondiciones

Docente y evaluación disponibles. Para emitir, el prototipo requiere evaluación finalizada y antecedentes coherentes con su cierre. Validaciones pendientes, observadas o posteriores al cierre requieren revisión antes de una nueva recomendación. El sistema definitivo debe verificar autorización del comité y las evidencias de requisitos; el ejemplo utiliza condiciones precargadas y ficticias.

## Flujo principal

1. Comité busca docente y obtiene sus datos (mensajes 1-5).
2. Selecciona docente; sistema consulta evaluación y muestra información para revisar ratificación (6-10).
3. Comité abre formulario; sistema lo presenta (11-13).
4. Comité emite recomendación y fundamento (14-15).
5. Sistema guarda recomendación asociada a EvaluacionLegajo (16).

La interfaz añade confirmación visible después del guardado. Esa respuesta de presentación complementa el flujo, cuyo último mensaje recibido es guardarRecomendacion().

## Contenido del formulario

- Recomendación: ratificar, no ratificar, o ratificar y proponer promoción.
- Fundamento obligatorio, máximo de producto de 3000 caracteres.
- Contexto: puntaje, mínimo, categoría, estado de evaluación y condiciones de promoción del ejemplo.

El límite de caracteres y la organización del formulario son decisiones de interfaz, no mandatos del reglamento.

## Alternativas y reglas

- Evaluación en curso: mostrar aviso e impedir emisión; permitir revisar el contexto.
- Total menor a 55: no habilitar recomendación de ratificación/promoción; no emitir automáticamente no ratificación.
- Promoción sin condiciones verificadas: opción no disponible. En la demo las condiciones están precargadas; la comprobación institucional completa queda pendiente de backend.
- Campos vacíos: mostrar error y llevar foco al primero inválido.
- Recomendación existente: mostrar la última y permitir nueva versión cuando el expediente esté coherente, sin borrar historial. Si hay inconsistencias, mostrarla como registro previo y bloquear nueva emisión.
- Cancelar: cerrar formulario sin emitir ni modificar recomendación.
- Fallo de persistencia: mantener operación en sesión y advertirlo.

Sustento: art. 13.f (resultados, ratificar/no ratificar y propuesta de promoción); art. 18 (55 sin redondeo); arts. 2 y 6 (ratificación previa y condiciones de promoción). Ver [[01-Contexto/Normativa del proceso#Elegibilidad y modalidades del proceso]].

## Poscondición

Queda recomendación vinculada a docente/evaluación, fundamento y fecha. CU09 puede incorporarla a un informe. La emisión **no** aprueba el dictamen del Consejo de Facultad ni ejecuta ascenso.

## Participantes y secuencia

| Tipo | Participantes |
| --- | --- |
| Actor | Comité evaluador |
| Boundary | BuscarDocente, FormularioRecomendacion |
| Control | ControlRecomendacion |
| Entity | Docente, EvaluacionLegajo |

El fragmento recibido usa sintaxis de participantes de PlantUML. Se convirtió a Mermaid para lectura nativa en Obsidian, conservando orden, nombres y los 16 mensajes.

```mermaid
sequenceDiagram
    actor A as Comité evaluador
    box Boundary
        participant B1 as BuscarDocente
        participant B2 as FormularioRecomendacion
    end
    box Control
        participant C1 as ControlRecomendacion
    end
    box Entity
        participant E1 as Docente
        participant E2 as EvaluacionLegajo
    end
    A->>B1: 1: buscarDocente()
    B1->>C1: 2: consultarDocente()
    C1->>E1: 3: buscarDocente()
    E1-->>C1: 4: datosDocente
    C1->>B1: 5: mostrarDocente()
    A->>B1: 6: seleccionarDocente()
    B1->>C1: 7: consultarRatificacion()
    C1->>E2: 8: obtenerEvaluacion()
    E2-->>C1: 9: datosEvaluacion
    C1->>B1: 10: mostrarRatificacion()
    A->>B1: 11: abrirFormulario()
    B1->>C1: 12: solicitarFormulario()
    C1->>B2: 13: mostrarFormulario()
    A->>B2: 14: emitirRecomendacion()
    B2->>C1: 15: registrarRecomendacion()
    C1->>E2: 16: guardarRecomendacion()
```

Fuente editable: [[03-Diseño UML/Archivos/CU08-secuencia.mmd]].

## Interfaz y validación

Ruta: `/#/recomendaciones`. Implementación: Recommendations en `frontend/src/features/evaluation/Recommendations.tsx`; TeacherSearch, TeacherSummary y ScoreSummary en `shared.tsx`.

Recorrido: seleccionar Ana, revisar 77,1 puntos, emitir recomendación fundamentada y comprobar su aparición en CU09 y CU10. Luis muestra 50 puntos y limita opciones; Elena tiene evaluación en curso e impide emisión.

Véanse [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]], [[04-Implementación/Interfaces/Identidad visual#Identidad visual]] y [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].

El cierre y la vigencia de antecedentes se revisan en [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]]. Los antecedentes antiguos de la demo se conservan; no se recalcula CU07 ni se reabre el expediente automáticamente.
