# Índice de interfaces

Implementación funcional del **16/10/2026**: [[06-Interfaces/Items y edición por convocatoria]]. Incluye identificadores de Item, recuperación de datos anteriores y control de edición por fechas.

Actualización visual del **16/10/2026**: [[06-Interfaces/Ajustes visuales mínimos]]. Mantiene el estilo actual y documenta por separado las conexiones y reglas todavía pendientes.

Estado actual del frontend al **15/10/2026**: aplicación integrada con datos simulados. La navegación utiliza nombres de tareas y un inicio por perfil. El detalle funcional y las pruebas están en [[07-Implementación/Frontend funcional con datos simulados]]. Los códigos CU se conservan aquí para trazabilidad académica.

## Interfaces de producto

| Interfaz | Perfil | Ruta | Trazabilidad |
| --- | --- | --- | --- |
| Inicio y resumen de pendientes | Todos | `/#/inicio` | Navegación por tareas |
| Mi legajo: méritos y evidencias | Docente | `/#/mi-legajo` | CU01 / RF01–RF04 |
| Presentación a convocatoria | Docente | `/#/mi-legajo/presentacion` | CU02 / RF05–RF06 |
| Seguimiento y observaciones | Docente | `/#/mi-legajo/seguimiento` | CU03 / RF07 |
| Subsanaciones | Docente | `/#/subsanaciones` | CU04 / RF08 |
| Legajos asignados | Comisión | `/#/legajos` | CU05 / RF09 |
| Documentación del expediente | Comisión | `/#/legajos/documentos?docente=D-003` | CU06 / RF10 |
| Calificación y cierre con acta | Comisión | `/#/legajos/calificacion?docente=D-003` | CU07 / RF11–RF13 |
| Recomendación del comité | Comisión | `/#/legajos/recomendacion?docente=D-003` | CU08 / RF14 |
| Informes y publicación de resultados | Comisión | `/#/informes?docente=D-003` | CU09 / RF14; publicación separada RDN-14 |
| Resultados personales | Docente | `/#/resultados` | CU10/CU11 / consulta personal |
| Usuarios y roles | Administrador | `/#/usuarios` | CU12 / RF16 |
| Tabla de calificaciones y versiones | Administrador | `/#/tabla-calificaciones` | CU13 / RF17 |
| Convocatorias y estados | Administrador | `/#/procesos` | CU14 / RF18 |
| Actividad | Administrador y comisión en su ámbito | `/#/actividad` | RF19 |
| Identidad visual | Todos | `/#/sistema-visual` | Catálogo compartido |
| Iniciar sesión y cerrar sesión | Los tres roles | Formulario sin sesión; `/#/login` al cerrar | CU00 / RNF08; sesión simulada, sin backend |

## Criterios conservados

- [[06-Interfaces/Identidad visual]]: tokens, componentes y accesibilidad base.
- Datos ficticios identificados, con archivos de muestra y persistencia local.
- Estados vacío, error y éxito, confirmaciones y acciones para continuar el proceso.
- Carga al restaurar sesión y al leer archivos; sin esperas artificiales para acciones locales.
- Consulta personal y publicación son acciones distintas; la comisión recomienda y los consejos resuelven según el modelo normativo.
- Rutas antiguas conservadas como alias; identificadores CU fuera del menú de la aplicación.

## Antecedentes de diseño

Los acuerdos del **16/10/2026** se consolidan en [[06-Interfaces/Ajustes pendientes de interfaz]]. Su implementación local y verificación se describen en [[06-Interfaces/Integración funcional de presentación y evaluación]]. El TXT de entrega, actualizado desde estas notas, está en `docs/Ajustes_interfaz_pendientes.txt`.

- [[06-Interfaces/Interfaces CU01 a CU05 y CU07]].
- [[06-Interfaces/Interfaces CU06 a CU10]].
- [[06-Interfaces/Validación CU06 a CU10]].
- [[06-Interfaces/Revisión de coherencia CU06 a CU10]].
- [[06-Interfaces/Integración CU11 a CU14 y revisión funcional]].

Las notas anteriores describen entregas previas. Para el comportamiento integrado actual, consultar [[07-Implementación/Frontend funcional con datos simulados]].
