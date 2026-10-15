---
tipo: escenarios-propuestos
estado: no-ejecutados
tags: [validacion, reglas, requisitos]
---
# Escenarios de validación normativa

Guía para revisión del análisis y futuras pruebas. **No son pruebas ejecutadas** ni evidencian software implementado. Fuente: [[Reglamento.pdf]], arts. 6, 9-20 y tabla pp. 8-10.

| ID | Dato / situación | Resultado esperado o pregunta que debe resolverse | Fuente |
| --- | --- | --- | --- |
| EV-01 | Total 54.99 frente a 55.00 | El primero no cumple mínimo; el segundo cumple umbral, sin garantizar por sí solo ratificación/promoción | Art. 18 |
| EV-02 | Título, maestría y doctorado acreditados | 25 por mayor grado excluyente; no 60 | Tabla 1 |
| EV-03 | Tres ponencias internacionales elegibles | 1.5 por evento: 4.5 bruto, limitado a 4 en 2.1 | Tabla 2.1 |
| EV-04 | Capacitación anterior a categoría y otra de exactamente 3 meses | Primera no elegible en 2.2; segunda requiere criterio por intervalos superpuestos | Tabla 2.2; DN-09 |
| EV-05 | Investigación previa a categoría, dos investigaciones elegibles y tesis/tesina adicional | Excluir previa; tramo de dos trabajos 7; combinación con tesis queda pendiente de criterio | Tabla 3; DN-11 |
| EV-06 | Clase con 1/3/3/1 y entrevista 2 | Clase 8 y total rubro 10; rechazar valores superiores a cada máximo | Tabla 5 |
| EV-07 | 6 meses de Rectorado elegibles, sin superposición | 0.5 por proporcionalidad; si se calcula por fechas exactas, acordar denominador | Tabla 6.1; DN-14 |
| EV-08 | Idioma materno; otro avanzado; tercero avanzado | Materno no puntúa; otros dos pueden sumar 6 con certificados admitidos, máximo 3 por idioma | Tabla 8 |
| EV-09 | Encuesta 65, 66, 85, 86, 54 y 65.5 | 2, 4, 6 y 8 respectivamente; 54 y 65.5 requieren criterio, sin inventar asignación | Tabla 10; DN-17 |
| EV-10 | Docente obtiene 70, sin ratificación previa o sin plaza financiada/registrada | Umbral cumplido; condiciones de promoción incompletas; no otorgar ascenso automático | Arts. 2 y 6 |
| EV-11 | Auxiliar solicita asociado; asociado solicita principal | Verificar respectivamente 3 años/maestría presencial/1 investigación en 3 años y 5 años/doctorado presencial/2 investigaciones en 5 años, además del título | Art. 19 |
| EV-12 | Comisión recibe legajo incompleto | Registrar recepción, sesión entre días hábiles 5 y 10 y subsanación 3 días hábiles; validar suspensión/ampliación antes de computarla | Art. 13.a-d; DN-03/04 |
| EV-13 | Decano evaluado o parentesco prohibido entre integrantes | Registrar reemplazo conforme art. 9.a; no conformar comisión con parentesco del art. 10 | Arts. 9-10 |
| EV-14 | Nueva versión del documento después de revisión y evidencia de oficio adicional | Conservar versión evaluada, origen y decisión; registrar conocimiento de oficio antes de evaluar | Art. 13.e; propuesta de integridad |
| EV-15 | Módulo sin constancia o sin disponibilidad en ambas bibliotecas | No tratarlo como módulo plenamente acreditado; registrar condición faltante y decisión competente | Nota p. 10 |
| EV-16 | Comisión propone promoción y el Consejo de Facultad aprueba dictamen | Mantener diferenciadas recomendación, aprobación, resolución y ejecución; informe conserva resultados y acta suscrita | Arts. 6 y 12-13 |
| EV-17 | Publicación, reclamación y posterior impugnación | Conservar fecha/contenido de publicación; distinguir art. 11.c de instancias del art. 20; no extender 24 horas a impugnación | Arts. 11, 13.e y 20 |

## Controles complementarios de tabla

- Máximos: 25 + 10 + 10 + 6 + 10 + 7 + 3 + 6 + 9 + 8 + 6 = 100.
- Eventos: máximo 4; capacitación: 6; cargos: 5; organización: 2.
- Cinco indicadores departamentales con cumplimiento 100 %: 5 × 1.2 = 6.
- Tres módulos plenamente acreditados: 3; agregar un libro no puede superar el máximo 3 del rubro.
- Consejería acreditada al 100 %: 4; asesoría de tesis no puede superar 5; total rubro 9.
- Siete actividades de responsabilidad social no pueden superar 6 puntos.
- Tiempo de servicios y carga lectiva no reciben puntos propios (art. 14).

Para casos sin fórmula cerrada, el resultado esperado es **identificar la falta de criterio y conservar su resolución**, no simular una regla inexistente.
