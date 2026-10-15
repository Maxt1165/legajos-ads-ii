---
tipo: validacion
fecha: 2026-10-15
tags: [interfaces, validacion, frontend]
---
# Validación CU06 a CU10

Registro de comprobaciones del prototipo local descrito en [[06-Interfaces/Interfaces CU06 a CU10]]. No certifica cumplimiento institucional ni un backend inexistente.

## Comprobaciones de código

| Comprobación | Resultado |
| --- | --- |
| pnpm install --frozen-lockfile | Dependencias instaladas desde el lockfile existente |
| pnpm run build | TypeScript y producción Vite correctos |
| pnpm run lint | ESLint correcto |
| pnpm test y ejecución directa del archivo con Node | Once pruebas del modelo correctas; la ejecución directa enumera los once casos |
| Mermaid | Cinco fuentes analizadas con Mermaid 12.2.0; sintaxis válida |
| Numeración BCE | CU06 comunicación/secuencia: 22; CU08: 16; CU09: 18; CU10: 14 mensajes consecutivos |

Las pruebas del modelo verifican topes y ejemplos, umbrales 54.99/54.999/54.995 frente a 55 y suma decimal sin redondeo por ítem, recuperación de datos locales inválidos/no disponibles, escape de texto libre en la serialización HTML y correspondencia entre ítems y once puntajes. La prueba HTML opera en memoria y no realiza una descarga.

## Recorridos realizados en navegador

| Recorrido | Resultado observado |
| --- | --- |
| CU06: enviar sin veredicto/justificación | Mensajes asociados y foco en primer campo inválido |
| CU06: buscar un nombre inexistente y limpiar | Estado vacío y recuperación de los tres docentes |
| CU06: registrar observación justificada en Elena | Estado actualizado e historial; cambiar a pendientes selecciona otro documento y reinicia el formulario |
| CU06: filtro aprobado sin coincidencias | Estado vacío; ningún formulario ni documento activo oculto |
| CU06: Luis con evaluación concluida | Solo consulta y explicación de la necesidad de reapertura documentada |
| CU08: formulario vacío y emisión fundamentada | Errores requeridos verificados en revisión inicial; nueva emisión negativa fundamentada de Luis verificada en revisión de coherencia |
| CU08: Luis con 50 puntos | Opciones de ratificación/promoción deshabilitadas |
| CU08: Elena con evaluación en curso | Emisión deshabilitada y explicación visible |
| CU09: título vacío y generación válida | Error asociado; después informe generado con once rubros y recomendación |
| CU09: recarga | Historial recuperado; nuevo borrador de Elena conserva avisos, puntaje provisional y validaciones de su generación |
| CU09: cambiar recomendación después de generar | El informe anterior conserva el fundamento capturado al generarse |
| CU10: abrir detalle | Once rubros; sin buscador de terceros ni edición; antecedentes de Ana, sin observaciones de Elena |
| CU10: expandir capacitación | Ítems de 3 + 3 + 2 puntos, total 8, más evidencia y observación |
| Navegación por teclado | Salto al contenido enfoca main sin cambiar la pantalla; errores enfocan campos |
| Diseño a 320 px | Verificado de nuevo tras las correcciones: las cuatro pantallas con ancho de documento de 320 px; tablas desplazables dentro del contenedor |
| Escritorio | Revisión visual y capturas con viewport 1440 px |

## Limitación de descarga

El navegador rechazó el permiso para descargar desde localhost. Se detuvo esa comprobación y no se intentó obtener el archivo por otra vía. La exportación HTML está implementada, pero la descarga de extremo a extremo queda **no verificada**. La generación, vista previa, persistencia e inmutabilidad del informe sí se verificaron.

## Límites de la revisión

No se realizó auditoría completa de accesibilidad, contraste instrumental, prueba con lector de pantalla ni medición específica de zoom al 200 %. La revisión de móvil no equivale a esas comprobaciones. No se verificó render dentro de una instalación de Obsidian; la sintaxis Mermaid fue analizada y los bloques están enlazados en la bóveda.

Autenticación, permisos de servidor, carga de documentos institucionales, validación externa, calendario y trámites de aprobación/impugnación requieren implementación e integración posteriores.

Capturas: [[06-Interfaces/Interfaces CU06 a CU10#Capturas de referencia]].

## Segunda revisión de coherencia

Se contrastaron además guardas de fase, fecha de cierre, recomendación vigente y coexistencia de antecedentes de versiones previas. El expediente de Ana con revisiones locales posteriores al cierre se marca por revisar; se conserva su recomendación como registro previo y sus informes como instantáneas históricas. Un rechazo documental previo al cierre se distingue de una observación pendiente.

[[06-Interfaces/Revisión de coherencia CU06 a CU10]] recoge las correcciones y la cobertura real de requisitos. La tabla de recorridos combina verificaciones iniciales con las regresiones indicadas; no acredita una ejecución integral del proceso institucional.

## Limpieza de presentación y organización

Se retiraron los rótulos de demostración, datos ficticios y ejemplos de la navegación, documentos, catálogo, vista previa e informe HTML. Permanecen los estados y restricciones del proceso. La migración del guardado anterior sustituye únicamente el texto exacto de los antecedentes precargados; conserva identificadores, fechas, registros del usuario e informes históricos.

Las pantallas se separaron en módulos por CU y los datos en `mockData.ts`. Build, lint y las once pruebas del modelo se ejecutaron sobre esta organización; la prueba de migración comprueba también la conservación de observaciones anteriores. Las capturas enlazadas se actualizan con la presentación sin rótulos de demostración.

La comprobación final a 320 px incluye la barra vertical del navegador: el contenido se ajusta al ancho útil de 305 px en las cuatro pantallas, sin desplazamiento horizontal de la página. Las tablas conservan su desplazamiento interno. Se actualizaron las capturas de escritorio a un viewport de 1440 px y la de móvil a 320 px.
