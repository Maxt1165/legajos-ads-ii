// ─── Configuración del documento  
#set document(title: "Sistema de Legajos para la Ratificación y Promoción Docente — Entrega 2", author: "Equipo de Desarrollo")

#let in-outline = state("no")

#set page(
  paper: "a4",
  margin: (x: 2.54cm, y: 2.54cm),
  header: context {
    if counter(page).get().first() > 2 [
      #set text(8pt, fill: gray)
      #h(1fr) Sistema de Legajos — Entrega 2 #h(1fr)
    ]
  },
  footer: context {
    if in-outline.get() == "si" [
      #set text(9pt, fill: black)
      #h(1fr) #counter(page).display("1")
    ]
  },
)

#set text(font: "IBM Plex Sans", size: 10.5pt, fill: black, lang: "es")
#show par: set par(
  justify: true,
  leading: 1em,
  first-line-indent: 1.27cm,
  spacing: 1.5em
)

#show heading.where(level: 1): it => {
  set text(font: "IBM Plex Sans", weight: "bold", size: 12pt, fill: rgb("#000000"))
  set align(center)
  block(above: 1.4em, below: 0.2em)[#it]
}

#show heading.where(level: 2): it => {
  set text(font: "IBM Plex Sans", weight: "bold", size: 11pt, fill: rgb("#000000"))
  block(above: 1.6em, below: 0.2em)[#align(center)[#it]]
}
#show heading.where(level: 3): it => {
  set text(font: "IBM Plex Sans", weight: "bold", style: "italic", size: 11pt, fill: rgb("#000000"))
  block(above: 1.4em, below: 0.4em)[#it]
}

// ─── Configuración de bloques de código ────────────────────────────
#show raw.where(block: true): box.with(
  width: 100%,
  fill: rgb("#f5f5f5"),
  stroke: 0.5pt + rgb("#ddd"),
  radius: 4pt,
  inset: 10pt,
)
#show raw: set text(font: "JetBrains Mono", size: 9pt)

// Sangría francesa
#let hang(body, indent: 1.27cm, spacing: 1em) = {
  show par: set par(first-line-indent: -indent, leading: spacing)
  pad(left: indent, body)
}

// ─── Configuración de tablas ───────────────────────────────────────
#set table(stroke: 0.5pt + rgb("#ddd"), align: left)
#show table.cell.where(y: 0): set text(weight: "bold")
#show table.cell: set par(justify: true)

// Imagenes APA:
#show figure.caption: set align(left)
#show figure.caption: it => {
  set text(size: 10pt)
  [*Figura #it.counter.display()*]
  linebreak()
  text(it.body, style: "italic")
}

#show figure.where(kind: image): set block(width: 100%)
#show figure.where(kind: image): set figure.caption(position: top)

// Título de tabla (numeración manual, como en el informe original)
#let tabla-cap(n, t) = block(width: 100%)[
  #set par(first-line-indent: 0pt)
  #v(0.4em)
  #align(center)[*Tabla #n*]
  #align(center)[#text(style: "italic")[#t]]
  #v(0.2em)
]

// Marcador de posición para imágenes aún no disponibles
#let imagen-pendiente(t) = block(
  width: 100%,
  height: 5cm,
  fill: rgb("#f5f5f5"),
  stroke: 0.5pt + rgb("#bbb"),
  radius: 4pt,
  align(center + horizon)[#text(fill: gray, style: "italic")[#t]],
)

 
#let diagrama(img: none, titulo: [], ancho: 24cm, alto: 14cm) = {
  if img == none {
    block(
      width: ancho,
      height: alto,
      fill: rgb("#f5f5f5"),
      stroke: 0.5pt + rgb("#bbb"),
      radius: 4pt,
      align(center + horizon)[#text(fill: gray, style: "italic")[#titulo]],
    )
  } else {
    align(center)[#image(img)]
  }
}

// ─── Portada ───────────────────────────────────────────────────────
#align(center)[
  #set par(first-line-indent: 0pt, justify: false)
  #set text(hyphenate: false)

  // Logos y encabezado
  #grid(
    columns: (1fr, 5fr, 1fr),
    align(top)[
      #image("./assets/logoUNP.png", width: 3cm)
    ],
    align(center)[
      #v(1cm)
      #text(size: 14pt, weight: "bold")[UNIVERSIDAD NACIONAL DE PIURA]
      #v(0.3cm)
      #text(size: 12pt, weight: "bold")[FACULTAD DE INGENIERÍA INDUSTRIAL]
      #v(0.3cm)
      #text(size: 11pt, weight: "bold")[ESCUELA PROFESIONAL DE INGENIERÍA INFORMÁTICA]
    ],
    align(top)[
      #image("./assets/logo-FII.png", width: 3cm)
    ],
  )
  #v(3cm)
        #text(size: 12pt, weight: "bold")[SISTEMA DE LEGAJOS PARA LA RATIFICACIÓN Y PROMOCIÓN DOCENTE EN LA UNIVERSIDAD NACIONAL DE PIURA]
 

  #v(1cm)
    *ENTREGA 2*

  #v(2cm)
  *AUTOR (ES):*
  #v(0.3cm)
  Muñoz Alberca, Lesly Yesenia
  #linebreak()
  Olaya Anastacio, Max Alejandro
  #linebreak()
  Pacherres Guerrero, Raúl Esteban
  #v(2cm)
  *DOCENTE:*
  #v(0.1cm)
  Dr. Ivan Danelgi Iman Agurto

]

#v(3cm)

#align(center)[
  #set par(first-line-indent: 0pt, justify: false)
  PIURA - PERÚ

  ( 2026-I )
]

#pagebreak()

// ─── Índice ────────────────────────────────────────────────────────
#outline(title: [Índice], indent: 1.5em, depth: 3)

#pagebreak()
#in-outline.update("si")


= Presentación del Proyecto
#linebreak()

El proyecto Sistema de Legajos para la Ratificación y Promoción Docente en la Universidad Nacional de Piura (UNP) surge como una propuesta para optimizar el proceso de obtención, actualización, presentación y evaluación de los legajos personales de los docentes de la UNP. A partir del análisis del proceso actual, se identifican posibles dificultades relacionadas con la verificación documental, la recepción de legajos incompletos y el tiempo administrativo destinado a su revisión.

Por consiguiente, se propone desarrollar un sistema que optimice y automatice en la medida de lo posible, la gestión de los legajos docentes, centralizando la documentación académica y laboral para agilizar su consulta y permitir el cálculo de puntajes conforme al reglamento vigente de ratificación y promoción docente. Se propone una plataforma web en lugar de una aplicación de escritorio para facilitar el acceso desde diferentes equipos, evitando instalaciones individuales.

El sistema contempla tres perfiles principales: docente, Comisión de evaluación docente y administrador. Los docentes podrán cargar y actualizar sus documentos mediante etapas correspondientes a los once rubros de la Tabla de Calificaciones y confirmar su postulación. Por su parte, los miembros de la comisión podrán consultar los legajos, calificar y emitir informes. El administrador podrá gestionar y configurar el sistema.

La aplicación estará construida con una arquitectura de tres capas:

- *Front-end:* se implementará en React, encargado de proporcionar las interfaces de usuario adaptadas a los perfiles de docente, comisión de evaluación y administrador, incluyendo la carga guiada de documentos, su visualización y la consulta de resultados.

- *Back-end:* se desarrollará en Rust, utilizando el framework Axum para gestionar las solicitudes del sistema, las reglas de negocio, la validación documental y el cálculo automático de puntajes. Se empleará SQLx para la interacción con la base de datos.

- *Base de datos:* se utilizará PostgreSQL para almacenar y gestionar la información de los docentes, sus legajos, evaluaciones, puntajes e historial de procesos.

De esta manera, el sistema busca reducir las dificultades administrativas identificadas, facilitar la participación de los docentes en los procesos de ratificación y promoción, y proporcionar a la comisión evaluadora herramientas para realizar una evaluación documental organizada, trazable y conforme a los criterios establecidos por la universidad.

#pagebreak()
= Investigación y análisis del dominio
#linebreak()

Según el “Reglamento de ratificación y promoción docente de la Universidad Nacional de Piura” (UNP), la ratificación es el proceso académico-administrativo mediante el cual se reafirma el nombramiento del docente ordinario en su misma categoría y modalidad, por el mismo periodo por el cual fue nombrado, previa evaluación de sus méritos; además de que para ser promovido, necesita ser previamente ratificado. Para el cual, los docentes deben ser evaluados bajo la siguiente tabla de calificaciones:

#tabla-cap(1, [Tabla de calificaciones para la ratificación y promoción docente de la UNP])

#table(
  columns: (1fr, auto),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*CONCEPTO*], [*PUNTAJE*]),

  [*1. GRADOS Y TÍTULOS*], [25 puntos],
  [a) Título Profesional], [15 puntos],
  [b) Maestro o Magíster], [20 puntos],
  [c) Doctor], [25 puntos],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Se califica el grado académico más alto de manera excluyente. En el caso que tuviera más de un título.]],

  [*2. ACTUALIZACIONES Y CAPACITACIONES*], [10 puntos],
  [2.1. Participación en eventos académicos: Seminarios, Simposiums, Congresos y similares], [04 puntos],
  [a) Panelista – Moderador], [0.7 puntos cada uno],
  [b) Ponente], [1.0 puntos cada uno],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Sólo se evaluarán aquellos eventos obtenidos en la categoría. Se adicionará 0.5 puntos a cada ítem si el evento fue realizado en el extranjero o tiene carácter internacional. En este rubro el puntaje máximo es de cuatro (04) puntos.]],
  [2.2. Capacitaciones con nivel universitario], [06 puntos],
  [a) De menos de cuarenta horas], [0.3 puntos cada uno],
  [b) De cuarenta horas hasta tres meses], [0.5 puntos cada uno],
  [c) De tres meses a menos de un año académico], [1.0 puntos cada uno],
  [d) De más de un año académico, como diplomados u otros similares.], [1.5 puntos cada uno],
  [d) Estudios de Maestría o Doctorado, por cada Semestre concluido 0.5 puntos], [Máximo de 3.0],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Sólo se evaluarán las capacitaciones que se hayan realizado después de haber obtenido la categoría docente cuya ratificación es materia de evaluación. Se adicionará a cada ítem 0.5 puntos si la capacitación ha sido llevada en el extranjero e implica calificación en instituciones públicas o universidades acreditadas. En este rubro el puntaje máximo es de seis (06) puntos.]],

  [*3. TRABAJOS DE INVESTIGACIÓN*], [10 puntos],
  [a) Un trabajo de investigación], [3.5 puntos],
  [b) Dos trabajos de investigación], [7.0 puntos],
  [c) Tres trabajos de investigación], [10.0 puntos],
  [d) Tesis o Tesinas para obtener Título Profesional], [1.0 puntos c/una],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Sólo se tomarán en cuenta los trabajos de investigación realizados desde que adquirió la categoría docente sujeta a evaluación.]],

  [*4. INFORMES DEL DEPARTAMENTO ACADÉMICO*], [06 puntos],
  [a) Asistencia a clases], [Máximo 1.2 puntos],
  [b) Asistencia a reuniones de trabajo], [Máximo 1.2 puntos],
  [c) Cumplimiento en reuniones de trabajo], [Máximo 1.2 puntos],
  [d) Cumplimiento de tareas y entrega de actas], [Máximo 1.2 puntos],
  [e) Desempeño docente], [Máximo 1.2 puntos],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[El cumplimiento del 100% de actividades en a), b), c), d) o e) significará el otorgamiento de porcentaje máximo.]],

  [*5. CLASE MAGISTRAL Y ENTREVISTA PERSONAL*], [10 puntos],
  [5.1. Clase Magistral], [Máximo 08 puntos],
  [a) Personalidad, presencia y dominio del auditorio], [Máximo 01 puntos],
  [b) Conocimiento y dominio de la asignatura], [Máximo 03 puntos],
  [c) Capacidad de respuesta a las preguntas del Jurado], [Máximo 03 puntos],
  [d) Uso apropiado de recursos didácticos], [Máximo 01 puntos],
  [5.2. Entrevista personal], [Máximo 02 puntos],

  [*6. CARGOS DIRECTIVOS O DE APOYO ADMINISTRATIVO*], [07 puntos],
  [6.1. Desempeño de cargos directivos o de apoyo administrativo], [Máximo 5.0 puntos],
  [a) Secretarios Académicos, Directores de escuelas o Jefes de Laboratorio], [0.2 Puntos/año],
  [b) Jefatura de Departamento Académico], [0.3 Puntos/año],
  [c) Jefatura de Oficina Central o Instituto], [0.3 Puntos/año],
  [d) Decanato], [0.5 Puntos/año],
  [e) Vicerrectorado], [0.8 Puntos/año],
  [f) Rectorado], [1.0 Puntos/año],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Los fraccionamientos menores a un año se puntuarán proporcionalmente. Sólo se tomarán en cuenta los cargos que haya ejercido mientras se encontraba en la categoría docente sujeta a ratificación.]],
  [6.2. Participación en eventos académicos: Seminarios, Simposios, Congresos y Similares], [Máximo 2.0 puntos],
  [a) Directivo – Organizador], [0.5 puntos cada uno],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Sólo se tomarán en cuenta aquellos eventos académicos que se hayan realizado mientras se encontraba en la categoría docente sujeta a ratificación.]],

  [*7. ELABORACIÓN DE MATERIALES DE ENSEÑANZA*], [Máximo 03 puntos],
  [A) Preparación de módulos\*\*\*], [01 punto por cada uno],
  [B) Preparación de un libro], [03 puntos],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Los puntajes son acumulativos.]],

  [*8. IDIOMAS*], [06 puntos],
  [a) Dominio de un idioma distinto al materno], [],
  [Nivel básico], [01 punto por idioma],
  [Nivel intermedio], [02 puntos por idioma],
  [Nivel avanzado], [03 puntos por idioma],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[Certificado por el Instituto de Idiomas de la UNP o Institutos Acreditados. Un máximo de 3 (tres) puntos por idioma.]],

  [*9. ASESORÍA A ALUMNOS*], [09 puntos],
  [9.1. Labor de Consejería al 100 % \*\*], [04 puntos],
  [9.2. Asesoría de tesis], [05 puntos],
  [Patrocinador o Co-patrocinador de Tesis sustentadas], [01 puntos c/u],
  [Jurado de Tesis], [0.2 puntos c/u],

  [*10. EVALUACIÓN DE LOS ALUMNOS*], [08 puntos],
  [De 55 a 65 puntos], [02 puntos],
  [De 66 a 75 puntos], [04 puntos],
  [De 76 a 85 puntos], [06 puntos],
  [De 86 a 100 puntos], [08 puntos],
  table.cell(colspan: 2)[#text(size: 9pt, style: "italic")[La encuesta por aplicar será elaborada por la Comisión Académica de la UNP y aplicada por cada Facultad al término de cada semestre académico.]],

  [*11. RESPONSABILIDAD SOCIAL UNIVERSITARIA*], [06 puntos],
  [Por cada actividad de Responsabilidad Social Universitaria], [01 punto],
)

#text(size: 9pt)[_Nota._ Transcripción de la Tabla de Calificaciones del Reglamento de ratificación y promoción docente de la Universidad Nacional de Piura (2016), pp. 8–10. Máximo total: 100 puntos; mínimo: 55 puntos sin redondeo (art. 18). Se conservan los criterios de la fuente sin agregar puntaje por experiencia, tiempo de servicios o carga lectiva (art. 14).]

Notas aclaratorias de la tabla:

\*\*La labor de consejería el puntaje es del 100%, para lo cual bastará la constancia del Jefe de Departamento a la cual pertenece el docente evaluado, sin ser necesario acreditado debido a que es resultado o consecuencia de la propia naturaleza de la docencia.

\*\*\*Módulos: Entiéndase por módulos, un documento didáctico que está disponible en la Biblioteca Central y Biblioteca Especializada de la Facultad, el mismo que debe ser evaluado por el Departamento Académico al que pertenece el docente (por pares académicos) y luego ratificado por el Consejo de Facultad y derivado al Instituto de Investigación de la UNP, para su revisión y emisión de la constancia respectiva.

Precisiones de lectura de la fuente: los intervalos de capacitación dejan sin resolver el tratamiento exacto de tres meses y de un año académico; el reglamento tampoco fija una fórmula para cumplimientos inferiores al 100% en los informes departamentales ni puntajes para encuestas fuera de los intervalos publicados. Estos casos requieren definición institucional y no se completan con reglas supuestas. El art. 14.k utiliza “proyección social”, mientras que la tabla denomina al rubro 11 “responsabilidad social universitaria”; se conserva la denominación de la tabla sin crear un rubro adicional.

#linebreak()

En el contexto de la ratificación y promoción docente, el “legajo personal” constituye el conjunto de documentos que acreditan la trayectoria académica, profesional y administrativa del docente, los cuales sirven como sustento para su evaluación conforme a los criterios y puntajes establecidos en la tabla de calificación reglamentaria. Según el reglamento de ratificación y promoción docente de la Universidad Nacional de Piura, la actualización del legajo es responsabilidad exclusiva del docente.

Durante el procedimiento, la Comisión de Evaluación solicita el legajo personal a la Oficina de Recursos Humanos y, una vez recibido, lo evalúa dentro del periodo comprendido entre el quinto y décimo día hábil. Para ello, verifica la documentación presentada y aplica los criterios de calificación correspondientes, considerando también las demás actividades evaluativas previstas en el reglamento.

Este procedimiento involucra la participación de distintas autoridades y dependencias universitarias, así como una secuencia de actividades, decisiones y plazos administrativos que deben cumplirse para determinar la ratificación o posible promoción del docente. Con el propósito de comprender su desarrollo e identificar las etapas susceptibles de optimización, se presenta a continuación el diagrama de actividades del proceso de ratificación y promoción docente.


#set page(
  paper: "a3",
  flipped: false,
  margin: 2.5cm,
)

#align(center)[#text()[== Diagramas de Actividades]]  

#figure(
  image("./assets/DiagramaActividades.svg", width: 100%),
  caption: [Diagrama de actividades del proceso de postulación para ratificación o promoción docente en la UNP],
) <fig-actividades>

#pagebreak()

#set page(
  paper: "a4",
  flipped: false,
  margin: 2.5cm,
)


Con base al diagrama, se puede identificar un posible cuello de botella en la recepción, verificación y evaluación de los documentos que conforman el legajo personal. Estas actividades requieren que la Comisión de Evaluación compruebe la integridad y validez de la documentación presentada, lo que puede incrementar la carga administrativa y prolongar el tiempo necesario para emitir los resultados.

Esta situación se vuelve especialmente relevante cuando se reciben legajos incompletos, dado que el reglamento contempla un plazo de tres días hábiles para subsanar las omisiones detectadas. Asimismo, la evaluación requiere aplicar los criterios establecidos en la tabla reglamentaria, calcular los puntajes correspondientes, publicar los resultados y atender las reclamaciones dentro de los plazos previstos. La ejecución de estas actividades mediante procedimientos predominantemente manuales puede generar demoras, duplicidad de tareas y errores en el registro o cálculo de la información.

En consecuencia, la problemática identificada se centra en la necesidad de mejorar la eficiencia, trazabilidad y confiabilidad de la gestión de legajos y del proceso de evaluación docente. Esto comprende desde la actualización y verificación de la documentación hasta el cálculo de puntajes, la publicación de resultados y el seguimiento de las decisiones administrativas, respetando los procedimientos y plazos establecidos en el reglamento.

#pagebreak()

= Objetivos

== Objetivo General

#linebreak()

Diseñar y desarrollar un sistema web de gestión de legajos docentes para la Universidad Nacional de Piura, orientado a optimizar el proceso de ratificación y promoción docente, que permita centralizar y validar la documentación académica y laboral de los docentes, automatizar el cálculo de puntajes según el reglamento vigente, y facilitar la consulta y trazabilidad de la información mediante una arquitectura modular y segura.

== Objetivos Específicos

#linebreak()

- Modelar la base de datos del sistema en PostgreSQL, definiendo correctamente las entidades, atributos, relaciones, restricciones e integridad de los datos según los rubros de la Tabla de Calificaciones y el flujo del proceso.

- Diseñar una arquitectura modular para la plataforma, diferenciando los módulos de carga de legajo, validación documental y asignación de puntaje, así como los componentes del frontend adaptados a los roles de docente, Comisión de evaluación y administrador.
- Implementar las funcionalidades de carga guiada de documentos por etapas, previsualización, edición antes del envío, validación manual, y cálculo automático de puntajes aplicando las reglas y restricciones del reglamento.
- Validar el funcionamiento del sistema mediante pruebas de usabilidad con docentes y miembros de la comisión, verificación de la consistencia de datos, correcta aplicación de los criterios de puntaje y corrección de errores detectados.
- Desplegar la plataforma en un entorno web institucional, evaluando su disponibilidad, seguridad, capacidad de atención concurrente durante los periodos de convocatoria y viabilidad de integración con bases de datos internas y estatales para validación automatizada de documentos.

#pagebreak()

= Alcance del Sistema

== Requerimientos

#linebreak()

El Sistema de Legajos para la Ratificación y Promoción Docente en la Universidad Nacional de Piura comprenderá funcionalidades orientadas a la gestión documental, evaluación y calificación de los legajos personales de los docentes. Las cuales estarán organizadas en módulos que permitan centralizar la información, facilitar su validación y agilizar el proceso de evaluación conforme al reglamento institucional.

=== Módulo de Gestión de Legajos
#v(0.3cm)

- Carga de documentos en formatos PDF y PNG.

- Previsualización de documentos cargados.
- Registro de información y documentos organizados según los once rubros de la Tabla de Calificaciones.
- Instrucciones sobre los documentos y datos requeridos en cada rubro.
- Edición, reemplazo y eliminación de documentos antes de confirmar la postulación.
- Presentación del legajo para su correspondiente evaluación.
- Identificación de documentos faltantes y seguimiento de observaciones.
- Consulta del estado del legajo y de los procesos de evaluación.

=== Módulo de Validación de documentos
#v(0.3cm)

- Consulta de legajos y documentos por los miembros de la Comisión de Evaluación.

- Verificación manual de la autenticidad y pertinencia de los documentos.
- Registro de documentos aprobados, rechazados o con observaciones.
- Registro de comentarios durante la validación.
- Gestión de la subsanación de documentos observados dentro de los plazos establecidos.
- Posibilidad de incorporar posteriormente mecanismos de validación automatizada mediante fuentes de información internas y estatales.

=== Módulo de Evaluación y Calificación
#v(0.3cm)

- Cálculo automático de puntajes por rubro, sub ítem y total.

- Aplicación de las reglas y restricciones de la Tabla de Calificaciones.
- Asignación y ajuste de puntajes por parte de la Comisión de Evaluación.
- Registro de los resultados de la clase magistral y entrevista personal.
- Verificación del cumplimiento del puntaje mínimo reglamentario.
- Registro de resultados y recomendaciones de ratificación o promoción.
- Generación de informes de evaluación.
- Consulta y publicación de resultados según los permisos correspondientes.

#linebreak()
=== Módulo de Administración
#v(0.3cm)

- Gestión de usuarios y asignación de roles de docente, Comisión de Evaluación y administrador.

- Configuración de los rubros, criterios y puntajes de la Tabla de Calificaciones.
- Gestión de los periodos y estados de los procesos de evaluación.
- Consulta de registros de actividad del sistema.
- Administración del historial de legajos y evaluaciones.

=== Módulo de Consulta y Seguimiento
#v(0.3cm)

- Búsqueda y consulta de legajos docentes.

- Consulta del historial de evaluaciones y puntajes.
- Seguimiento del estado de la documentación y de las postulaciones.
- Acceso a la información según los permisos de cada usuario.
- Registro de las operaciones realizadas sobre los documentos y evaluaciones.

== Requisitos Funcionales
#v(0.5cm)

- RF01: El sistema deberá permitir cargar documentos en formatos PDF y PNG dentro de su legajo personal y previsualizarlos.

- RF02: El sistema deberá organizar la carga de documentos y datos en once etapas correspondientes a los rubros de la Tabla de Calificaciones.
- RF03: El sistema deberá proporcionar instrucciones sobre los documentos, datos y criterios requeridos para cada rubro.
- RF04: El sistema deberá permitir al docente editar la información y reemplazar o eliminar documentos antes de confirmar su postulación.
- RF05: El sistema deberá identificar y mostrar los documentos requeridos que no hayan sido registrados, antes de la presentación del legajo.
- RF06: El sistema deberá permitir al docente presentar su legajo para evaluación ante la facultad correspondiente, registrando la fecha y hora de presentación.
- RF07: El sistema deberá permitir al docente consultar el estado de su legajo y las observaciones registradas durante su evaluación.
- RF08: El sistema deberá permitir subsanar las omisiones documentales observadas dentro del plazo reglamentario de tres días hábiles.

*Validación documental*

- RF09: El sistema deberá permitir a la Comisión de Evaluación consultar los legajos y verificar manualmente la autenticidad y pertinencia de los documentos presentados.

- RF10: El sistema deberá permitir registrar la aprobación, rechazo u observación de cada documento, conservando las decisiones y sus respectivas justificaciones.

*Evaluación y calificación*

- RF11: El sistema deberá calcular automáticamente los puntajes por rubro, subítem y total, aplicando las reglas y restricciones de la Tabla de Calificaciones vigente, incluidos los puntajes máximos, criterios excluyentes y bonificaciones.

- RF12: El sistema deberá permitir a la Comisión registrar y ajustar los puntajes de los documentos evaluados, así como las calificaciones de la clase magistral y entrevista personal, respetando los límites reglamentarios.
- RF13: El sistema deberá verificar el cumplimiento del puntaje mínimo de 55 puntos para ratificación y promoción, sin aplicar redondeos.
- RF14: El sistema deberá permitir registrar recomendaciones de ratificación, no ratificación o promoción, así como generar los informes correspondientes.
- RF15: El sistema deberá permitir consultar los resultados de evaluación según los permisos establecidos.

*Administración y seguimiento*

- RF16: El sistema deberá permitir administrar usuarios y asignar los roles de docente, Comisión de Evaluación y administrador.

- RF17: El sistema deberá permitir al administrador configurar los rubros, sub ítems, puntajes y restricciones de la Tabla de Calificaciones.
- RF18: El sistema deberá permitir gestionar los periodos y estados de los procesos de evaluación, así como buscar y consultar legajos según los permisos de cada usuario.
- RF19: El sistema deberá conservar el historial de legajos, evaluaciones y resultados, registrando las operaciones realizadas, sus responsables y las fechas correspondientes.

== Requisitos No Funcionales
#linebreak()

Los requisitos no funcionales establecen las condiciones técnicas y los atributos de calidad bajo los cuales deberá operar el sistema. Se organizan según las características de calidad del software contempladas en la norma ISO/IEC 25010.

=== Usabilidad

#table(
  columns: (auto, 0.9fr, 2fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF01], [Facilidad de uso], [La interfaz deberá permitir que los docentes registren documentos siguiendo instrucciones comprensibles, sin requerir conocimientos técnicos especializados.],
  [RNF02], [Claridad de navegación], [El usuario deberá poder identificar visualmente su ubicación dentro del proceso de registro y las etapas pendientes.],
  [RNF03], [Consistencia visual], [Los módulos deberán mantener criterios uniformes de navegación, presentación de información y controles.],
  [RNF04], [Interfaz adaptada al rol], [La interfaz deberá presentar una distribución de funciones y contenidos adecuada a las responsabilidades de cada perfil.],
)

=== Eficiencia de desempeño

#table(
  columns: (auto, 0.8fr, 1.8fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF05], [Tiempo de respuesta], [La búsqueda de legajos y documentos deberá responder en un máximo de 3 segundos bajo condiciones normales.],
  [RNF06], [Rendimiento del cálculo], [El cálculo de puntajes deberá completarse en un máximo de 5 segundos una vez disponibles los datos validados.],
  [RNF07], [Atención concurrente], [El sistema deberá mantener tiempos de respuesta aceptables durante el acceso simultáneo de usuarios. La cantidad de usuarios concurrentes y las condiciones de prueba se definirán según la demanda estimada.],
)

=== Seguridad

#table(
  columns: (auto, 0.8fr, 1.8fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF08], [Autenticación], [El acceso a las funciones protegidas deberá requerir la autenticación del usuario.],
  [RNF09], [Control de acceso], [El sistema deberá impedir que los usuarios accedan a documentos u operaciones fuera de los permisos de su rol.],
  [RNF10], [Confidencialidad], [Los documentos y datos personales deberán transmitirse mediante conexiones cifradas y almacenarse con mecanismos de protección frente a accesos no autorizados.],
  [RNF11], [Integridad de  la información], [El sistema deberá impedir modificaciones no autorizadas sobre documentos, puntajes y resultados registrados.],
  [RNF12], [Protección de registros de auditoría], [Los registros de operaciones deberán protegerse contra modificaciones no autorizadas, garantizando su disponibilidad para consultas posteriores.],
)

=== Fiabilidad

#table(
  columns: (auto, 0.8fr, 1.8fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF13], [Persistencia de datos], [La información confirmada deberá conservarse de manera consistente entre sesiones.],
  [RNF14], [Respaldo de información], [El sistema deberá contar con mecanismos para generar copias de seguridad periódicas de la base de datos y los documentos almacenados.],
  [RNF15], [Recuperación ante fallos], [Deberá ser posible restaurar la información desde una copia de seguridad y verificar su integridad después de la recuperación.],
  [RNF16], [Disponibilidad], [La plataforma deberá mantenerse accesible durante los periodos de presentación y evaluación de legajos, salvo interrupciones programadas o fallos externos.],
)

=== Compatibilidad

#table(
  columns: (auto, 0.8fr, 1.8fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF17], [Compatibilidad con navegadores], [La plataforma deberá funcionar correctamente en las versiones recientes de los principales navegadores web, sin requerir instalaciones adicionales.],
  [RNF18], [Diseño responsive], [La interfaz deberá adaptarse a distintas resoluciones de pantalla (equipos de escritorio y dispositivos móviles, etc.).],
)

=== Mantenibilidad

#table(
  columns: (auto, 0.8fr, 1.8fr),
  stroke: 0.5pt + black,
  inset: 6pt,
  table.header([*ID*], [*Requisito*], [*Criterio de verificación*]),
  [RNF19], [Arquitectura modular], [El sistema deberá organizarse en componentes y módulos con responsabilidades definidas, facilitando su modificación y mantenimiento.],
  [RNF20], [Separación de responsabilidades], [La aplicación deberá separar presentación, lógica de negocio y persistencia de datos, utilizando React, Rust con Axum y SQLx, y PostgreSQL, respectivamente.],
  [RNF21], [Extensibilidad], [La arquitectura deberá permitir incorporar mecanismos de validación documental y servicios externos.],
)

#pagebreak()

#set page(
  paper: "a3",
  flipped: true,
  margin: 2.5cm,
)
= Diagramas

== Diagrama de Dominio del Problema
#linebreak()

#figure(
  image("./assets/DiagramaDominioDelProblema.svg",width:80%),
  caption: [Diagrama del Dominio del Problema del Sistema de Legajos],
) <fig-dominio>

#set page(
  paper: "a4",
  flipped: true,
  margin: 2.5cm,
)
== Diagrama de Objeto de Negocio

#linebreak()

#figure(
  image("./assets/DiagramaObjetosNegocio1.svg",width:70%),
  caption: [Diagrama de Objetos del Negocio del Sistema de Legajos],
) <fig-dominio>

#figure(
  image("./assets/DiagramaObjetosNegocio2.svg",width:75%),
  caption: [Diagrama de Objetos del Negocio del Sistema de Legajos],
) <fig-dominio>


#figure(
  image("./assets/DiagramaObjetosNegocio3.svg",width:75%),
  caption: [Diagrama de Objetos del Negocio del Sistema de Legajos],
) <fig-dominio>


== Diagrama de Casos de Uso
#linebreak()

#figure(
  image("./assets/DiagramaCasosUso.svg",width:85%),
  caption: [Diagrama general de casos de uso del Sistema de Legajos],
) <fig-casosUso>


#set page(
  paper: "a3",
  flipped: true,
  margin: 2.5cm,
)

== Diagrama de Clases
#linebreak()

#figure(
  image("./assets/DiagramaClases.svg",width:90%),
  caption: [Diagrama de clases del Sistema de Legajos en la fase de elaboración],
) <fig-casosUso>


#set page(
  paper: "a3",
  flipped: false,
  margin: 2.5cm,
)

== Diagramas de Colaboración y de Secuencia  
#linebreak()

En esta sección se presentan los diagramas de colaboración y de secuencia correspondientes a los casos de uso del sistema. Las interfaces se encuentran implementadas en el frontend del proyecto.

=== CU_00: Iniciar sesión

Permite que el Docente, la Comisión de Evaluación y el Administrador accedan a su espacio de trabajo mediante correo electrónico y contraseña. La cuenta debe estar registrada, activa y contar con un rol autorizado.

El usuario completa los campos, opcionalmente marca «Recuérdame» y presiona «Ingresar». El sistema valida los datos, comprueba las credenciales y permisos e inicia la sesión. Según el rol, presenta el espacio del Docente, de la Comisión de Evaluación o de Administración.

Si los campos están incompletos, el correo no es válido, las credenciales son incorrectas o la cuenta no tiene permisos, el sistema informa el error y mantiene visible el formulario. Un fallo del servicio permite reintentar. La opción «Cerrar sesión» devuelve al formulario de acceso.

La implementación actual corresponde exclusivamente a la interfaz con sesión simulada; la autenticación y autorización de servidor se desarrollarán posteriormente.

// Exportar la primera página de cada documento consolidado a los nombres
// indicados abajo y cambiar esta variable a true para incorporar los SVG.
#let diagramas-cu00-exportados = false

#figure(
  if diagramas-cu00-exportados {
    image("./assets/CU00_colaboracion.svg", width: 95%)
  } else {
    block(inset: 12pt, stroke: 0.5pt)[Diagrama editable disponible. Pendiente de exportar CU00_colaboracion.svg.]
  },
  caption: [Diagrama de colaboración del caso de uso: Iniciar sesión],
) <fig-cu00-colab>

#figure(
  if diagramas-cu00-exportados {
    image("./assets/CU00_secuencia.svg", width: 95%)
  } else {
    block(inset: 12pt, stroke: 0.5pt)[Diagrama editable disponible. Pendiente de exportar CU00_secuencia.svg.]
  },
  caption: [Diagrama de secuencia del caso de uso: Iniciar sesión],
) <fig-cu00-seq>

#pagebreak()
 
=== CU_01: Gestionar información del legajo
  #linebreak()

  #figure(
    image("./assets/CU01_colaboracion.svg",width:90%),
    caption: [Diagrama de colaboraciones del CU_01 correspondiente a registro inicial],
  ) <fig-cu01-colab-a>

  #set page(
  paper: "a3",
  flipped: true,
  margin: 2.5cm,
  )

  #figure(
    image("./assets/CU01_secuencia.svg",width:80%),
    caption: [Diagrama de secuencia del CU_01 correspondiente a registro inicial],
  ) <fig-cu01-seq-a>

  #figure(
    image("./assets/CU01_b_colaboracion.svg",width:80%),
    caption: [Diagrama de colaboraciones del CU_01 correspondiente a actualizacion],
  ) <fig-cu01-colab-b>


  #figure(
    image("./assets/CU01_b_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del del CU_01 correspondiente a actualizacion],
  ) <fig-cu01-seq-b>

  #pagebreak()

=== CU_02: Presentar legajo para evaluación
  #linebreak()

  #figure(
    image("./assets/CU02_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del CU_02],
  ) <fig-cu02-colab>

  #figure(
    image("./assets/CU02_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del CU_02],
  ) <fig-cu02-seq>

  #pagebreak()

=== CU_03: Consultar estado y observaciones del legajo
  #linebreak()

  #figure(
    image("./assets/CU03_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Consultar estado y observaciones del legajo],
  ) <fig-cu03-colab>

  #linebreak()

  #figure(
    image("./assets/CU03_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Consultar estado y observaciones del legajo],
  ) <fig-cu03-seq>

  #pagebreak()

=== CU_04: Subsanar observaciones documentales
  #linebreak()

  #figure(
    image("./assets/CU04_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Subsanar observaciones documentales],
  ) <fig-cu04-colab>

  #linebreak()

  #figure(
    image("./assets/CU04_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Subsanar observaciones documentales],
  ) <fig-cu04-seq>

  #pagebreak()

=== CU_05: Consultar legajos docentes
  #linebreak()

  #figure(
    image("./assets/CU05_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Consultar legajos docentes],
  ) <fig-cu05-colab>

  #linebreak()

  #figure(
    image("./assets/CU05_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Consultar legajos docentes],
  ) <fig-cu05-seq>

  #pagebreak()

=== CU_06: Validar documentación del legajo
  #linebreak()

  #figure(
    image("./assets/CU06_colaboracion.svg",width:80%),
    caption: [Diagrama de colaboraciones del caso de uso: Validar documentación del legajo],
  ) <fig-cu06-colab>

  #linebreak()

  #figure(
    image("./assets/CU06_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Validar documentación del legajo],
  ) <fig-cu06-seq>

  #pagebreak()

=== CU_07: Calificar legajo docente
  #linebreak()

  #figure(
    image("./assets/CU07_a_colaboracion.svg",width:80%),
    caption: [Diagrama de colaboraciones del CU_07 correspondiente a ajustar puntaje],
  ) <fig-cu07-colab-a>

  #linebreak()

  #figure(
    image("./assets/CU07_a_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del CU_07 correspondiente a ajustar puntaje],
  ) <fig-cu07-seq-a>

  #linebreak()

  #figure(
    image("./assets/CU07_b_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del CU_07 correspondiente a la entrevista],
  ) <fig-cu07-colab-b>

  #linebreak()

  #figure(
    image("./assets/CU07_b_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del del CU_07 correspondiente a la entrevista],
  ) <fig-cu07-seq-b>

  #linebreak()

  #figure(
    image("./assets/CU07_c_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del CU_07 correspondiente a la clase magistral],
  ) <fig-cu07-colab-c>

  #linebreak()

  #figure(
    image("./assets/CU07_c_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del CU_07 correspondiente a la clase magistral],
  ) <fig-cu07-seq-c>

  #pagebreak()

=== CU_08: Registrar recomendaciones
  #linebreak()

  #figure(
    image("./assets/CU08_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Registrar recomendaciones],
  ) <fig-cu08-colab>

  #linebreak()

  #figure(
    image("./assets/CU08_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Registrar recomendaciones],
  ) <fig-cu08-seq>

  #pagebreak()

=== CU_09: Generar informe de evaluación
  #linebreak()

  #figure(
    image("./assets/CU09_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Generar informe de evaluación],
  ) <fig-cu09-colab>

  #linebreak()

  #figure(
    image("./assets/CU09_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Generar informe de evaluación],
  ) <fig-cu09-seq>

  #pagebreak()

// CU_10 incorporado al editable DiagramaCasosUso.drawio; reexportar el SVG general.
=== CU_10: Consultar detalle de evaluación
  #linebreak()

  #figure(
    image("./assets/CU10_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Consultar detalle de evaluación],
  ) <fig-cu10-colab>

  #linebreak()

  #figure(
    image("./assets/CU10_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Consultar detalle de evaluación],
  ) <fig-cu10-seq>

  #pagebreak()

=== CU_11: Consultar resultados de evaluación
  #linebreak()

  #figure(
    image("./assets/CU11_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Consultar resultados de evaluación],
  ) <fig-cu11-colab>

  #linebreak()

  #figure(
    image("./assets/CU11_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Consultar resultados de evaluación],
  ) <fig-cu11-seq>

  #pagebreak()

=== CU_12: Administrar usuarios y roles
  #linebreak()

  #figure(
    image("./assets/CU12_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Administrar usuarios y roles],
  ) <fig-cu12-colab>

  #linebreak()

  #figure(
    image("./assets/CU12_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Administrar usuarios y roles],
  ) <fig-cu12-seq>

  #pagebreak()

=== CU_13: Configurar Tabla de Calificaciones
  #linebreak()

  #figure(
    image("./assets/CU13_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Configurar Tabla de Calificaciones],
  ) <fig-cu13-colab>

  #linebreak()

  #figure(
    image("./assets/CU13_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Configurar Tabla de Calificaciones],
  ) <fig-cu13-seq>

  #pagebreak()

=== CU_14: Administrar procesos de evaluación
  #linebreak()

  #figure(
    image("./assets/CU14_colaboracion.svg",width:95%),
    caption: [Diagrama de colaboraciones del caso de uso: Administrar procesos de evaluación],
  ) <fig-cu14-colab>

  #linebreak()

  #figure(
    image("./assets/CU14_secuencia.svg",width:95%),
    caption: [Diagrama de secuencia del caso de uso: Administrar procesos de evaluación],
  ) <fig-cu14-seq>

  #pagebreak()

#set page(
  paper: "a4",
  flipped: false,
  margin: 2.5cm,
)

= Referencias Bibliográficas

#hang([
  #text(size: 1pt, fill: white)[L]

  Universidad Nacional de Piura. (2016). _Reglamento de ratificación y promoción docente de la Universidad Nacional de Piura_. https://www.unp.edu.pe/transparenciaunp/down/reglaratypromodcenunp2016.pdf
])
