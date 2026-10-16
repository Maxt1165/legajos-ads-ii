---
tags: [proyecto, inicio]
---
# Sistema de Legajos — UNP

> [!info] Proyecto académico
> Análisis y Diseño de Sistemas. Caso: ratificación y promoción docente de la Universidad Nacional de Piura.

Base interna de consulta para entender el proceso, sus reglas y su relación con el análisis del sistema. Base normativa revisada el **14/10/2026** a partir de las diez páginas de [[Reglamento.pdf]]. Implementación y entrega actualizadas el **15/10/2026**; véase [[09-Entregables/Sincronización del informe y CU00]].

## Ruta de lectura

1. [[01-Contexto/Descripción del proyecto|Entender el proyecto]] y [[01-Contexto/Alcance y supuestos|su alcance]].
2. [[04-Análisis/Procesos del negocio|Recorrer el proceso]] y [[04-Análisis/Actores y responsabilidades|sus responsables]].
3. [[02-Normativa/Elegibilidad y modalidades del proceso|Distinguir ratificación y promoción]].
4. [[02-Normativa/Tabla de calificaciones|Consultar rubros y puntajes]] y [[02-Normativa/Plazos y calendario|los plazos]].
5. [[Índice de requisitos|Conectar con requisitos]], [[Matriz de trazabilidad|trazabilidad]] y [[05-Diseño UML/Índice de diagramas|UML]].

## Contexto y normativa

- [[01-Contexto/Problemática|Problemática sustentada y datos por validar]].
- [[02-Normativa/Reglamento de ratificación y promoción|Mapa de artículos y resoluciones]].
- [[02-Normativa/Ficha de la fuente y cobertura|Fuente, método y cobertura]].
- [[02-Normativa/Reglas de negocio|Catálogo de reglas RN-01 a RN-42]].
- [[02-Normativa/Dudas e inconsistencias del reglamento|Dudas normativas DN-01 a DN-28]].

## Proceso y análisis

- [[04-Análisis/Modelo de negocio|Modelo de negocio]].
- [[04-Análisis/Documentos y evidencias|Documentos y acreditaciones]].
- [[04-Análisis/Estados del expediente|Estados propuestos del expediente]].
- [[04-Análisis/Entidades del dominio|Entidades y relaciones candidatas]].
- [[04-Análisis/Glosario del dominio|Glosario]].

## Requisitos y diseño

- [[07-Implementación/Ajustes de interfaz y nomenclatura UNP|Presentación de campos requeridos y nombres institucionales verificados]].

- [[07-Implementación/Frontend funcional con datos simulados|Frontend integrado: navegación, funciones mock y validación]].
- [[07-Implementación/Preparación de autenticación|Inicio de sesión simulado e integración futura de API]].

- [[06-Interfaces/Identidad visual|Identidad visual y componentes reutilizables del frontend]].

- [[Requisitos derivados del reglamento|18 requisitos propuestos RDN]].
- [[Requisitos no funcionales|Calidad y decisiones pendientes]].
- [[Escenarios de validación normativa|Escenarios de validación; no ejecutados]].
- [[05-Diseño UML/Casos de uso/Casos de uso by MaxAl|Casos de uso del equipo]].
- [[06-Interfaces/Índice de interfaces|Interfaces]].
- [[06-Interfaces/Interfaces CU06 a CU10|Pantallas y flujos CU06, CU08, CU09 y CU10]].
- [[06-Interfaces/Revisión de coherencia CU06 a CU10|Revisión de coherencia y cobertura real]].
- [[07-Implementación/Decisiones técnicas|Implementación]].

## Gestión

- [[08-Gestión/Tablero de tareas|Tareas]].
- [[08-Gestión/Registro de decisiones|Decisiones]].
- [[09-Entregables/Control de entregas|Entregables]].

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
- Conservar los editables Draw.io en `docs/Diagramas/`; `05-Diseño UML/Archivos/` contiene esquemas Mermaid de referencia.
- Registrar acuerdos del equipo sin presentarlos como decisiones de autoridad normativa.
