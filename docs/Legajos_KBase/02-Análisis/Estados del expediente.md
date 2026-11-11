---
tipo: propuesta-de-modelo
estado: por-validar
tags: [estados, expediente, analisis]
---
# Estados del expediente

Propuesta informática basada en [[Reglamento.pdf#page=4|arts. 11-13, pp. 3-5]] y art. 20. Los nombres y transiciones no aparecen como catálogo en el PDF. Deben validarse antes de implementación.

## Etapa, estado documental y resultado son distintos

- **Etapa del expediente:** dónde se encuentra el trámite.
- **Estado de evidencia:** pendiente de revisión, observada o con decisión registrada.
- **Resultado académico:** ratificación/no ratificación y, si procede, promoción/no promoción.
- **Ejecución de promoción:** registro separado de resolución y ejercicio presupuestal.

Tener documento observado no equivale a no ratificación; obtener 55 no equivale a promoción ejecutada.

## Estados candidatos

| Estado propuesto                   | Entrada o evidencia                                       | Avance permitido / validación                               |
| ---------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------- |
| Preparación                        | Legajo en actualización y solicitud en preparación        | Docente completa información; política de edición a acordar |
| Inicio autorizado                  | Actuación de inicio según ratificación/promoción          | Comprobar autoridad y requisitos de inicio                  |
| Comisión instalada                 | Designación, citación e instalación                       | Presidente solicita legajo                                  |
| Legajo recibido                    | Fecha de recepción por comisión                           | Abrir revisión y ventana del art. 13.c                      |
| En revisión documental             | Revisión de integridad                                    | Evaluar o registrar omisiones                               |
| En subsanación                     | Omisiones y otorgamiento de 3 días hábiles                | Recibir respuesta y decisión de comisión                    |
| En evaluación                      | Documentos de oficio comunicados y evidencias disponibles | Registrar tabla, clase y entrevista                         |
| Resultados registrados             | Puntajes y acta de sesión                                 | Publicar y tramitar actuaciones posteriores                 |
| Resultados publicados              | Fecha y soporte de publicación                            | Gestionar reclamaciones; coordinación temporal pendiente    |
| Informe elevado                    | Informe, recomendación y actuados enviados                | Consejo de Facultad revisa                                  |
| Aprobado por Consejo de Facultad   | Acuerdo por mayoría simple                                | Remitir al Consejo Universitario                            |
| Resuelto por Consejo Universitario | Resolución y resultado                                    | Registrar efectos y, si procede, ejecución de promoción     |

## Trámites y banderas separados

Reclamación, impugnación y ejecución presupuestal conviene modelarlos como registros relacionados para conservar historia de la decisión recurrida. Una impugnación no debe borrar el puntaje original ni la resolución anterior.

Para una omisión no subsanada o respuesta tardía, registrar el hecho y la decisión competente. El PDF no fija rechazo automático ni transición a separación.

## Historial mínimo propuesto

Origen, destino, fecha/hora, usuario/autoridad, actuación justificativa, observación, versión de documentos y plazo asociado. Cambios fuera de secuencia requieren decisión documentada; el art. 13 declara etapas preclusivas, pero no define sus excepciones informáticas.

Consultar [[01-Contexto/Normativa del proceso#Plazos y calendario]] antes de convertir vencimientos en bloqueos.

## Controles del prototipo actual

CU06 permite registrar veredictos mientras la evaluación esté abierta y consulta documentos de procesos concluidos. CU08/CU09 revisan coherencia temporal de antecedentes y recomendación antes de una nueva emisión/informe final. Esto no implementa reapertura, finalización de CU07 ni aprobación institucional. Un documento rechazado ya tiene decisión; no se confunde con observación pendiente ni obliga por sí solo a no ratificar. Véase [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]].
