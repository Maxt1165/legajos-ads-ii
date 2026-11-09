# Capturas de interfaces y correspondencia con el modelo

Capturadas el **16/10/2026** sobre la interfaz de **`8ff5d56`** («modificaciones en el informe y en la interfazz»). Se incluyen **36 imágenes**: 30 capturas completas y 6 detalles de formularios, cubriendo **CU00–CU14**, las variantes de CU01/CU07 y las pantallas de apoyo.

Las imágenes están en [assets/interfaces/](assets/interfaces/). Este archivo relaciona las capturas con el modelo y su ubicación en el informe. El 16/10/2026 se incorporaron al `.typ` las 31 imágenes de CU00–CU14 y se regeneró el PDF; las cinco pantallas de apoyo permanecen disponibles en el catálogo.

## Incorporación en el informe

Las capturas están dentro de cada caso de uso, **después de todos sus diagramas de colaboración y secuencia**. CU01 conserva registro y edición; CU07 conserva ajuste, entrevista y clase magistral. Se incluyen tanto las vistas completas como los detalles de formulario disponibles. Las pantallas de inicio, actividad e identidad visual no se atribuyen a un CU.

El [informe editable](InformeADS_II_Entrega_02.typ) utiliza `captura-interfaz()` para conservar la proporción de las imágenes y repartir las vistas largas en fragmentos consecutivos. La lectura es de izquierda a derecha y, cuando hay tres partes, continúa en la página siguiente. Los tramos cubren toda la captura original sin omitir contenido. Las páginas de capturas usan A4 o A3 vertical según su tamaño; se conserva el formato de los diagramas existentes.

El [PDF actualizado](InformeADS_II_Entrega_02.pdf) tiene **96 páginas** y **37 figuras de interfaces**, procedentes de las **31 capturas** de casos de uso. Se revisaron la compilación, la continuidad de las partes, la numeración, la conservación de los diagramas, el orden por CU y el renderizado de las páginas.

| Caso de uso | Páginas del PDF con interfaces |
| --- | --- |
| CU00 | 25 |
| CU01 | 30–31 |
| CU02 | 34 |
| CU03 | 37 |
| CU04 | 40 |
| CU05 | 43–44 |
| CU06 | 47–49 |
| CU07 | 56–64 |
| CU08 | 67–69 |
| CU09 | 72–76 |
| CU10 | 79 |
| CU11 | 82 |
| CU12 | 85–86 |
| CU13 | 89–91 |
| CU14 | 94–95 |

## Modelo de referencia

La correspondencia sigue el [índice de diagramas UML](Legajos_KBase/05-Dise%C3%B1o%20UML/%C3%8Dndice%20de%20diagramas.md), el [diagrama general de casos de uso](Diagramas/DiagramaCasosUso.drawio) y los editables consolidados [de colaboración](Diagramas/Diagramas_Colaboracion.drawio) y [de secuencia](Diagramas/Diagramas_Secuencia.drawio). Las columnas finales de la tabla indican la página exacta dentro de cada editable, no un archivo adicional.

Los códigos CU sirven para localizar figuras y relacionarlas con el modelo. En la aplicación se accede mediante nombres de tareas, como «Mi legajo», «Revisión documental» o «Convocatorias».

## Capturas principales y pies de figura sugeridos

Cada título de interfaz puede utilizarse como pie de figura añadiendo «Interfaz de…» y el código del CU. Los nombres de archivo son descriptivos y no llevan tildes ni espacios para facilitar su uso desde Typst.

| CU | Interfaz / pie sugerido | Actor | Captura | Página de colaboración | Página de secuencia |
| --- | --- | --- | --- | --- | --- |
| CU00 | Iniciar sesión | Todos los roles | [CU00-iniciar-sesion.jpg](assets/interfaces/CU00-iniciar-sesion.jpg) | CU00 - Iniciar sesión | CU00 - Iniciar sesión |
| CU01 | Gestionar información del legajo: registro | Docente | [CU01-registrar-meritos-y-documentos.jpg](assets/interfaces/CU01-registrar-meritos-y-documentos.jpg) | CU01_a | CU01 - Registro inicial |
| CU01 | Gestionar información del legajo: edición | Docente | [CU01-registrar-editar-meritos-y-documentos.jpg](assets/interfaces/CU01-registrar-editar-meritos-y-documentos.jpg) | CU01_b | CU01 - Actualización del legajo |
| CU02 | Presentar legajo para evaluación | Docente | [CU02-presentar-legajo.jpg](assets/interfaces/CU02-presentar-legajo.jpg) | CU02 | CU02 - Presentar legajo para evaluación |
| CU03 | Consultar estado y observaciones del legajo | Docente | [CU03-seguimiento-estado-y-observaciones.jpg](assets/interfaces/CU03-seguimiento-estado-y-observaciones.jpg) | CU03 | CU03 - Consultar estado y observaciones |
| CU04 | Subsanar observaciones documentales | Docente | [CU04-subsanar-observaciones.jpg](assets/interfaces/CU04-subsanar-observaciones.jpg) | CU04 | CU04 - Subsanar observaciones documentales |
| CU05 | Consultar legajos docentes | Comisión evaluadora | [CU05-consultar-legajos-docentes.jpg](assets/interfaces/CU05-consultar-legajos-docentes.jpg) | CU05 | CU05 - Consultar legajos según permisos |
| CU06 | Validar documentación del legajo | Comisión evaluadora | [CU06-validar-documentacion-del-legajo.jpg](assets/interfaces/CU06-validar-documentacion-del-legajo.jpg) | CU06-C | CU06-S |
| CU07 | Calcular y ajustar puntajes | Comisión evaluadora | [CU07-a-calcular-y-ajustar-puntajes.jpg](assets/interfaces/CU07-a-calcular-y-ajustar-puntajes.jpg) | CU07 | CU07 - Calcular y ajustar puntajes |
| CU07 | Registrar entrevista personal | Comisión evaluadora | [CU07-b-registrar-entrevista-personal.jpg](assets/interfaces/CU07-b-registrar-entrevista-personal.jpg) | CU07 | CU07 - Registrar entrevista personal |
| CU07 | Registrar clase magistral | Comisión evaluadora | [CU07-c-registrar-clase-magistral.jpg](assets/interfaces/CU07-c-registrar-clase-magistral.jpg) | CU07 | CU07 - Registrar clase magistral |
| CU08 | Registrar recomendaciones | Comisión evaluadora | [CU08-registrar-recomendaciones.jpg](assets/interfaces/CU08-registrar-recomendaciones.jpg) | CU08-C | CU08-S |
| CU09 | Generar informe de evaluación | Comisión evaluadora | [CU09-generar-informe-de-evaluacion.jpg](assets/interfaces/CU09-generar-informe-de-evaluacion.jpg) | CU09-C | CU09-S |
| CU10 | Consultar detalle de evaluación | Docente | [CU10-consultar-detalle-de-evaluacion.jpg](assets/interfaces/CU10-consultar-detalle-de-evaluacion.jpg) | CU10-C | CU10-S |
| CU11 | Consultar resultados de evaluación | Docente | [CU11-consultar-resultados-de-evaluacion.jpg](assets/interfaces/CU11-consultar-resultados-de-evaluacion.jpg) | CU11 - Consultar resultados | CU11 - Consultar resultados |
| CU12 | Administrar usuarios y roles | Administrador | [CU12-administrar-usuarios-y-roles.jpg](assets/interfaces/CU12-administrar-usuarios-y-roles.jpg) | CU12 - Administrar usuarios y roles | CU12 - Administrar usuarios y roles |
| CU13 | Configurar Tabla de Calificaciones | Administrador | [CU13-configurar-tabla-de-calificaciones.jpg](assets/interfaces/CU13-configurar-tabla-de-calificaciones.jpg) | CU13 - Configurar tabla de calificaciones | CU13 - Configurar tabla de calificaciones |
| CU14 | Administrar procesos de evaluación | Administrador | [CU14-administrar-procesos-de-evaluacion.jpg](assets/interfaces/CU14-administrar-procesos-de-evaluacion.jpg) | CU14 - Gestionar convocatorias | CU14 - Gestionar convocatorias |

## Consultas, edición y pantallas de apoyo

Estas figuras complementan las capturas principales cuando se quiera mostrar el antes/después de abrir un formulario o la navegación normal del sistema.

| CU | Captura | Qué muestra |
| --- | --- | --- |
| CU05 | [CU05-detalle-documentos-y-observaciones.jpg](assets/interfaces/CU05-detalle-documentos-y-observaciones.jpg) | Consulta del legajo de Elena filtrada por investigación, con documento y observación desplegados. |
| CU08 | [CU08-consultar-recomendacion-registrada.jpg](assets/interfaces/CU08-consultar-recomendacion-registrada.jpg) | Consulta de la recomendación existente de Ana, junto con el estado final de su evaluación. |
| CU09 | [CU09-consultar-informe-generado.jpg](assets/interfaces/CU09-consultar-informe-generado.jpg) | Informe existente: resultados, recomendación y revisión documental, con acción de descarga. |
| CU12 | [CU12-editar-usuario-y-roles.jpg](assets/interfaces/CU12-editar-usuario-y-roles.jpg) | Formulario de modificación de la cuenta de Ana y sus roles. |
| CU13 | [CU13-crear-version-de-tabla.jpg](assets/interfaces/CU13-crear-version-de-tabla.jpg) | Nueva versión en borrador, con vigencia, máximo por rubro y formulario de criterios habilitados. |
| CU13 | [CU13-editar-criterio-de-calificacion.jpg](assets/interfaces/CU13-editar-criterio-de-calificacion.jpg) | Edición del criterio Título profesional dentro de la versión en borrador. |
| CU14 | [CU14-consultar-y-cambiar-estado-de-convocatoria.jpg](assets/interfaces/CU14-consultar-y-cambiar-estado-de-convocatoria.jpg) | Consulta de la convocatoria 2026-II y selección del estado; conserva los datos de autorización. |
| Apoyo | [inicio-portal-docente.jpg](assets/interfaces/inicio-portal-docente.jpg) | Inicio de Diego: preparación del legajo y acceso a la siguiente tarea. |
| Apoyo | [inicio-comision-evaluadora.jpg](assets/interfaces/inicio-comision-evaluadora.jpg) | Inicio de la comisión: expedientes recibidos y evaluación pendiente. |
| Apoyo | [inicio-administracion.jpg](assets/interfaces/inicio-administracion.jpg) | Inicio administrativo: acceso a usuarios, convocatorias y tabla. |
| Apoyo | [actividad-del-sistema.jpg](assets/interfaces/actividad-del-sistema.jpg) | Operaciones registradas con responsable, objeto y fecha. |
| Apoyo | [identidad-visual-componentes.jpg](assets/interfaces/identidad-visual-componentes.jpg) | Catálogo compartido de identidad visual: campos, acciones, colores y estados. |

## Detalles recomendados para imprimir

Las vistas completas conservan todo el contexto, pero algunas son largas. Para mostrar los campos con mayor tamaño en el informe, utilizar estos recortes del panel correspondiente. Proceden de la misma captura completa; se conserva el contenido original, sin añadir ni eliminar controles.

| CU | Detalle del formulario | Captura completa de origen |
| --- | --- | --- |
| CU06 | [CU06-formulario-veredicto.jpg](assets/interfaces/CU06-formulario-veredicto.jpg) | [CU06-validar-documentacion-del-legajo.jpg](assets/interfaces/CU06-validar-documentacion-del-legajo.jpg) |
| CU07 | [CU07-a-formulario-ajuste-de-puntaje.jpg](assets/interfaces/CU07-a-formulario-ajuste-de-puntaje.jpg) | [CU07-a-calcular-y-ajustar-puntajes.jpg](assets/interfaces/CU07-a-calcular-y-ajustar-puntajes.jpg) |
| CU07 | [CU07-b-formulario-entrevista.jpg](assets/interfaces/CU07-b-formulario-entrevista.jpg) | [CU07-b-registrar-entrevista-personal.jpg](assets/interfaces/CU07-b-registrar-entrevista-personal.jpg) |
| CU07 | [CU07-c-formulario-clase-magistral.jpg](assets/interfaces/CU07-c-formulario-clase-magistral.jpg) | [CU07-c-registrar-clase-magistral.jpg](assets/interfaces/CU07-c-registrar-clase-magistral.jpg) |
| CU08 | [CU08-formulario-recomendacion.jpg](assets/interfaces/CU08-formulario-recomendacion.jpg) | [CU08-registrar-recomendaciones.jpg](assets/interfaces/CU08-registrar-recomendaciones.jpg) |
| CU09 | [CU09-formulario-parametros-del-informe.jpg](assets/interfaces/CU09-formulario-parametros-del-informe.jpg) | [CU09-generar-informe-de-evaluacion.jpg](assets/interfaces/CU09-generar-informe-de-evaluacion.jpg) |

## Estado representado y recorrido para localizar cada interfaz

| CU | Perfil y recorrido | Estado de la captura |
| --- | --- | --- |
| CU00 | Abrir la aplicación sin sesión | Formulario de correo y contraseña sin credenciales visibles. |
| CU01 | Diego → Mi legajo → Méritos y documentos; después Editar mérito | Convocatoria abierta. Registro inicial sin rellenar y edición del grado de Maestro con evidencia existente. No se guarda la edición. |
| CU02 | Diego → Mi legajo → Presentación → Comprobar documentación | Resumen, faltantes y confirmación marcada. Se muestra el botón habilitado; no se presenta el legajo. |
| CU03 | Elena → Mi legajo → Seguimiento | Legajo presentado con observación de investigación pendiente y vencimiento comunicado. |
| CU04 | Elena → Subsanaciones | Respuesta escrita en el formulario, todavía sin adjunto ni envío. El botón de envío permanece deshabilitado. |
| CU05 | Comisión → Legajos asignados → Consultar documentos de Elena | Búsqueda y consulta filtrada por trabajos de investigación; se despliega el documento y su observación. |
| CU06 | Comisión → Expediente de Elena → Documentación | Ponencia pendiente; formulario preparado con veredicto Observado, justificación y vencimiento. La decisión no se registra. |
| CU07 | Comisión → Expediente de Elena → Calificación → Operación | Ajuste preparado sin guardar; entrevista y clase con datos previamente registrados. No se concluye la evaluación ni se modifican puntajes. |
| CU08 | Comisión → Expediente de Ana → Recomendación → Registrar nueva recomendación | Evaluación finalizada y recomendación previa. Formulario preparado sin emitir una nueva recomendación. |
| CU09 | Comisión → Expediente de Ana → Informes → Configurar informe | Informe final existente y parámetros abiertos. No se genera un nuevo informe ni se cambia la publicación. |
| CU10 | Ana → Mis resultados → Consultar evaluación y detalle | Detalle abierto del rubro Grados y títulos. |
| CU11 | Ana → Mis resultados | Evaluación publicada, puntajes por rubro, recomendación y descarga disponible. |
| CU12 | Administración → Usuarios y roles → Editar usuario | Alta vacía y modificación de Ana. No se guardan cambios de cuenta ni permisos. |
| CU13 | Administración → Tabla de calificaciones → Crear nueva versión → Editar | Tabla vigente en consulta; para mostrar los campos habilitados se creó localmente una versión en borrador. No se publica ni se alteran los criterios de la tabla vigente. |
| CU14 | Administración → Convocatorias → Consultar y cambiar estado | Formulario de alta y consulta de 2026-II con estado Abierta. No se registra una convocatoria ni se cambia el estado. |

## Correspondencias que conviene conservar al armar el informe

- **CU01:** separar registro inicial y actualización, como las dos páginas de secuencia del modelo.
- **CU07:** el modelo consolidado actual y los títulos del informe asocian **CU07_a a ajuste**, **CU07_b a entrevista** y **CU07_c a clase magistral**. Se siguen esas denominaciones, que difieren de algunas notas históricas.
- **CU10 / CU11:** ambos parten de «Mis resultados». CU11 muestra la consulta general; CU10 añade el detalle por rubro. No son pantallas de administración ni de publicación.
- **CU14:** el modelo usa «Administrar procesos de evaluación» y la interfaz lo presenta como «Convocatorias»; las capturas corresponden a la misma gestión.
- **Inicio, actividad e identidad visual:** son apoyo de navegación o presentación, sin asignarles un CU nuevo.
- Los SVG históricos pueden diferir de los editables consolidados. Para identificar el flujo se utilizan los nombres exactos de página indicados arriba.

## Formato y comprobación

JPEG, captura del navegador a escala original, con 653 píxeles de ancho en las vistas completas y altura variable según el contenido. Los detalles conservan el ancho del panel. No se alteró el tamaño de la ventana para las capturas. Mantener la proporción de las imágenes y evitar reducir una vista larga hasta que las etiquetas resulten ilegibles; para CU06–CU09 se ofrecen detalles del formulario.

Se comprobó que las 36 imágenes se pueden abrir, que todos los enlaces a capturas existen, que hay cobertura de CU00–CU14 y que la lista de páginas de colaboración/secuencia corresponde a los editables. La revisión de capturas no equivale a una prueba funcional completa.

## Ejemplo de referencia para futuras figuras en Typst

Desde el informe situado en `docs/`, utilizar una captura ya verificada:

```typst
#figure(
  image("assets/interfaces/CU07-c-formulario-clase-magistral.jpg", width: 85%),
  caption: [Interfaz de registro de la clase magistral (CU07).],
)
```

Para una figura de contexto general, reemplazar el archivo por su captura completa. El ejemplo muestra la sintaxis básica; el informe ya utiliza `captura-interfaz()` para ajustar la paginación de las imágenes incorporadas.
