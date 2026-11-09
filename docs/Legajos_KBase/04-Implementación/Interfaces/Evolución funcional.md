# Evolución funcional

Registro cronológico de acuerdos, versiones anteriores y estado integrado. Las descripciones originales conservan sus fechas y límites de alcance.

## Integración documental mock (versión anterior)

> Nota histórica de la rama entrante. La interfaz vigente prioriza la aplicación integrada de `33fcdc5`; sus rutas, nombres y límites se describen en [[04-Implementación/Frontend funcional con datos simulados]] y [[04-Implementación/Resolución del pull y prioridad de interfaz]]. El módulo `documentWorkflow.ts` se conserva por compatibilidad; la aplicación utiliza el repositorio central.

Implementación local de CU01 → CU02 → CU06 → CU03/CU04, sin backend ni cambios a los casos de uso o diagramas. Esta nota actualiza la limitación documental indicada en las revisiones anteriores.

Los documentos precargados se conservan. Los archivos que carga Ana desde CU01 se incorporan al repositorio mock compartido al presentar el legajo en CU02. Los borradores de méritos y correcciones no se publican a revisión. CU05/CU06/CU09 y la consulta personal utilizan el mismo conjunto de documentos presentados.

Cada documento conserva docente, rubro, identificador y archivo vigente. Las validaciones nuevas registran el identificador de la versión revisada. Una corrección enviada desde CU04 conserva el archivo anterior y publica una nueva versión pendiente; nunca hereda una decisión anterior. Aprobar la versión actual permite mostrar la observación como subsanada. Los informes nuevos capturan el conjunto compartido; los informes guardados conservan su instantánea.

### Cómo probar

1. Seleccionar el perfil de Ana, entrar a Registrar mi legajo, completar un mérito y adjuntar un PDF, PNG o JPG de hasta 2 MB. Guardar el legajo.
2. Presentar legajo: comprobar documentación y confirmar. Se necesita al menos un adjunto; los rubros faltantes son advertencias.
3. Cambiar a la comisión, entrar a Validar documentación y seleccionar Ana. Elegir el archivo presentado y abrir su previsualización. Los documentos históricos precargados de su evaluación concluida siguen en consulta; los archivos de este recorrido mock permiten revisión.
4. Elegir Observado, justificar e ingresar un vencimiento comunicado vigente para el ejemplo. No se calcula un calendario institucional. Sin vencimiento se puede preparar la corrección, pero no enviarla.
5. Volver al perfil de Ana, consultar Estado y observaciones, abrir Subsanar observaciones, adjuntar la corrección y guardarla. Enviar subsanación.
6. Volver a la comisión y elegir el documento: aparece la nueva versión pendiente, la respuesta del docente y las versiones anteriores. Registrar Aprobado para esa versión.
7. Volver al estado del docente: el archivo aparece aprobado y la observación, subsanada. Recargar conserva los datos si el navegador permite almacenamiento local.

El estado compartido se compone en `App.tsx`. `records/documentWorkflow.ts` publica documentos y deriva observaciones; `evaluation/model.ts` reúne evidencias y selecciona la validación de la versión vigente. Se conservan las claves locales existentes. Si falla la cuota del navegador, se avisa que el trabajo permanece solo en la sesión.

La carga no cierra evaluaciones ni recalcula calificaciones. Una nueva evidencia no certifica coherencia con una evaluación histórica concluida y no habilita un informe final automáticamente. Las cuentas, asignaciones y documentos de ejemplo siguen siendo mockdata.

### Verificación

Pruebas de presentación, separación de borradores, identidad documental, pertenencia al docente, corrección pendiente, aprobación por versión, conservación del historial y recuperación desde almacenamiento local, junto a las regresiones existentes. Compilación TypeScript/Vite y ESLint. La revisión automatizada no sustituye una prueba visual interactiva en navegador.

## Ajustes pendientes de interfaz (acuerdos originales)

> Estado actualizado del 16/10/2026: las diez tareas funcionales acordadas se incorporaron al frontend local. Véase [[04-Implementación/Interfaces/Evolución funcional#Integración funcional de presentación y evaluación (estado actualizado)]] para el alcance, las 54 pruebas aprobadas y los límites pendientes. Las descripciones siguientes conservan los acuerdos originales; su redacción como pendiente corresponde a la etapa previa.

Fecha: **16/10/2026**. Estado: **implementadas en el frontend simulado; integración de servidor pendiente**. Esta nota reúne los acuerdos de [[03-Diseño UML/Diagramas de colaboración]], [[02-Análisis/Clases]] y las notas de interfaces. Junto con la nota de integración funcional, es fuente del archivo de entrega `docs/Ajustes_interfaz_pendientes.txt`.

La implementación fue autorizada y realizada por etapas. Se conserva el contenido inicial, menús y estilo de cada rol. Los nombres conceptuales de interfaces y controles no obligan a crear componentes físicos con esos nombres.

### Cambios sustanciales pendientes

#### 1. CU00: resolver el perfil según el rol activo

Después del acceso, resolver Usuario y Sesion y cargar el perfil Docente o Administrador correspondiente. Para comisión, recorrer Usuario → MiembroComision → ComisionEvaluadora, considerando convocatoria y vigencia; el nombre o departamento de la cuenta no identifica por sí solo la comisión. Resolver nuevamente el contexto al cambiar de rol. Conservar el contenido actual de cada inicio. Si falta el perfil, informar esa condición sin cargar datos de otra persona.

#### 2. CU01: seleccionar Item y ofrecer Subítem cuando corresponda

**Implementado en el frontend local:** catálogo con identificadores, selección de hijos, validación y recuperación de méritos antiguos. Véase [[04-Implementación/Interfaces/Evolución funcional#Items y edición por convocatoria]].

Mostrar primero Item y ofrecer el selector de Subítem únicamente si el Item seleccionado tiene hijos. Ambos pertenecen al catálogo jerárquico Item. Guardar el destino declarado en RegistroMerito. Al cambiar de padre, limpiar cualquier hijo incompatible. La precarga del catálogo no implica mostrar siempre el selector de subítem.

#### 3. CU01–CU02: permitir edición según el plazo de convocatoria

**Implementada la edición ordinaria:** apertura y cierre inclusivos, control al guardar y actualización permitida sin convocatoria activa. La validación completa de presentación se mantiene como tarea posterior. Véase [[04-Implementación/Interfaces/Evolución funcional#Items y edición por convocatoria]].

Reemplazar los bloqueos basados exclusivamente en `records.presented` por la regla del plazo de una Convocatoria activa. Sin convocatoria activa se permite actualizar. Presentar no bloquea por sí solo la edición ordinaria. Precisar qué fecha del proceso determina el permiso y comprobarlo también al guardar; mostrar el motivo cuando corresponda bloquear.

En presentación, resolver la facultad antes de listar sus convocatorias, identificar la convocatoria elegida y comprobar el plazo antes de registrar Postulacion.

#### 4. CU01–CU02, CU05–CU06 y CU10–CU11: conservar evidencia versionada

Separar Documento de VersionDocumento y mantener su relación con RegistroMerito. Las actualizaciones posteriores no deben sustituir los archivos usados en una presentación o evaluación anterior. La consulta y previsualización deben recuperar la versión correspondiente al contexto. Registrar ValidacionDocumento sobre la versión efectivamente revisada y su evaluación.

#### 5. CU03–CU04: agrupar observaciones y respuestas

ObservacionDocumental agrupa los problemas identificados en DetalleObservacion. Subsanacion agrupa los DetalleSubsanacion; cada detalle responde al problema correspondiente y puede incluir una versión documental. Admitir aclaraciones sin archivo. El borrador conserva un archivo opcional; al enviar se crea y vincula VersionDocumento solamente cuando hay archivo nuevo. Distinguir el envío de la aceptación o resolución. Mantener el plazo de subsanación como regla diferente de la actualización ordinaria del legajo.

#### 6. CU06: identificar al autor y el objeto de cada validación

RegistroActividad debe identificar Usuario, operación, fecha y la validación u objeto afectado. El nombre se utiliza para mostrar a la persona; no reemplaza sus identificadores. Mantener la trazabilidad mediante Usuario–RegistroActividad, sin agregar una asociación directa MiembroComision–ValidacionDocumento.

### Ajustes de consultas y objetos al implementar

- CU05: resolver los legajos asignados a la comisión antes de ofrecer su consulta; recuperar Documento y VersionDocumento al revisar evidencias.
- CU07: asociar ValoracionMerito con RegistroMerito, CriterioCalificacion y EvaluacionLegajo. Consultar los criterios aplicables a los méritos disponibles, confirmar las condiciones del criterio elegido y registrar la valoración antes de calcular. Conservar AjustePuntaje con su justificación y recalcular PuntajeRubro y el total. Adaptar los objetos de los formularios actuales de valoración, clase y entrevista; no se está afirmando que falten esas pantallas.
- CU10: consultar explícitamente el historial de AjustePuntaje y sus justificaciones junto con las valoraciones y puntajes por rubro.
- CU11: consultar los resultados del docente vinculado al usuario. El detalle utiliza ValoracionMerito, RegistroMerito, AjustePuntaje, Documento y VersionDocumento; InformeEvaluacion es opcional.
- CU12: conservar los formularios de administración; adaptar la persistencia de Usuario, roles y permisos, sus restricciones y RegistroActividad al modelo de dominio.
- CU13: identificar separadamente TablaCalificaciones, Rubro y CriterioCalificacion; comprobar el vínculo con Convocatoria antes de persistir cambios y registrar la operación.
- CU14: conservar la diferencia entre registrar una convocatoria nueva y cambiar el estado de una existente; comprobar tabla y período y registrar responsable y transición.

### Decisión pendiente sobre disponibilidad de resultados

En CU11 se retiraron la entidad Publicacion y sus mensajes. La interfaz conserva una condición de disponibilidad/publicación. Antes de cambiarla, acordar si permanece como estado o fecha de EvaluacionLegajo o si cambia la regla de acceso. La retirada de esa entidad no implica mostrar automáticamente resultados que hoy están restringidos.

### Comportamientos que deben conservarse

- Guardar cada mérito por separado, sin exigir completar los once rubros para guardar.
- Mantener consulta y previsualización, cancelación y confirmaciones de eliminación.
- Mantener condiciones, topes y justificaciones de la valoración.
- Conservar los flujos acordados de CU08 y CU09.
- Conservar el contenido inicial y los menús de cada rol.

Estas indicaciones describen trabajo futuro; no declaran implementados los cambios en la interfaz.

### Referencias

- [[03-Diseño UML/Diagramas de colaboración]].
- [[02-Análisis/Clases]].
- [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)]].
- [[04-Implementación/Frontend funcional con datos simulados]].
- `docs/Ajustes_interfaz_CU00.txt`: detalle de acceso y perfiles.
- `docs/Ajustes_interfaz_CU01_CU02.txt`: detalle de selección y plazos.

## Integración CU11 a CU14 y revisión funcional (revisión anterior)

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[05-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


Revisión del texto de `docs/InformeADS_II_Entrega_02.typ`, del HTML `docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html` y del modelo de clases Markdown. La evaluación de requisitos no usa los diagramas como evidencia de cumplimiento. Fuente normativa original: `docs/Reglamento.pdf`, idéntico a la copia de la bóveda (SHA-256 `F146DD3C25A9D00ADF736C6A918C5ABEE71493483B8FEAF9DD015E49DAE2E524`).

### Interfaces integradas

| Caso | Ruta | Funciones |
| --- | --- | --- |
| CU11 / RF15 | `/#/consultar-resultados` | Verificar perfil/cuenta, consultar el propio docente vinculado, puntajes por rubro y detalle. Ana reutiliza el componente de CU10; otros docentes tienen una consulta propia sin reutilizar el desglose personal de Ana. |
| CU12 / RF16 | `/#/usuarios` | Buscar por nombre/correo y rol, registrar y modificar usuarios, roles múltiples y estado, vincular docente, detectar correo/vínculo duplicados, conservar responsable y fecha de operación. |
| CU13 / RF17 | `/#/tabla-calificaciones` | Buscar rubro, consultar criterios, crear versión, editar subítem, unidad, máximos, exclusión, bonificación y restricciones; guardar/publicar configuración. Las versiones utilizadas se conservan mediante copia para evitar alterar su historial. |
| CU14 / RF18 | `/#/procesos` | Buscar convocatoria, registrar código, facultad, tipo, fechas, resolución y tabla; consultar y cambiar entre los estados del HTML. No se añade una regla normativa sobre reabrir/cerrar. |
| RF19 | `/#/actividad` | Consultar y filtrar operaciones con responsable, objeto y fecha. |

Se conserva el CSS y la API de componentes compartidos. Los módulos nuevos están en `frontend/src/features/admin/`. `App.tsx` añade navegación por perfil, guardas para rutas directas y el historial de operaciones confirmadas. El selector “Perfil de trabajo” permite recorrer los perfiles del prototipo; no autentica identidades. La clave nueva `legajos-administracion-v1` no sustituye las claves anteriores. El estado del legajo permanece en App al navegar, incluso si el almacenamiento local falla; se conserva el aviso de error.

No se modificaron las interacciones BCE de CU11–CU14. CU11 y CU10 representan RF15; su coexistencia es de nomenclatura y navegación, no dos evaluaciones distintas.

### Correcciones de fidelidad al reglamento autorizadas

La tabla del informe tenía valores que sumaban 100, pero distribuían incorrectamente esos puntos. Se corrigió contra las pp. 8–10 y los arts. 14 y 18 del PDF:

| Dato | Antes en el informe | Reglamento y corrección |
| --- | --- | --- |
| Grados y títulos | Máximo 20; título 10, maestro 15, doctor 20 | Máximo 25; título 15, maestro 20, doctor 25; excluyentes |
| Capacitaciones | Máximo 15; exposición docente y experiencia añadidas | Máximo 10; eventos máximo 4 y capacitaciones máximo 6; se retiran las filas añadidas |
| Informe departamental | Cuatro criterios de 1.5; falta de 100 % implica cero | Cinco criterios de máximo 1.2, incluido desempeño docente; 100 % concede el máximo, sin inventar fórmula para valores menores |
| Cargos | Máximo 5; cargos máximo 3 | Máximo 7; cargos máximo 5 y organización máximo 2 |
| Encuestas de alumnos | Máximo 10; dos intervalos | Máximo 8; 55–65: 2, 66–75: 4, 76–85: 6, 86–100: 8 |
| Rubro 11 | Proyección social y extensión universitaria | Responsabilidad social universitaria, como aparece en la tabla |
| Tesis | Sustentadas y aprobadas | Sustentadas, sin agregar esa condición a la fila |
| Nota de módulos | “sirve de Biblioteca” | Disponibilidad en ambas bibliotecas y circuito de revisión de la fuente |

El HTML ahora muestra los once rubros, máximos `[25,10,10,6,10,7,3,6,9,8,6]`, grados 15/20/25 y un ejemplo consistente de 77.1/100. Su pie expresa cumplimiento del mínimo, no una resolución automática de ratificación. Se preservaron participantes, mensajes y conexiones de sus diagramas. El informe incluye una precisión sobre las ambigüedades de la fuente, sin resolverlas por suposición.

### Evaluación de RF01–RF19

“Local” describe comportamiento de interfaz y almacenamiento del navegador; no certifica cumplimiento de producción.

| Requisito | Estado real | Evidencia y límite |
| --- | --- | --- |
| RF01 | Local | Carga y vista previa PDF/PNG; también JPG. Almacenamiento limitado por cuota del navegador. |
| RF02 | Local | Once etapas/rubros en CU01. |
| RF03 | Parcial | Instrucciones por rubro; falta especificar todos los datos particulares por subítem. |
| RF04 | Local | Edición previa, versiones y eliminación de evidencia del mérito antes de presentación; conservación de históricos locales. |
| RF05 | Parcial | Detecta rubros sin evidencia, no todas las exigencias condicionales por subítem. |
| RF06 | Parcial | Fecha/hora y facultad de muestra; todavía no vincula una postulación real a una convocatoria y sus requisitos. |
| RF07 | Parcial | Estado y observaciones de muestra/importadas; integración limitada entre documentos nuevos y CU06. |
| RF08 | Parcial | Borrador/envío con vencimiento informado; falta el flujo institucional de comunicación y calendario. No se presume cómo computar tres días hábiles. |
| RF09 | Parcial | CU05 consulta asignados de muestra; CU06 revisa evidencia precargada. Falta que toda evidencia nueva alimente el mismo repositorio de validación. |
| RF10 | Parcial | Decisión y justificación se conservan en CU06; falta vinculación integral a versiones nuevas/subsanaciones. |
| RF11 | Pendiente | Existe suma exacta y notas por rubro; no hay motor completo de reglas por mérito, exclusiones y bonificaciones. La configuración CU13 no equivale a implementar ese motor. |
| RF12 | Parcial | Ajustes de rubro y pruebas con límites; falta calificación detallada por cada documento/criterio y cierre completo del ciclo. |
| RF13 | Local | Mínimo de 55 y suma sin redondeo por ítem; pruebas de frontera existentes. |
| RF14 | Local/parcial | Recomendaciones e informes conservados del compañero; no sustituyen decisión administrativa ni notificación institucional. |
| RF15 | Local/parcial | Consulta del propio docente y guardas de rol; autorización segura requiere sesión y backend. |
| RF16 | Local/parcial | Usuarios, asignación de roles y estados; no hay autenticación ni gestión de credenciales. |
| RF17 | Local/parcial | Configuración persistida, criterios y versiones; falta consumo de la versión por el motor y asociación completa a cada evaluación. |
| RF18 | Local/parcial | Convocatorias y estados; asignaciones de comisión y calendario reales pendientes. |
| RF19 | Parcial | Historial local con responsables para nuevas operaciones; faltan auditoría inmutable, trazabilidad completa por versión y almacenamiento centralizado. |

### Problemática y objetivos del texto

Las interfaces permiten organizar, consultar y revisar documentos y reducen tareas repetitivas dentro de la demostración. No prueban que se haya reducido el tiempo administrativo ni los errores con usuarios reales. Para afirmar que se resuelve la problemática investigada faltan el motor de cálculo, el circuito documental integrado y las pruebas de usabilidad y consistencia planteadas en los objetivos.

El objetivo de arquitectura React/Rust-Axum-SQLx/PostgreSQL, el despliegue institucional y las integraciones externas no están implementados por este frontend. Los RNF de seguridad, auditoría protegida, cifrado, copias de seguridad, recuperación, disponibilidad y concurrencia no pueden declararse cumplidos con localStorage y un selector de perfil. Tampoco se han medido los límites de 3 segundos/5 segundos bajo carga. La consistencia visual y modularidad tienen implementación; compatibilidad y accesibilidad necesitan verificación en navegador y con usuarios.

### Reglas que requieren definición previa

- Tratamiento exacto de tres meses/un año en capacitaciones; interacción de bonificación extranjera con el máximo de semestres.
- Combinación de investigaciones y tesis, simultaneidad/fracciones de cargos y equivalencias/caducidad de idiomas cuando no están definidas.
- Valores inferiores al 100 % en informes y valores fuera/entre intervalos de encuestas.
- Calendario, feriados, inicio del cómputo, hora de corte, recepción y comunicación de subsanación.
- Autoridad y condiciones de publicación, revisión de subsanaciones, cierre y eventual reapertura de procesos.
- Modelo Usuario–Docente: el Markdown indica un docente por usuario, mientras los perfiles administrativos requieren aclarar si también deben vincularse a un docente. No se fuerza esa asociación por inferencia.

Estas reglas no se resolvieron creando restricciones nuevas. Las configuraciones de administración se registran como datos; no se aplican retroactivamente a las evaluaciones precargadas.

### Verificación realizada

- `npm run build` y `npm run lint`: aprobados.
- `npm test`: 19 pruebas aprobadas, incluyendo fidelidad del informe/HTML, máximos, permisos, recuperación, configuración, períodos y auditoría.
- Renderizado React mediante Vite SSR: CU11–CU14, actividad, CU01–CU05 y aplicación integrada sin errores de renderizado. Esta prueba no sustituye una interacción visual en navegador.
- No se compiló el documento Typst: no se dispone de compilador Typst en la terminal. La tabla se verificó en su texto y mediante pruebas de regresión.

### Segunda tarea: colores de colaboración

Después de completar las interfaces y la revisión textual se normalizaron las seis páginas CU01–CU05/CU07, hoy en `Diagramas_Colaboracion.drawio` y las cuatro páginas `CU06-C`, `CU08-C`, `CU09-C`, `CU10-C` hoy en `Diagramas_Colaboracion.drawio`. Mensajes, enlaces y actores conservan el magenta `#CC0066`; los símbolos circulares BCE usan contorno `#525457` y relleno `#FFFFCC`, con sus trazos auxiliares grises. Se mantuvieron las cabezas de actor sin relleno, siguiendo la página de referencia.

Validación estructural antes/después: mismo número y orden de páginas y celdas, mismos identificadores, textos, geometrías y conexiones. CU07 conserva sus tres diagramas en una página; las cuatro páginas de secuencia del archivo de Max permanecen intactas. Solo cambiaron propiedades de color en los estilos.

### Tercera tarea: secuencias y distribución BCE

Se validaron las nueve páginas de `Diagramas_Secuencia.drawio`: dos escenarios de CU01, CU02–CU05 y tres escenarios de CU07. Su distribución original ya sigue Actor → Boundary → Control → Entity. Se comprobaron las coordenadas de cada llamada contra las líneas de vida: no se encontraron llamadas directas del actor a Control/Entity ni de Boundary a Entity. No fue necesario reordenar participantes ni modificar operaciones.

Se aplicó la composición de cabeceras circulares BCE de `CU11_secuencia.svg`, conservando nombres y estereotipos: Boundary con barra lateral, Control con marca superior y Entity con línea inferior. Los 160 mensajes ahora tienen numeración visible consecutiva por escenario, sin contar las notas como mensajes. Sus textos originales, puntos de origen/destino, cronología, líneas de vida y páginas se conservaron. Los símbolos añadidos son únicamente trazos decorativos de la notación BCE.

En las páginas hoy conservadas en `Diagramas_Secuencia.drawio`, `CU06-S`, `CU08-S`, `CU09-S`, `CU10-S` recibieron exclusivamente cambios de color. Se conservaron exactamente los textos, numeración, participantes, geometrías, conexiones y fuentes Mermaid; también se mantuvieron las formas existentes. Las páginas “C” no se modificaron en esta tarea.

La referencia SVG contiene el tono `#a0204c`; para mantener la paleta solicitada se utilizó expresamente `#CC0066` en mensajes, `#525457` en contornos BCE y `#FFFFCC` en rellenos, con líneas de vida grises y texto oscuro. Validación XML y comparación antes/después aprobadas; sin cambios de reglas de negocio.

### Revisión complementaria CU11–CU14 incorporada el 16/10/2026

> [!info] Procedencia y alcance histórico
> Contenido íntegro trasladado desde `docs/REVISION.md`. Sus referencias a ZIP, diagramas nuevos, fuentes Mermaid/Graphviz y pendientes describen el paquete revisado en ese documento; no certifican el estado actual de todos los archivos del repositorio. Para el modelo de clases actual, consultar [[02-Análisis/Clases]]; para la consolidación de diagramas e informe, [[05-Entregables/Sincronización del informe y CU00]].

# Revisión de los diagramas CU11–CU14 frente al frontend actual

**Base revisada:** `diagramas.zip`, `legajos-ads-ii (2).zip` y `InformeADS_II_Entrega_02.pdf`.  
**Alcance de este paquete:** se revisaron y actualizaron los cuatro pares de diagramas de colaboración y secuencia incluidos en `diagramas.zip` (CU11, CU12, CU13 y CU14). El ZIP recibido no incluye el diagrama de clases.

### Conclusión

Los diagramas originales sirven como bosquejo de interacción, pero **no reflejan con suficiente fidelidad el comportamiento actual del frontend**. Simplifican los flujos a leer/insertar/modificar y no representan varias guardas, validaciones, versionado y auditoría que sí aparecen en el proyecto.

Los diagramas nuevos describen el **comportamiento de la demostración React con estado local**. No deben interpretarse como si ya existiera una API, base de datos central, autenticación real o persistencia institucional: esas partes siguen pendientes.

### Hallazgos por caso de uso

#### CU11 — Consultar resultados

**Original:** el diagrama muestra `VerificarPermiso`, `ConsultarEvaluacion` y `ListarDetalle`, pero el flujo no expresa todas las condiciones reales de acceso ni la publicación.

**Actualización:** incluye validación de cuenta activa y rol Docente, vínculo con el docente propio, evaluación concluida, publicación de resultados y consulta de informe final cuando exista. Contempla los estados “sin legajo vinculado” y “resultados pendientes”, además de consulta del detalle, rubros, evidencias y ajustes disponibles. Es de solo lectura; la publicación es una acción separada y el docente no publica.

**Límite:** las comprobaciones se realizan en el frontend con datos de demostración; no equivalen a autorización segura en servidor.

#### CU12 — Administrar usuarios y roles

**Original:** solo modela buscar rol, insertar/modificar usuario y registrar actividad. Trata “Grabar” y “Modificar” como controles separados, pero omite las reglas de validación.

**Actualización:** un flujo común de guardado permite registrar o editar. Se incorporan validaciones de nombre y correo institucional `@unp.edu.pe`, correo único, al menos un rol, vínculo docente válido y único, departamento requerido para Comisión de Evaluación, y protección contra desactivar la propia cuenta o quitarse el rol Administrador. La operación confirmada registra responsable, operación, objeto y fecha.

**Límite:** el formulario no crea credenciales ni implementa login real.

#### CU13 — Configurar tabla de calificaciones

**Original:** representa selección de rubro y alta/modificación de criterio, pero no distingue versión editable, tabla vigente ni tabla vinculada a convocatoria.

**Actualización:** incluye consulta de versiones, criterios y topes; duplicación de una versión como borrador; edición de criterios y máximos; guardado o publicación; validación y registro de actividad. Una versión vigente o asociada a convocatoria queda bloqueada para edición retroactiva. Se reflejan controles de once rubros, máximo total 100, mínimo 55, distribución de máximos y coherencia de topes/grupos.

**Límite:** la documentación del proyecto advierte que la configuración administrativa no demuestra por sí sola que el motor de puntuación consuma integralmente cada criterio.

#### CU14 — Gestionar convocatorias

**Original:** modela búsqueda, inserción y cambio de estado, pero no las validaciones de alta ni la diferencia entre crear una convocatoria y consultar una existente.

**Actualización:** el alta valida campos obligatorios, período válido, duplicidad de código dentro de una facultad y selección de tabla vigente que cubra todo el período. Al abrir una convocatoria existente, sus datos descriptivos quedan bloqueados y solo se cambia el estado. Los cambios confirmados se registran en actividad. Cerrar conserva el expediente en consulta y bloquea nuevos cambios.

**Límite:** el proyecto no establece una regla normativa para reabrir/cerrar procesos más allá del comportamiento implementado en la demostración.

### Convenciones para la entrega

- `secuencia/*.mmd`: fuente Mermaid editable de los diagramas de secuencia.
- `colaboracion/*.dot`: fuente Graphviz editable de los diagramas de colaboración.
- `colaboracion/*.svg`: representación visual de los diagramas de colaboración generada desde Graphviz.
- Los participantes se organizan conceptualmente en BCE: `boundary` (interfaz), `control` (coordinación de la operación) y `entity` (datos/estado del dominio).
- Los controles `Control...`, `Validador...` y entidades conceptuales son **abstracciones UML** para explicar el comportamiento del frontend; no implican que existan clases con esos nombres exactos en el código React.
- El flujo real puede tener mensajes de interfaz que no son llamadas entre objetos. Se representan como mensajes de interacción para conservar el enfoque BCE solicitado en clase.

### Pendiente por fuera de este paquete

El ZIP original solo contiene CU11–CU14. Para certificar el **diagrama de clases** y los diagramas CU01–CU10, hace falta revisar/actualizar los archivos correspondientes de `docs/Diagramas/` y la bóveda. El diagrama de clases existente en el repositorio es un modelo de dominio/análisis y no debe confundirse automáticamente con un diagrama de clases de diseño con operaciones de control e interfaz.

### 16/10/2026 — CU11–CU14 recreados como elementos Draw.io editables

Se añadieron cuatro páginas CU11–CU14 a cada documento: `docs/Diagramas/Diagramas_Colaboracion.drawio` (15 páginas en total) y `docs/Diagramas/Diagramas_Secuencia.drawio` (18 páginas en total). Se conservaron las páginas anteriores y se reutilizaron sus símbolos BCE, fuente Arial, relleno amarillo y líneas magenta. No se insertaron los SVG como imágenes: participantes, mensajes, notas y fragmentos son elementos editables. Los nuevos elementos incluyen `html=1`, `convertToSvg=1` y ajuste de texto SVG.

Las colaboraciones conservan la numeración de las fuentes DOT y agrupan mensajes por dirección; las secuencias conservan los mensajes y fragmentos alt/else/opt de las fuentes Mermaid. Estas son representaciones del prototipo documentado, sin cambios al frontend.

Las fuentes `.dot` y `.mmd` se trasladaron de `docs/assets/` a `docs/Diagramas/Fuentes_CU11_CU14/`, donde se documenta su utilidad y la ausencia de sincronización automática con Draw.io. Los ocho SVG originales permanecen en assets. No se exportaron nuevos SVG: esa acción espera confirmación del usuario.

Validación: XML legible, identificadores únicos por página, referencias de padres y extremos existentes, opciones de texto enriquecido/conversión SVG y conservación de mensajes de origen. La disposición visual final requiere revisión al abrir los documentos en Draw.io; no se ha realizado una exportación gráfica de comprobación.
### Ajuste de convención visual según S6

Se revisó `docs/S6_Diagrama de Colaboraciones.pptx`, especialmente las diapositivas 6, 11 y 12. Se ajustaron exclusivamente CU00 y CU11–CU14 de ambos documentos Draw.io: etiquetas con fondo transparente; texto de secuencia sobre las flechas; vínculos rectos sin punta y flechas cortas de mensaje independientes en colaboración. Los rótulos de colaboración se separaron y alinearon con las flechas. CU00 incorpora los mismos símbolos BCE de las páginas de referencia.

Los textos, mensajes, condiciones y alternativas se conservaron. Se comprobó que CU01–CU10 permanecieran sin cambios. Se validaron identificadores y referencias, y se inspeccionaron vistas previas PNG temporales de CU00 y CU11; no se generaron ni reemplazaron SVG en assets. La interfaz no se modificó.
### CU00 — Resolución de perfiles después del acceso

Se incorporaron en colaboración y secuencia las interfaces conceptuales InicioDocente, InicioComision e InicioAdministrador y las entidades Docente, ComisionEvaluadora y Administrador. Son ajustes del flujo propuesto; la interfaz actual no se modificó. Los pendientes de implementación están en `docs/Ajustes_interfaz_CU00.txt`.

El cambio debe limitarse a consultar y vincular los objetos del dominio: se conservan el contenido inicial y los menús de cada rol. La comisión se resuelve mediante Usuario → MiembroComision → ComisionEvaluadora, sin añadir una asociación directa Usuario–ComisionEvaluadora. Las interfaces BCE no se incorporan al diagrama de clases de dominio.
### Revisión de entidades y distribución — trabajo sobre colaboración

Se acordó terminar colaboración antes de sincronizar secuencia. Los ajustes actuales de CU01–CU05 incluyen Item en los dos escenarios de CU01; Convocatoria, RegistroMerito, Documento y VersionDocumento en CU02; DetalleObservacion en CU03; DetalleObservacion y DetalleSubsanacion en CU04; Documento y VersionDocumento en CU05. Se reordenaron participantes y etiquetas, conservando todos los textos durante la redistribución y revisando PNG temporales de cada caso. CU00 se conserva según los ajustes del usuario.

En CU06 se renombró Legajo a LegajoDocente y se añadió la consulta de VersionDocumento desde Documento, identificando la versión revisada al validar. En CU07 y CU10 se renombró CalificacionItem a ValoracionMerito. CU10 consulta AjustePuntaje explícitamente. CU08 y CU09 no se modificaron.

CU11 utiliza Usuario, Docente, EvaluacionLegajo, PuntajeRubro e InformeEvaluacion. Se retiraron Publicación, su conector y sus dos mensajes por instrucción del usuario; las actividades quedaron numeradas correlativamente del 1 al 18. CU12 utiliza Usuario en lugar de Colección de usuarios. CU13 distingue TablaCalificaciones de CriterioCalificacion y utiliza Convocatoria. CU14 ya tenía los nombres correspondientes y se conservó.

Pendientes: la representación de RegistroMerito y CriterioCalificacion en CU07 espera confirmación; no se incorporan participantes nuevos a CU09 por instrucción del usuario. La fecha de publicación de resultados del prototipo está asociada a la evaluación; no se ha creado una clase Publicacion. La sincronización de secuencia se realizará después de cerrar colaboración.

Los cambios futuros de interfaz de CU01–CU02 están registrados en `docs/Ajustes_interfaz_CU01_CU02.txt`. No se mantuvieron modificaciones de frontend. La regla acordada de edición es por plazo de convocatoria activa; presentar no bloquea por sí solo y, sin convocatoria activa, se permite actualizar. No se exportaron SVG.
### CU11 — Retiro de Publicación

Se eliminó la entidad Publicación y sus mensajes de consulta y respuesta, sin trasladarlos a otra entidad ni modificar el modelo de clases. Se ajustó la nota del caso y se verificaron 18 actividades únicas, consecutivas, sin conectores huérfanos. La interfaz mantiene por ahora su comportamiento actual; los cambios del flujo no se implementan hasta indicación del usuario.

## Items y edición por convocatoria

Actualización funcional del **16/10/2026**. Implementa los puntos **Item/Subítem** y **edición según plazo** de la lista de trabajo acordada, sobre el frontend y su almacenamiento local actuales. Se conserva la presentación de [[04-Implementación/Interfaces/Identidad visual#Ajustes visuales mínimos]].

### Item y Subítem

- El catálogo común está en `frontend/src/features/records/items.ts`. Cada Item tiene un identificador estable, nombre, rubro y, cuando corresponde, padre. Se conservan las opciones del catálogo anterior y la agrupación Asesoría de tesis con sus dos hijos.
- El formulario muestra Item y ofrece Subítem únicamente cuando el seleccionado tiene hijos. Cambiar de padre elimina la elección del hijo anterior y exige escoger un hijo válido.
- Cada mérito nuevo o modificado guarda `itemId`, identificando el Item final. `subitem` se conserva como etiqueta compatible con las pantallas y cálculos existentes.
- Al guardar se rechazan padres con hijos, identificadores desconocidos, etiquetas incompatibles e Items de otro rubro. El control también se ejecuta en el punto de escritura, además del formulario.
- Los méritos antiguos reconocibles reciben su identificador al recuperar los datos. Se conservan los archivos y campos anteriores. Las clasificaciones antiguas desconocidas permanecen consultables; para modificarlas se debe elegir una clasificación del catálogo actual. La recuperación no las elimina ni reinicia el expediente.

El catálogo es local y todavía no se administra desde una base de datos. La vinculación por identificadores con criterios de calificación y versiones de tablas corresponde a la etapa posterior de integración de valoración.

### Edición por convocatoria

Se utiliza el período ya disponible de la convocatoria: `start` y `end` (apertura y cierre), con ambos días incluidos. La fecha actual se obtiene en la zona `America/Lima`.

| Situación | Edición ordinaria |
| --- | --- |
| Sin convocatorias activas de la facultad | Permitida |
| Solo hay convocatorias cerradas o de otras facultades | Permitida |
| Convocatoria Abierta o En evaluación y fecha dentro de su período | Permitida, aunque el legajo esté presentado |
| Existen convocatorias activas de la facultad, pero ninguna incluye la fecha actual | Bloqueada |

Si hay varias convocatorias activas, basta que una incluya la fecha actual; para mostrar el plazo se toma la que tenga la apertura más reciente entre las que lo permiten. No se deduce el permiso del indicador `presented` ni de una convocatoria anterior ya cerrada.

La misma comprobación se aplica al guardar altas, modificaciones y eliminaciones con el estado actual de las convocatorias. Si cambió el plazo mientras estaba abierto el formulario, el guardado se rechaza y muestra el motivo. La vista permite seguir consultando los méritos y archivos cuando la edición está bloqueada.

Estas reglas afectan a la actualización ordinaria del legajo. La presentación de una postulación, la subsanación y sus validaciones independientes se conservan para sus respectivas etapas; este cambio no permite presentar dos veces una misma postulación.

### Conservación del contenido presentado

Antes de la primera modificación de un legajo presentado, se conserva una copia independiente en `presentedMerits`. Las consultas documentales de la comisión y la valoración siguen usando ese contenido. La copia no se reemplaza con las siguientes ediciones o eliminaciones del legajo actual.

Esta protección es necesaria al habilitar la edición después de presentar. No sustituye la implementación completa de Documento/VersionDocumento, múltiples postulaciones ni su historial de versiones, que continúa pendiente.

### Verificación

#### Selector de administración autorizado

El campo «Subítem» del formulario de criterios de calificación utiliza ahora el selector compartido, en su ubicación original. Ofrece los ítems finales del rubro seleccionado y muestra el padre junto al subítem cuando corresponde. La selección guarda tanto el identificador del catálogo como su nombre; los criterios anteriores reconocidos conservan su selección. No se modifican la distribución ni los demás campos.

- Build y lint correctos.
- **25 pruebas de regresión relacionadas aprobadas**, incluidas siete nuevas sobre catálogo, migración, límites inclusivos, bloqueo al guardar, ausencia de convocatoria y conservación de lo presentado.
- Nueve vistas renderizadas sin errores. No se cambian autenticación, permisos de comisión, subsanaciones ni la restricción de disponibilidad de resultados.

Relacionados: [[04-Implementación/Interfaces/Evolución funcional#Ajustes pendientes de interfaz (acuerdos originales)]] · [[04-Implementación/Interfaces/Índice de interfaces#Índice de interfaces (estado actualizado)]].

## Integración funcional de presentación y evaluación (estado actualizado)

Actualización: **16/10/2026**. Estado: implementado en el frontend con datos simulados y almacenamiento local. No constituye una integración con un backend o una base de datos.

### Las diez tareas funcionales

1. **Item y Subítem:** catálogo con identificadores estables; selección de hijos únicamente cuando corresponde, limpieza del hijo incompatible y validación al guardar. Los datos antiguos reconocibles se migran sin eliminar los desconocidos.
2. **Edición ordinaria:** se comprueba el período inclusivo de convocatoria de la facultad, usando la fecha de Lima. Sin convocatoria activa se permite actualizar. Haber presentado no bloquea por sí solo; lo presentado se conserva como una copia independiente.
3. **Presentación:** comprueba facultad, convocatoria abierta, fechas, archivos y ausencia de una presentación anterior. Guarda Postulación y los identificadores de las versiones presentadas.
4. **Documento y VersionDocumento:** repositorio separado con identidad estable e historial. No se permite sobrescribir el contenido de una versión existente. La comisión consulta las versiones presentadas y las subsanaciones enviadas; las ediciones ordinarias posteriores no sustituyen lo presentado.
5. **Observaciones y subsanaciones:** la observación documental agrupa detalles por evaluación; cada envío agrupa sus respuestas y enlaza el detalle observado. Se permite una aclaración textual sin archivo. Si se adjunta archivo, la respuesta identifica su versión. Se exige respuesta y plazo vigente al guardar y enviar; enviar no equivale a resolver y una versión nueva requiere revisión.
6. **Autoría de validaciones:** la actividad guarda actorId, objectId y objectType para identificar al usuario autor y la validación. El nombre es una etiqueta histórica. Las validaciones antiguas sin autor registrado se muestran como tales, sin atribuirles un autor supuesto. Se comprueba asignación, permiso, evaluación abierta y versión perteneciente al expediente.
7. **Comisión:** la asignación se consulta mediante Usuario → MiembroComision → ComisionEvaluadora → Convocatoria y expedientes asignados. Se respeta la actividad de la membresía; el nombre de la cuenta no determina la asignación. La migración inicial utiliza los datos de departamento existentes para crear los enlaces.
8. **Valoración y puntaje:** se vinculan mérito presentado, Item, criterio, tabla, evaluación y versión aprobada. Se exige confirmar las condiciones; se conservan puntajes calculados y asignados por rubro e historial de ajustes con justificación.
9. **Resultados:** el detalle utiliza el contexto del docente, evaluación y rubro, con valoraciones, documentos, ajustes e informe relacionado cuando existe. Se conserva la disponibilidad de resultados del flujo existente.
10. **Administración:** catálogos internos de roles y permisos aplicados al acceso; tablas, rubros, criterios y convocatorias relacionados. Se protegen tablas vigentes o utilizadas y solo se permite cambiar el estado de convocatorias existentes. Esto no incorpora una pantalla nueva para editar permisos.

### Cambio visual autorizado

El campo «Subítem» al administrar criterios es un selector del catálogo del rubro, con el componente compartido y en la misma ubicación. Solo ofrece ítems finales; los subítems muestran también el nombre del padre. Guarda identificador y nombre. No se reorganizaron los demás campos.

### Verificación y límites

- **54 pruebas seleccionadas aprobadas**, incluidas cinco específicas en `frontend/tests/validation-corrections.test.ts` sobre autoría, acceso, versiones, aclaración textual, envío con archivo, plazo y protección del historial.
- Compilación y lint correctos después de introducir el selector de administración.
- Las pruebas son automatizadas sobre modelos y flujos locales; no equivalen a una comprobación interactiva completa en navegador ni a pruebas de servidor.
- La suite completa conserva una incidencia previamente detectada: una prueba de administración referencia el archivo eliminado `docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html`. Ese módulo no forma parte de las 54 pruebas seleccionadas; no se afirma que toda la suite esté aprobada.
- Queda pendiente una implementación real de servidor, autorización y persistencia de base de datos, además de la comprobación interactiva final por parte de la usuaria. Los catálogos de permisos y asignaciones existen en el modelo local; no se han añadido editores visuales nuevos para ellos.

Esta nota actualiza el estado de [[04-Implementación/Interfaces/Evolución funcional#Ajustes pendientes de interfaz (acuerdos originales)]] y es la fuente del cierre funcional añadido a `docs/Ajustes_interfaz_pendientes.txt`. Los acuerdos originales y las notas de etapas anteriores se conservan como antecedentes.
