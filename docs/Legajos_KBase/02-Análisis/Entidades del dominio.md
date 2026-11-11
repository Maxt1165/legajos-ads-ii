---
tipo: modelo-conceptual
estado: propuesta-por-validar
tags: [dominio, entidades, analisis]
---
# Entidades del dominio

Modelo candidato derivado de [[Reglamento.pdf]], especialmente arts. 6, 9-20 y tabla pp. 8-10. No representa tablas implementadas ni cardinalidades normativas definitivas.

## Conceptos y datos relevantes

| Entidad candidata | Datos principales propuestos | Sustento |
| --- | --- | --- |
| Docente | Identidad, Facultad, Departamento, lengua materna | Arts. 1, 9; tabla 8 |
| Historial de categoría | Categoría, modalidad, dedicación, inicio/fin y resolución | Arts. 2-4, 16 y 19 |
| Facultad / Departamento Académico | Identificación y pertenencia organizativa | Arts. 1 y 9 |
| Proceso de evaluación | Tipo, ámbito, fechas, autorización y versión normativa | Arts. 8 y 13 |
| Expediente de evaluación | Docente, proceso, categoría origen/destino, etapa y referencias | Arts. 11-13 |
| Solicitud | Interesado, tipo, fecha, destinatario y categoría solicitada | Arts. 13 y 17 |
| Legajo personal | Docente, documentos e historial de actualización | Arts. 13.b y 15 |
| Evidencia / versión | Tipo, emisor, fechas, archivo, origen y datos de mérito | Art. 13.e; tabla |
| Comisión evaluadora | Departamento, designación, instalación y vigencia | Arts. 9-10 y 13.a |
| Integrante de comisión | Persona, rol, titular/suplente, reemplazo, voz/voto/observación | Art. 9 |
| Observación / subsanación | Omisión, comunicación, plazo, respuesta y decisión | Art. 13.d |
| Evaluación / detalle | Rubro, subrubro, evidencia, cantidad, puntaje y justificación | Arts. 14 y 18; tabla |
| Clase magistral / entrevista | Fecha, componentes, valoraciones y acuerdo de diferimiento | Art. 13.e; tabla 5 |
| Acta de evaluación | Sesión, actuados, integrantes y suscripción | Art. 13.e |
| Informe final | Resultados, recomendaciones y propuesta de promoción | Art. 13.f |
| Publicación | Contenido, ámbito, fecha y evidencia de publicación | Arts. 11 y 13.e |
| Reclamación / impugnación | Promovente, decisión recurrida, instancia, fechas y respuesta | Arts. 11.c y 20 |
| Acuerdo / resolución | Órgano, fecha, decisión y documento | Arts. 12 y 13.g |
| Plaza / condición presupuestal | Categoría, vacante, financiamiento, referencia MEF y ejercicio | Art. 6 |
| Regla / versión de tabla | Identificación de fuente, rubros, topes y condiciones | Art. 14; tabla |

## Relaciones candidatas

- Docente → historial de categoría: conservar cambios para comprobar permanencia y ventanas temporales.
- Docente → legajo; expediente → copia o conjunto versionado de evidencias evaluadas. No sobrescribir la evidencia de un proceso concluido al actualizar el legajo.
- Facultad → departamentos; departamento → comisiones designadas en el tiempo. Art. 9 exige comisión por departamento, no una única comisión perpetua.
- Comisión → integrantes con roles y suplencias; expediente → comisión efectivamente evaluadora.
- Proceso → expedientes; expediente → observaciones, evaluaciones, actas, informes y decisiones.
- Detalle de evaluación ↔ evidencias: un mérito puede necesitar varios documentos y un documento varias comprobaciones; evitar duplicar puntaje por archivo repetido.
- Promoción → ratificación previa y plaza; separar recomendación, resolución y ejecución.
- Recurso → decisión recurrida y órgano que resuelve; conservar instancias sucesivas.

Las multiplicidades exactas, posibilidad de varias solicitudes por proceso y asignación de plazas quedan por validar. “Convocatoria” y “postulación” pueden ser nombres de interfaz; el reglamento menciona concurso interno, solicitud, legajo y expediente, sin obligar a ese modelo de datos.

## Restricciones a reflejar

Categoría inmediata superior; tope por rubro/subrubro; mínimo sin redondeo; incompatibilidades de comisión; fechas de adquisición de categoría y del mérito; acta suscrita; relación resolución/ejercicio presupuestal.

Véanse [[01-Contexto/Normativa del proceso#Reglas de negocio]], [[02-Análisis/Documentos y evidencias]] y [[02-Análisis/Estados del expediente]].
