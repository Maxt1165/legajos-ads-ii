# Índice de diagramas UML

## Diagramas a desarrollar
| Diagrama | Archivo editable | Estado |
| --- | --- | --- |
| Dominio del problema | `Archivos/dominio.drawio` | Pendiente |
| Objetos de negocio | `Archivos/objetos-negocio.drawio` | Pendiente |
| Casos de uso | `Archivos/casos-uso.drawio` | Pendiente |
| Clases | `Archivos/clases.drawio` | Pendiente |
| Comunicación / colaboración | `Archivos/comunicacion-[caso].drawio` | Pendiente |
| Secuencia | `Archivos/secuencia-[caso].drawio` | Pendiente |

## Convención del curso
En diagramas de comunicación usar **símbolos gráficos clásicos** para `Boundary`, `Control` y `Entity`, conforme al estilo de Rational Rose que exige el profesor. Las simples etiquetas de estereotipo podrían no bastar.

## Correspondencia
Una nota por caso de uso en `Casos de uso/`; ahí vincular comunicación, secuencia, requisitos y capturas de interfaz.

## Herramientas
- draw.io para diagramas con símbolos exigidos.
- Conservar `.drawio` como fuente editable; exportar `.svg`/`.png` solo para insertar en informes.

## Casos documentados el 15/10/2026

| CU | Comunicación | Secuencia | Especificación |
| --- | --- | --- | --- |
| CU06 | [[05-Diseño UML/Archivos/CU06-comunicacion.mmd]] | [[05-Diseño UML/Archivos/CU06-secuencia.mmd]] | [[05-Diseño UML/Casos de uso/CU06 - Validar documentación]] |
| CU08 | No aportada | [[05-Diseño UML/Archivos/CU08-secuencia.mmd]] | [[05-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]] |
| CU09 | No aportada | [[05-Diseño UML/Archivos/CU09-secuencia.mmd]] | [[05-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]] |
| CU10 | No aportada | [[05-Diseño UML/Archivos/CU10-secuencia.mmd]] | [[05-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]] |

Los bloques Mermaid de las notas pueden visualizarse directamente en Obsidian. CU08 fue convertido desde el fragmento de sintaxis PlantUML. Los esquemas BCE de texto no sustituyen la iconografía Rational Rose requerida para las entregas que la exijan.
