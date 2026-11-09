---
tipo: implementacion
estado: demo-funcional
fecha: 2026-10-15
tags: [frontend, mock, navegacion, integracion, validacion]
---
# Frontend funcional con datos simulados

> [!info] Actualización de presentación
> La interfaz ya no muestra rótulos de demo, datos simulados ni acciones de generar evidencia de muestra/restablecer. El selector se llama **Perfil de trabajo** y los campos requeridos usan un asterisco rojo. La corrección institucional y la migración de datos se documentan en [[04-Implementación/Ajustes de interfaz y nomenclatura UNP]]. Las menciones a esas herramientas más abajo describen la entrega inicial.

Actualización del **15/10/2026**. El frontend se recorre como una aplicación: inicio por perfil, menú de tareas y expediente con pestañas. Los identificadores CU permanecen en el análisis y esta documentación como trazabilidad, y dejan de ser accesos de la interfaz. Se conserva el apartado discreto **Identidad visual** y los componentes de [[04-Implementación/Interfaces/Identidad visual#Identidad visual]].

Esta nota describe el estado actual y sustituye las limitaciones de integración del prototipo recogidas en [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU01 a CU05 y CU07 (versión anterior)]] y [[04-Implementación/Interfaces/Evolución funcional#Integración CU11 a CU14 y revisión funcional (revisión anterior)]]. Esas notas se conservan como antecedentes.

## Fuentes utilizadas

- [[02-Análisis/Clases]], [[02-Análisis/Entidades del dominio]], [[02-Análisis/Estados del expediente]] y [[02-Análisis/Actores y responsabilidades]].
- [[01-Contexto/Normativa del proceso#Reglas de negocio]], [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]], [[01-Contexto/Normativa del proceso#Plazos y calendario]].
- Diagramas editables `docs/Diagramas/Diagramas_Secuencia.drawio` y `docs/Diagramas/Diagramas_Colaboracion.drawio`: carga/versionado, presentación, consulta, subsanación, validación, calificación, recomendación, informe y consulta personal.
- [[03-Diseño UML/Casos de uso/Casos de uso by MaxAl]] y las interfaces existentes de administración.

Las reglas normativas no fueron alteradas. Los diagramas se consolidaron posteriormente y se agregó CU00; véase [[05-Entregables/Sincronización del informe y CU00]]. Las decisiones de simulación se explicitan abajo.

## Navegación por tareas

| Perfil | Menú | Recorrido |
| --- | --- | --- |
| Docente | Inicio, Mi legajo, Subsanaciones, Mis resultados | Méritos y documentos → Presentación → Seguimiento; respuestas a observaciones y resultados publicados |
| Comisión de Evaluación | Inicio, Legajos asignados, Informes, Actividad | Abrir expediente → Documentación → Calificación → Recomendación → Informes → Publicación |
| Administrador | Inicio, Usuarios y roles, Convocatorias, Tabla de calificaciones, Actividad | Administración de cuentas, ámbitos, convocatorias y versiones |
| Todos | Identidad visual | Catálogo compartido, con acciones de ejemplo que muestran su resultado |

El expediente seleccionado se conserva en la URL con `?docente=D-003`, incluso al recargar o usar Atrás/Adelante. La comisión ve los legajos presentados de su departamento. El docente consulta únicamente su expediente vinculado. Una ruta inexistente y una ruta sin permisos muestran una salida hacia Inicio. Los enlaces anteriores se mantienen como alias; los códigos CU no se muestran en el menú.

## Escenarios precargados

Todos los nombres, archivos, puntajes y referencias se utilizan como datos ficticios de demostración.

| Perfil de demostración | Estado inicial | Qué permite probar |
| --- | --- | --- |
| Ana Torres Vásquez | Evaluación concluida; 77.1/100; recomendación, informe y publicación precargados | Consulta de once rubros, detalle, evidencias e informe descargable |
| Elena García Flores | Legajo presentado, evaluación abierta y observación de investigación | Guardar corrección, enviarla, revisar nueva versión, calificar, cerrar, recomendar, generar informe y publicar |
| Diego Castillo Pérez | Borrador con tres méritos y archivos simulados | Alta, edición, eliminación, reemplazo/versionado de evidencia y presentación a convocatoria |
| Luis Mendoza Ruiz | Evaluación concluida de Ciencias; 50/100 | Consulta personal de otro expediente sin reutilizar el desglose de Ana |
| Comisión de Ingeniería Informática | Ámbito Ingeniería Informática | Revisión de los expedientes de Ana y Elena; Diego aparece tras presentar |
| Administración de Legajos | Cuenta administrativa | Usuarios y roles múltiples, vinculación docente, departamento de comisión, versiones y convocatorias |

Los formularios de carga y subsanación incluyen **Usar evidencia de muestra** y **Usar corrección de muestra**: crean PDFs ficticios válidos. También aceptan archivos PDF/PNG/JPG de hasta 2 MB. No hace falta disponer de documentos reales para recorrer la demo.

## Funciones conectadas

### Legajo y presentación — CU01 a CU05

- Once rubros, instrucciones y subítems; la clase y entrevista se registran en la comisión.
- Guardar/editar méritos, retirar evidencias, eliminar méritos con confirmación y conservar versiones de reemplazos.
- Los campos pendientes se conservan al cambiar de rubro dentro del editor; guardar el mérito confirma su persistencia antes de salir de la pantalla.
- Vista previa y descarga de los archivos; formularios con etiquetas y validaciones.
- Comprobación de rubros sin evidencias y selección de convocatoria abierta de la facultad. Conforme al diagrama, se permite presentar con faltantes si existe al menos un archivo adjunto. Tener únicamente un mérito sin archivo no habilita la presentación.
- Presentación guarda fecha y convocatoria y bloquea la edición ordinaria. La comisión recibe exactamente las evidencias del legajo presentado.
- Seguimiento y observaciones se actualizan automáticamente, sin un botón de importación manual.
- Respuesta en borrador y envío de subsanación son acciones separadas. Guardar el borrador no modifica todavía el documento evaluable.

### Revisión y calificación — CU06/CU07

- Selección y filtrado de documentos, vista previa/descarga, veredicto y justificación, fecha de vencimiento comunicada e historial de decisiones por versión.
- Una subsanación enviada incorpora una nueva versión y requiere una nueva revisión. Las validaciones antiguas permanecen en el historial y no aprueban automáticamente la nueva versión.
- Aprobar o rechazar la versión actual resuelve la observación en el portal docente. Una nueva observación sobre el mismo documento sustituye la pendiente anterior conservando el historial.
- Valoración de méritos aprobados con criterio, cantidad acreditada, bonificación y condiciones verificadas por la comisión. El cálculo consume la tabla vinculada a la convocatoria y aplica exclusiones, acumulación y topes de criterio, grupo y rubro; idiomas se agrupan por idioma.
- **Calcular puntajes** reemplaza la puntuación documental por las valoraciones guardadas y conserva clase/entrevista. Los ajustes manuales posteriores requieren fundamento y dejan historial.
- Clase: cuatro criterios de máximos 1/3/3/1, total 8. Entrevista: máximo 2, posterior o igual a la fecha de clase. Los formularios permiten consultar y actualizar la prueba mientras la evaluación está abierta.
- Sumas y multiplicaciones decimales sin redondeo por ítem para comprobar el mínimo de 55.
- Cierre explícito con referencia de acta y confirmación. Exige legajo presentado, revisión de todas sus evidencias sin observaciones pendientes y registro de ambas pruebas. El cierre bloquea cambios de calificación y revisión y habilita la recomendación.

### Recomendación, informes y resultados — CU08 a CU11

- Recomendación fundamentada y controles de evaluación concluida, mínimo y elegibilidad precargada para propuesta de promoción.
- Informe final exige recomendación actual y antecedentes coherentes. También puede generarse un resumen provisional.
- El informe conserva una copia de puntajes, recomendación y validaciones del momento de emisión. Se puede consultar y descargar como HTML imprimible, identificado como datos simulados.
- Publicación local separada de la consulta del docente. Requiere evaluación concluida, recomendación e informe final actuales. El docente no publica resultados.
- Resultados personales, rubros, detalle de evidencias, clase/entrevista, ajustes y descarga de informe. El docente con evaluación en curso o sin publicación ve el estado correspondiente.

### Administración — CU12 a CU14

- Buscar, registrar y editar usuarios; roles múltiples, activación/desactivación, correo institucional único y vínculo docente único. Las comisiones tienen departamento asignado. El administrador no puede desactivar su propia cuenta ni quitarse su rol administrativo.
- Consultar tabla por rubro, duplicar una versión, editar criterios/grupos/topes y vigencia, guardar borrador y publicar. Las tablas vigentes o vinculadas a convocatorias se conservan sin edición retroactiva. Publicar conserva once rubros, distribución reglamentaria de máximos, total 100 y mínimo 55.
- Buscar, crear y consultar convocatorias con facultad, fechas, tipo, resolución y tabla vigente que cubra el período. Cambiar su estado a Cerrada deja el expediente en consulta y bloquea nuevos cambios. La selección de presentación depende de la facultad y el estado abierto.
- Actividad con responsable, objeto y fecha para las operaciones guardadas. Administración consulta el conjunto; la comisión consulta su propia actividad.

## Arquitectura y persistencia

| Archivo/directorio | Responsabilidad |
| --- | --- |
| `frontend/src/app/navigation.ts` | Rutas de producto, alias y menús por rol |
| `frontend/src/App.tsx` | Composición, navegación y guardas de acciones |
| `frontend/src/app/demo.ts` | Datos iniciales, PDFs de muestra, documentos derivados, sincronización de observaciones, ámbitos y precondiciones de cierre |
| `frontend/src/app/useDemoStore.ts` | Único estado compartido y escritura local de transacciones |
| `frontend/src/auth/` | Contrato y proveedor de sesión; ver [[04-Implementación/Preparación de autenticación]] |
| `frontend/src/features/records/scoring.ts` | Motor de cálculo sobre criterios configurados |
| `frontend/src/features/records/` | Edición, presentación, seguimiento, subsanación y calificación |
| `frontend/src/features/evaluation/` | Validación, recomendaciones e informes |
| `frontend/src/features/admin/` | Usuarios, tablas, procesos, actividad y resultados personales |
| `frontend/src/styles/application.css` | Composición del inicio, pestañas, menú adaptable y herramientas de demo; utiliza tokens existentes |

La clave de datos es `legajos-demo-v2`. La sesión de acceso se conserva en `legajos-login-session-v1`, en sessionStorage o en localStorage si se marca «Recuérdame». La clave anterior `legajos-demo-session-v1` ya no concede acceso automático. Se mantienen intactas las antiguas claves v1: no se mezclan automáticamente con el nuevo conjunto integrado. El estado nuevo se valida al recuperar; si está dañado se informa y se carga una demo nueva. Si falla localStorage o se agota su cuota, los cambios continúan en memoria y se muestra una advertencia.

En Inicio → **Datos de demostración** se puede descargar una copia JSON y restablecer los ejemplos mediante confirmación. Restablecer afecta exclusivamente al conjunto v2 de esta aplicación. La copia es una exportación para inspección; la interfaz no incluye importación.

## Decisiones de simulación y límites

- El calendario inicial cuenta tres días de lunes a viernes, sin feriados. La comisión puede ajustar la fecha comunicada. No se declara implementado el calendario institucional ni se resuelven las dudas de [[01-Contexto/Normativa del proceso#Plazos y calendario]].
- Los requisitos de elegibilidad de promoción de los escenarios están precargados; no se verifican contra fuentes externas. La referencia de acta es texto simulado, sin firma digital ni resolución institucional.
- Las reglas con interpretación pendiente no se deducen del texto libre del mérito: la comisión elige el criterio y confirma su aplicabilidad. Para investigaciones/tesinas, el grupo de demostración toma un tramo excluyente; combinaciones o casos no resueltos se registran mediante ajustes justificados, sin afirmar que esta decisión resuelva la duda normativa. No existe validación documental automática de autenticidad.
- El login real, API, almacenamiento central, seguridad del servidor, firma, notificaciones externas, reclamaciones, consejos y ejecución presupuestal quedan fuera de esta entrega de frontend mock. Las guardas del cliente orientan la demo y no sustituyen autorización del servidor.
- No se añadieron dependencias. Se eliminaron las fuentes de estado aisladas y la pantalla duplicada de resultados; el catálogo visual sigue disponible.

## Verificación

- `pnpm run build`: compilación TypeScript y producción Vite.
- `pnpm run lint`: reglas del repositorio.
- `pnpm test`: 33 pruebas automatizadas (19 existentes + 14 nuevas), incluyendo integración de versiones/subsanación, cierre/recomendación, navegación, ámbitos, sesión, recuperación y cálculo. Se utiliza `--test-isolation=none` para que el entorno ejecute y reporte los 33 casos, en vez de informar únicamente los archivos.
- Navegador: crear, editar, previsualizar y eliminar un mérito; comprobar y presentar el legajo de Diego; guardar/enviar subsanación de Elena; recibir la versión 2, revisar los diez documentos, valorar/calcular/ajustar, cerrar con acta, recomendar, generar/descargar informe y publicar. Se comprobó que los cambios persisten al recargar.
- Administración en navegador: registro de comisión con departamento, creación de versión de tabla, guardado y publicación.
- Teclado: enlace Saltar al contenido y foco en el contenido principal. Reflujo adicional a 640 × 450, equivalente al espacio CSS disponible al ampliar al 200 % una ventana de 1280 × 900; sin desbordamiento de la página. El navegador integrado no aplicó el atajo de zoom nativo.
- Vista a 320 px: menú plegable, formularios en columna y tablas con desplazamiento interno; sin desbordamiento horizontal de la página. Esta revisión no equivale a una certificación de accesibilidad.

Relacionados: [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)]] · [[04-Implementación/Interfaces/Identidad visual#Identidad visual]] · [[04-Implementación/Preparación de autenticación]] · [[04-Implementación/Decisiones técnicas]].

## Captura del inicio

![[04-Implementación/Interfaces/Recursos/frontend-inicio-mock.jpg]]

## Actualización CU00 y verificación posterior

El acceso sin sesión presenta el formulario React de CU00; no se elige una cuenta automáticamente. Se conserva el selector Perfil de trabajo después de ingresar y se incorpora Cerrar sesión. La recuperación de contraseña muestra una indicación de contacto con administración. No hay backend ni envíos de correo. Contrato, cuentas de prueba y persistencia: [[04-Implementación/Preparación de autenticación]].

En esta conversación se ejecutaron build, lint y 42 pruebas correctas, incluidas dos nuevas de acceso y persistencia. No se realizó una nueva inspección visual en navegador del login; los recorridos de navegador anteriores corresponden a la entrega previa. Los editables consolidados preservan los 23 modelos gráficos originales. Informe, títulos y exportaciones pendientes: [[05-Entregables/Sincronización del informe y CU00]].
