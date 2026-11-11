---
tipo: caso-de-uso
estado: documentado-con-prototipo-local
actor-principal: Comité evaluador
requisitos: [RF14, RDN-13]
---
# CU09 - Generar informes de evaluación

## Objetivo y precondiciones

Generar y registrar un informe para el docente seleccionado con parámetros definidos por el comité. Deben existir legajo y evaluación; para informe final el prototipo exige evaluación finalizada, validaciones coherentes con el cierre y recomendación vigente registrada por CU08. Si falta alguna, puede prepararse resumen de puntajes como borrador, claramente identificado.

## Flujo principal

1. Comité busca docente; sistema consulta y muestra datos (mensajes 1-5).
2. Selecciona docente; sistema obtiene y muestra legajo (6-10).
3. Abre configuración; sistema presenta formulario de parámetros (11-13).
4. Define parámetros (14).
5. Solicita generación; sistema obtiene evaluación y registra InformeEvaluacion con parámetros y datos (15-18).

La vista previa y la descarga son funciones de presentación añadidas para que el resultado registrado sea consultable. No cambian los 18 mensajes del diagrama recibido.

## Parámetros del prototipo

| Parámetro | Comportamiento |
| --- | --- |
| Tipo | Informe final de evaluación o resumen de puntajes/borrador |
| Título | Obligatorio; máximo 140 caracteres |
| Desglose por rubro | Opcional; muestra once rubros, puntos y máximos |
| Revisión documental | Opcional; incluye estados y justificaciones capturados al generar |
| Resultados y recomendación | Incluidos en contenido principal; recomendación obligatoria para informe final |

El informe se guarda como instantánea: una revisión o recomendación posterior no reescribe el informe generado. La exportación es HTML descargable, que puede imprimirse desde un navegador; no se afirma generación de PDF ni firma digital.

## Alternativas y poscondiciones

- Sin informes: estado vacío con instrucción para configurar.
- Sin recomendación, con evaluación en curso o antecedentes/recomendación desactualizados: impedir informe final y explicar cada causa. El borrador conserva avisos y puntaje provisional cuando corresponda.
- Título vacío: error asociado, foco y ninguna creación.
- Cancelación: no se crea informe.
- Éxito: aparecer en lista del docente, mostrar contenido y permitir descarga real.
- Selección de informe previo: presentar su instantánea, no los valores actuales del expediente.
- Cambio de docente: mostrar solo sus informes y reiniciar formulario.
- Fallo de almacenamiento: advertir persistencia limitada a sesión.

Se conserva identificador, docente, fecha/hora, parámetros, puntajes y recomendación capturada. El nombre de descarga contiene referencia única para distinguir versiones.

## Sustento y límites

Art. 13.f: resultados, recomendación de ratificar/no ratificar y propuesta de promoción cuando corresponda; art. 13.e: acta suscrita; arts. 11.b y 13.f: plazos cuya coordinación sigue pendiente en [[01-Contexto/Normativa del proceso#Plazos y calendario]].

Un informe HTML de la demo no acredita suscripción del acta, aprobación institucional ni resolución final. Publicar resultados y elevar a consejos son actuaciones separadas.

## Participantes BCE y secuencia

| Tipo | Participantes |
| --- | --- |
| Boundary | BuscarDocente, ConsultarLegajo, FormularioInforme |
| Control | ControlInformeEvaluacion |
| Entity | Docente, LegajoDocente, EvaluacionLegajo, InformeEvaluacion |

Se conserva numeración manual y se omite la directiva autonumber off del texto recibido, innecesaria para mensajes ya numerados.

```mermaid
sequenceDiagram
    actor A as Comité evaluador
    box rgb(235, 245, 255) Boundary
        participant B1 as BuscarDocente
        participant B2 as ConsultarLegajo
        participant B3 as FormularioInforme
    end
    box rgb(255, 245, 225) Control
        participant C1 as ControlInformeEvaluacion
    end
    box rgb(235, 250, 235) Entity
        participant E1 as Docente
        participant E2 as LegajoDocente
        participant E3 as EvaluacionLegajo
        participant E4 as InformeEvaluacion
    end
    A->>B1: 1: buscarDocente()
    B1->>C1: 2: consultarDocente()
    activate C1
    C1->>E1: 3: buscarDocente()
    E1-->>C1: 4: datosDocente
    C1->>B1: 5: mostrarDocente()
    deactivate C1
    A->>B1: 6: seleccionarDocente()
    B1->>C1: 7: solicitarLegajo()
    activate C1
    C1->>E2: 8: obtenerLegajo()
    E2-->>C1: 9: datosLegajo
    C1->>B2: 10: mostrarLegajo()
    deactivate C1
    A->>B2: 11: configurarInforme()
    B2->>C1: 12: solicitarFormularioParametros()
    activate C1
    C1->>B3: 13: mostrarFormulario()
    deactivate C1
    A->>B3: 14: definirParametros()
    B3->>C1: 15: generarInforme(parametros)
    activate C1
    C1->>E3: 16: obtenerEvaluacion()
    E3-->>C1: 17: datosEvaluacion
    C1->>E4: 18: registrarInforme(parametros, datosEvaluacion)
    deactivate C1
```

Fuente editable: [[03-Diseño UML/Archivos/CU09-secuencia.mmd]].

## Interfaz y validación

Ruta: `/#/informes`. Implementación: Reports y ReportPreview en `frontend/src/features/evaluation/Reports.tsx`; instantánea/exportación en `frontend/src/features/evaluation/model.ts`.

Recorrido: emitir recomendación en CU08, configurar informe final, generar, revisar los once rubros y descargar HTML. Generar otro registro después de modificar recomendación y comprobar que el primero mantiene el fundamento anterior.

Véanse [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]] y [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].

Los informes anteriores son instantáneas históricas, no certificaciones del estado actual. Las guardas y la conservación de antecedentes se documentan en [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]].
