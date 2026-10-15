# Índice de interfaces

## Base visual compartida

Consultar [[06-Interfaces/Identidad visual]] y el catálogo en `/#/sistema-visual`. La implementación de las cuatro pantallas se describe en [[06-Interfaces/Interfaces CU06 a CU10]].

| Pantalla | Caso de uso | Estado | Ruta del frontend |
| --- | --- | --- | --- |
| Revisión y validación documental | [[05-Diseño UML/Casos de uso/CU06 - Validar documentación]] | Prototipo local interactivo | `/#/validar-documentacion` |
| Recomendación del comité | [[05-Diseño UML/Casos de uso/CU08 - Registrar recomendaciones de evaluación]] | Prototipo local interactivo | `/#/recomendaciones` |
| Generación y consulta de informes | [[05-Diseño UML/Casos de uso/CU09 - Generar informes de evaluación]] | Prototipo local con descarga HTML | `/#/informes` |
| Detalle personal de evaluación | [[05-Diseño UML/Casos de uso/CU10 - Consultar resultados de evaluación]] | Prototipo local de consulta | `/#/mi-evaluacion` |
| Acceso/autenticación | Por definir | Pendiente | |
| Carga del legajo | RF01-RF06 | Pendiente | |
| Subsanación | RF08 | Pendiente | |

## Criterios

- Vincular cada interfaz a su caso de uso y mantener correspondencia de acciones/mensajes.
- Registrar estados vacío, error y éxito; carga cuando exista una operación asíncrona real.
- Mantener datos ficticios claramente identificados en prototipos.
- Distinguir consulta de resultados (CU10) y publicación institucional (RDN-14).
- Validación: [[06-Interfaces/Validación CU06 a CU10]].

Revisión cruzada de pantallas, BCE, reglas y proceso: [[06-Interfaces/Revisión de coherencia CU06 a CU10]].
