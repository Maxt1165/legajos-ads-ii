---
tipo: normativa
tags: [plazos, proceso, calendario]
---
# Plazos y calendario

Fuente: [[Reglamento.pdf#page=3|art. 11, pp. 3-4]] y [[Reglamento.pdf#page=4|art. 13, pp. 4-5]].

## Plazos expresos

| ID | Actuación | Evento de referencia | Plazo / unidad expresada | Responsable | Fuente |
| --- | --- | --- | --- | --- | --- |
| PLA-01 | Instalar comisión | Citación del presidente | Dentro de 5 días hábiles | Comisión / presidente | 13.a |
| PLA-02 | Sesión de evaluación | Recepción de legajo por comisión | Entre quinto y décimo día hábil | Comisión | 13.c |
| PLA-03 | Subsanar omisiones | Comisión otorga plazo al encontrar legajo incompleto | 3 días hábiles | Docente; comisión verifica | 13.d |
| PLA-04 | Diferir clase magistral por acuerdo | Clase programada; el texto no detalla el inicio del cómputo | Máximo 1 día hábil | Comisión | 13.e |
| PLA-05 | Publicar puntajes en vitrinas de Facultad | Conclusión de evaluación | Al día siguiente; sin calificación de hábil | Comisión | 13.e |
| PLA-06 | Elevar actuados e informe final al Consejo de Facultad | Secuencia posterior a evaluación; hito inicial no explícito en 13.f | Dentro de 3 días hábiles | Comisión | 13.f |
| PLA-07 | Elaborar, publicar y alcanzar informe final al Consejo de Facultad | Fin del proceso de evaluación | No más de 8 días; sin calificación de hábiles | Comisión | 11.b |
| PLA-08 | Atender reclamaciones de las partes | Publicación de resultados | 24 horas; redacción referida a atención de reclamaciones | Comisión | 11.c |

## Reglas de lectura

- PLA-06 y PLA-07 coexisten con redacciones distintas: no elegir automáticamente uno ni sumarlos. Se necesita criterio institucional.
- Las 24 horas de PLA-08 se refieren al deber de atender reclamaciones. El texto no distingue claramente ventana de presentación y plazo de resolución; no presumir que son dos plazos independientes de 24 horas.
- El PDF no define si PLA-03 suspende o amplía la ventana de PLA-02.
- No convertir los 8 días ni el día siguiente en días hábiles por analogía.
- No hay plazo expreso aquí para impugnaciones del art. 20, resolución del Consejo de Facultad/Universitario o solicitud de RR. HH.
- Las etapas del art. 13 son consecutivas y preclusivas; falta precisar el tratamiento de vencimientos y excepciones.

## Datos recomendados para seguimiento

Propuesta de sistema: registrar evento origen, fecha/hora, responsable, fecha de comunicación y evidencia, unidad de plazo, calendario utilizado, vencimiento calculado, estado y acuerdo que justifique una reprogramación. Conservar por separado fecha de emisión y de recepción.

Los días hábiles necesitan calendario institucional y criterio de cómputo validados. La fuente no especifica feriados, hora de corte, día inicial, zona horaria ni medio de notificación. No fijarlos como reglas normativas sin acuerdo.

## Secuencia temporal de referencia

```mermaid
flowchart LR
    A[Citación] -->|5 días hábiles| B[Instalación]
    B --> C[Solicitud y recepción del legajo]
    C -->|Entre día hábil 5 y 10| D[Sesión de evaluación]
    D --> E{Omisiones}
    E -->|Sí: 3 días hábiles| F[Subsanación]
    E -->|No| G[Evaluación documental, clase y entrevista]
    F --> G
    G -->|Día siguiente| H[Publicación de puntajes]
    H --> I[Reclamaciones: art. 11.c]
    G --> J[Informe: contrastar arts. 13.f y 11.b]
```

La figura ordena hitos; no resuelve suspensión de plazos ni la coordinación de informe/reclamaciones. Véase [[02-Normativa/Dudas e inconsistencias del reglamento]].
