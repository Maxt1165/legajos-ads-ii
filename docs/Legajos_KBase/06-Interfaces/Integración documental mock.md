# Integración documental mock

> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[07-Implementación/Frontend funcional con datos simulados]] y [[07-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Implementación local de CU01 → CU02 → CU06 → CU03/CU04, sin backend ni cambios a los casos de uso o diagramas. Esta nota actualiza la limitación documental indicada en las revisiones anteriores.

Los documentos precargados se conservan. Los archivos que carga Ana desde CU01 se incorporan al repositorio mock compartido al presentar el legajo en CU02. Los borradores de méritos y correcciones no se publican a revisión. CU05/CU06/CU09 y la consulta personal utilizan el mismo conjunto de documentos presentados.

Cada documento conserva docente, rubro, identificador y archivo vigente. Las validaciones nuevas registran el identificador de la versión revisada. Una corrección enviada desde CU04 conserva el archivo anterior y publica una nueva versión pendiente; nunca hereda una decisión anterior. Aprobar la versión actual permite mostrar la observación como subsanada. Los informes nuevos capturan el conjunto compartido; los informes guardados conservan su instantánea.

## Cómo probar

1. Seleccionar el perfil de Ana, entrar a Registrar mi legajo, completar un mérito y adjuntar un PDF, PNG o JPG de hasta 2 MB. Guardar el legajo.
2. Presentar legajo: comprobar documentación y confirmar. Se necesita al menos un adjunto; los rubros faltantes son advertencias.
3. Cambiar a la comisión, entrar a Validar documentación y seleccionar Ana. Elegir el archivo presentado y abrir su previsualización. Los documentos históricos precargados de su evaluación concluida siguen en consulta; los archivos de este recorrido mock permiten revisión.
4. Elegir Observado, justificar e ingresar un vencimiento comunicado vigente para el ejemplo. No se calcula un calendario institucional. Sin vencimiento se puede preparar la corrección, pero no enviarla.
5. Volver al perfil de Ana, consultar Estado y observaciones, abrir Subsanar observaciones, adjuntar la corrección y guardarla. Enviar subsanación.
6. Volver a la comisión y elegir el documento: aparece la nueva versión pendiente, la respuesta del docente y las versiones anteriores. Registrar Aprobado para esa versión.
7. Volver al estado del docente: el archivo aparece aprobado y la observación, subsanada. Recargar conserva los datos si el navegador permite almacenamiento local.

El estado compartido se compone en `App.tsx`. `records/documentWorkflow.ts` publica documentos y deriva observaciones; `evaluation/model.ts` reúne evidencias y selecciona la validación de la versión vigente. Se conservan las claves locales existentes. Si falla la cuota del navegador, se avisa que el trabajo permanece solo en la sesión.

La carga no cierra evaluaciones ni recalcula calificaciones. Una nueva evidencia no certifica coherencia con una evaluación histórica concluida y no habilita un informe final automáticamente. Las cuentas, asignaciones y documentos de ejemplo siguen siendo mockdata.

## Verificación

Pruebas de presentación, separación de borradores, identidad documental, pertenencia al docente, corrección pendiente, aprobación por versión, conservación del historial y recuperación desde almacenamiento local, junto a las regresiones existentes. Compilación TypeScript/Vite y ESLint. La revisión automatizada no sustituye una prueba visual interactiva en navegador.
