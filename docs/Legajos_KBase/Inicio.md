---
tags: [proyecto, inicio]
---
# Sistema de Legajos — UNP

> [!info] Proyecto académico
> Análisis y Diseño de Sistemas. Caso: ratificación y promoción docente de la Universidad Nacional de Piura.

Base interna de consulta para entender el proceso, sus reglas y su relación con el análisis del sistema. Base normativa revisada el **14/10/2026** a partir de las diez páginas de [[Reglamento.pdf]]. Los objetivos, módulos, RF01–RF19, RNF01–RNF21 y la arquitectura prevista se contrastaron con el **texto** de `docs/InformeADS_II_Entrega_02.typ`; las imágenes de diagramas no se usaron para esta actualización. El estado del prototipo se documenta por separado en [[04-Implementación/Frontend funcional con datos simulados]].

## Ruta de lectura

1. [[01-Contexto/Descripción del proyecto|Entender el proyecto]] y [[01-Contexto/Descripción del proyecto#Alcance y supuestos|su alcance]].
2. [[02-Análisis/Procesos del negocio|Recorrer el proceso]] y [[02-Análisis/Actores y responsabilidades|sus responsables]].
3. [[01-Contexto/Normativa del proceso#Elegibilidad y modalidades del proceso|Distinguir ratificación y promoción]].
4. [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones|Consultar rubros y puntajes]] y [[01-Contexto/Normativa del proceso#Plazos y calendario|los plazos]].
5. [[02-Análisis/Requisitos/Catálogo de requisitos#Índice de requisitos|Conectar con requisitos]], [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad|trazabilidad]] y [[03-Diseño UML/Índice de diagramas|UML]].

## Contexto y normativa

- [[01-Contexto/Descripción del proyecto#Objetivos del informe|Objetivos de la segunda entrega]].
- [[01-Contexto/Descripción del proyecto#Módulos previstos en la segunda entrega|Cinco módulos del alcance propuesto]].
- [[01-Contexto/Descripción del proyecto#Problemática|Problemática sustentada y datos por validar]].
- [[01-Contexto/Normativa del proceso#Reglamento de ratificación y promoción docente|Mapa de artículos y resoluciones]].
- [[01-Contexto/Normativa del proceso#Ficha de la fuente y cobertura|Fuente, método y cobertura]].
- [[01-Contexto/Normativa del proceso#Reglas de negocio|Catálogo de reglas RN-01 a RN-42]].
- [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento|Dudas normativas DN-01 a DN-28]].

## Proceso y análisis

- [[02-Análisis/Modelo de negocio|Modelo de negocio]].
- [[02-Análisis/Documentos y evidencias|Documentos y acreditaciones]].
- [[02-Análisis/Estados del expediente|Estados propuestos del expediente]].
- [[02-Análisis/Entidades del dominio|Entidades y relaciones candidatas]].
- [[02-Análisis/Glosario del dominio|Glosario]].

## Requisitos y diseño

- [[04-Implementación/Ajustes de interfaz y nomenclatura UNP|Presentación de campos requeridos y nombres institucionales verificados]].

- [[04-Implementación/Frontend funcional con datos simulados|Frontend integrado: navegación, funciones mock y validación]].
- [[04-Implementación/Preparación de autenticación|Inicio de sesión simulado e integración futura de API]].

- [[04-Implementación/Interfaces/Identidad visual#Identidad visual|Identidad visual y componentes reutilizables del frontend]].

- [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos derivados del reglamento|18 requisitos propuestos RDN]].
- [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos no funcionales|RNF01–RNF21 de calidad y decisiones pendientes]].
- [[04-Implementación/Decisiones técnicas#Capas propuestas y estado|Arquitectura prevista y estado de implementación]].
- [[02-Análisis/Requisitos/Trazabilidad y validación#Escenarios de validación normativa|Escenarios de validación; no ejecutados]].
- [[03-Diseño UML/Casos de uso/Casos de uso by MaxAl|Casos de uso del equipo]].
- [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)|Interfaces]].
- [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10|Pantallas y flujos CU06, CU08, CU09 y CU10]].
- [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10|Revisión de coherencia y cobertura real]].
- [[04-Implementación/Decisiones técnicas|Implementación]].

## Gestión

- [[01-Contexto/Tablero de tareas|Tareas]].
- [[01-Contexto/Registro de decisiones|Decisiones]].
- [[05-Entregables/Control de entregas|Entregables]].

## Datos esenciales de referencia

| Aspecto | Dato del PDF |
| --- | --- |
| Ratificación | Misma categoría/modalidad; auxiliar 3 años, asociado 5, principal 7 |
| Promoción | Categoría inmediata superior; ratificación previa y requisitos académicos, plaza, financiamiento y mérito |
| Calificación | Once rubros; máximo 100; mínimo 55 sin redondeo |
| Distribución de máximos por rubro | 25 / 10 / 10 / 6 / 10 / 7 / 3 / 6 / 9 / 8 / 6 |
| Subsanación | 3 días hábiles cuando comisión encuentra omisiones |
| Decisiones | Comisión recomienda; Consejo de Facultad aprueba dictámenes; Consejo Universitario ratifica y resuelve según sus atribuciones |

Referencias: arts. 2-6, 12-13, 16, 18-19 y tabla pp. 8-10.

> [!warning] Estado de validación
> La documentación refleja el PDF local; su vigencia y procedencia oficial no se han verificado externamente. Existen dudas de plazos y puntuación que requieren criterio competente. Los requisitos RDN, estados, entidades y controles informáticos son propuestas para consolidar con el equipo.

## Convenciones

- Enlazar notas en lugar de duplicar reglas.
- Identificar fuente por artículo y página; abrir el PDF mediante enlaces con `#page=`.
- Separar regla expresa, derivación de software y duda por validar.
- Mantener los identificadores RF/CU existentes; los RDN no los reemplazan.
- Conservar los editables Draw.io en `docs/Diagramas/`; `03-Diseño UML/Archivos/` contiene esquemas Mermaid de referencia.
- Registrar acuerdos del equipo sin presentarlos como decisiones de autoridad normativa.
