---
tipo: requisitos-propuestos
estado: por-consolidar-con-equipo
tags: [requisitos, normativa, funcionales]
---
# Requisitos derivados del reglamento

Propuestas funcionales basadas en [[Reglamento.pdf]]. El reglamento exige actuaciones del negocio, pero no ordena construir estas pantallas ni automatizaciones. Los RDN deben fusionarse o vincularse al catálogo RF del equipo al cerrar alcance.

| ID | Capacidad propuesta | Criterio de aceptación de referencia | Sustento |
| --- | --- | --- | --- |
| RDN-01 | Registrar docente e historial de categoría/modalidad/dedicación | Conserva fechas y resolución; distingue categoría actual y destino; identifica periodo 3/5/7 sin usar antigüedad como puntaje | Arts. 1-4, 14, 16 y 19 |
| RDN-02 | Registrar inicio y tipo de procedimiento | Ratificación y promoción tienen tipo, ámbito, solicitante/autoridad y antecedente de autorización según corresponda | Arts. 8, 13 y 17 |
| RDN-03 | Comprobar elegibilidad de promoción | Lista separada de puntaje: ratificación previa, permanencia, grado presencial e investigación; conserva evidencia y casos pendientes | Arts. 2, 5-6 y 19 |
| RDN-04 | Registrar plaza y condiciones de promoción | Identifica vacante, financiamiento, referencia MEF, mérito y ejercicio de ejecución; no declara ascenso solo por 55 puntos | Art. 6 |
| RDN-05 | Registrar comisión por departamento | Registra designación, presidente, director, especialista titular/suplente, observador y Decano representante; permite reemplazos sustentados y comprobación de incompatibilidad | Arts. 9-10 |
| RDN-06 | Mantener legajo y evidencias versionadas | Clasifica once rubros; distingue fecha del mérito/carga y origen; conserva conjunto efectivamente evaluado | Arts. 13.b/e, 14 y 15; tabla |
| RDN-07 | Registrar citación, instalación y recepción | Mantiene eventos separados que alimentan PLA-01 y PLA-02; entrega de docente no se confunde con recepción por comisión | Art. 13.a-c |
| RDN-08 | Revisar omisiones y tramitar subsanación | Observación vinculada a documento/requisito, plazo de 3 días hábiles, respuesta y decisión de comisión; vencimiento no causa rechazo automático | Art. 13.d |
| RDN-09 | Registrar documentación de oficio y su comunicación | Diferencia origen de evidencia y conserva constancia de conocimiento del evaluado antes de evaluar | Art. 13.e |
| RDN-10 | Asistir puntuación documental por tabla | Registra datos, evidencia, regla y puntaje; aplica topes/exclusiones/fechas expresas; marca ambiguos sin inventar fórmula | Arts. 14 y 18; tabla |
| RDN-11 | Registrar clase magistral y entrevista | Valida cuatro máximos 1/3/3/1, subtotal 8, entrevista 2 y acuerdo/fecha de diferimiento cuando existe | Art. 13.e; tabla 5 |
| RDN-12 | Consolidar resultado y acta | Total máximo 100; 54.99 no cumple 55; guarda resultado detallado y acta suscrita o referencia de suscripción | Arts. 13.e y 18 |
| RDN-13 | Preparar informe final | Incluye resultados, ratificar/no ratificar y propuesta de promoción cuando corresponda; mantiene fecha de elevación y actuados | Arts. 11.b y 13.f |
| RDN-14 | Registrar publicación y reclamaciones | Conserva contenido/fecha/medio de publicación y atención de reclamaciones; distingue puntaje publicado de informe publicado | Arts. 11.b-c y 13.e |
| RDN-15 | Registrar acuerdos, remisión y resolución | Atribuye órgano y documento a cada decisión; registra aprobación por mayoría simple del Consejo de Facultad y resolución del Consejo Universitario | Arts. 12 y 13.g |
| RDN-16 | Registrar impugnaciones por instancia | Vincula docente, decisión recurrida, instancia y resolución, sin importar plazo de reclamación de 24 horas | Art. 20 |
| RDN-17 | Seguir plazos y actuaciones | Usa hitos/unidades de [[02-Normativa/Plazos y calendario]]; no activa reglas ambiguas sin calendario y criterio validados | Arts. 11 y 13 |
| RDN-18 | Registrar conclusión y ejecución de promoción | Separa resultado, resolución y ejecución presupuestal siguiente; conserva cambios y no produce baja automática por no ratificación | Arts. 2, 4, 6, 12-13 |

## Decisiones de automatización

- Calcular automáticamente solo condiciones explícitas y parametrizadas con criterio válido.
- Mantener evaluación humana para autenticidad/pertinencia y valoraciones sin fórmula expresa.
- Permitir registro de criterio documentado para casos ambiguos; no usar un ajuste libre para superar topes.
- No equiparar un indicador favorable con resolución institucional.
- Registrar publicación física exigida; una publicación digital adicional necesita decisión de alcance.
- El PDF exige acta suscrita, pero no exige firma digital ni una tecnología de firma.

## Dependencias de cierre

Los DN de [[02-Normativa/Dudas e inconsistencias del reglamento]] deben resolverse antes de automatizar sus casos. Los permisos, historial y precisión de cálculo se detallan en [[03-Requisitos/Requisitos no funcionales]]. La relación con CU existentes se mantiene en [[03-Requisitos/Matriz de trazabilidad]].
