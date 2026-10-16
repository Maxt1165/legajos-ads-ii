---
tags: [interfaces, requisitos, revision, frontend]
---
# Integración CU11 a CU14 y revisión funcional

> [!info] Antecedente de implementación
> Esta nota conserva la revisión de una etapa anterior. Para CU00, los diagramas consolidados, los títulos vigentes y el estado actual del informe, consultar [[09-Entregables/Sincronización del informe y CU00]]. Las cantidades de páginas de aquella etapa no describen el total consolidado actual.


Revisión del texto de `docs/InformeADS_II_Entrega_02.typ`, del HTML `docs/assets/CU11_CU14_InterfazColaboraciónSecuencia(BCE).html` y del modelo de clases Markdown. La evaluación de requisitos no usa los diagramas como evidencia de cumplimiento. Fuente normativa original: `docs/Reglamento.pdf`, idéntico a la copia de la bóveda (SHA-256 `F146DD3C25A9D00ADF736C6A918C5ABEE71493483B8FEAF9DD015E49DAE2E524`).

## Interfaces integradas

| Caso | Ruta | Funciones |
| --- | --- | --- |
| CU11 / RF15 | `/#/consultar-resultados` | Verificar perfil/cuenta, consultar el propio docente vinculado, puntajes por rubro y detalle. Ana reutiliza el componente de CU10; otros docentes tienen una consulta propia sin reutilizar el desglose personal de Ana. |
| CU12 / RF16 | `/#/usuarios` | Buscar por nombre/correo y rol, registrar y modificar usuarios, roles múltiples y estado, vincular docente, detectar correo/vínculo duplicados, conservar responsable y fecha de operación. |
| CU13 / RF17 | `/#/tabla-calificaciones` | Buscar rubro, consultar criterios, crear versión, editar subítem, unidad, máximos, exclusión, bonificación y restricciones; guardar/publicar configuración. Las versiones utilizadas se conservan mediante copia para evitar alterar su historial. |
| CU14 / RF18 | `/#/procesos` | Buscar convocatoria, registrar código, facultad, tipo, fechas, resolución y tabla; consultar y cambiar entre los estados del HTML. No se añade una regla normativa sobre reabrir/cerrar. |
| RF19 | `/#/actividad` | Consultar y filtrar operaciones con responsable, objeto y fecha. |

Se conserva el CSS y la API de componentes compartidos. Los módulos nuevos están en `frontend/src/features/admin/`. `App.tsx` añade navegación por perfil, guardas para rutas directas y el historial de operaciones confirmadas. El selector “Perfil de trabajo” permite recorrer los perfiles del prototipo; no autentica identidades. La clave nueva `legajos-administracion-v1` no sustituye las claves anteriores. El estado del legajo permanece en App al navegar, incluso si el almacenamiento local falla; se conserva el aviso de error.

No se modificaron las interacciones BCE de CU11–CU14. CU11 y CU10 representan RF15; su coexistencia es de nomenclatura y navegación, no dos evaluaciones distintas.

## Correcciones de fidelidad al reglamento autorizadas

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

## Evaluación de RF01–RF19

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

## Problemática y objetivos del texto

Las interfaces permiten organizar, consultar y revisar documentos y reducen tareas repetitivas dentro de la demostración. No prueban que se haya reducido el tiempo administrativo ni los errores con usuarios reales. Para afirmar que se resuelve la problemática investigada faltan el motor de cálculo, el circuito documental integrado y las pruebas de usabilidad y consistencia planteadas en los objetivos.

El objetivo de arquitectura React/Rust-Axum-SQLx/PostgreSQL, el despliegue institucional y las integraciones externas no están implementados por este frontend. Los RNF de seguridad, auditoría protegida, cifrado, copias de seguridad, recuperación, disponibilidad y concurrencia no pueden declararse cumplidos con localStorage y un selector de perfil. Tampoco se han medido los límites de 3 segundos/5 segundos bajo carga. La consistencia visual y modularidad tienen implementación; compatibilidad y accesibilidad necesitan verificación en navegador y con usuarios.

## Reglas que requieren definición previa

- Tratamiento exacto de tres meses/un año en capacitaciones; interacción de bonificación extranjera con el máximo de semestres.
- Combinación de investigaciones y tesis, simultaneidad/fracciones de cargos y equivalencias/caducidad de idiomas cuando no están definidas.
- Valores inferiores al 100 % en informes y valores fuera/entre intervalos de encuestas.
- Calendario, feriados, inicio del cómputo, hora de corte, recepción y comunicación de subsanación.
- Autoridad y condiciones de publicación, revisión de subsanaciones, cierre y eventual reapertura de procesos.
- Modelo Usuario–Docente: el Markdown indica un docente por usuario, mientras los perfiles administrativos requieren aclarar si también deben vincularse a un docente. No se fuerza esa asociación por inferencia.

Estas reglas no se resolvieron creando restricciones nuevas. Las configuraciones de administración se registran como datos; no se aplican retroactivamente a las evaluaciones precargadas.

## Verificación realizada

- `npm run build` y `npm run lint`: aprobados.
- `npm test`: 19 pruebas aprobadas, incluyendo fidelidad del informe/HTML, máximos, permisos, recuperación, configuración, períodos y auditoría.
- Renderizado React mediante Vite SSR: CU11–CU14, actividad, CU01–CU05 y aplicación integrada sin errores de renderizado. Esta prueba no sustituye una interacción visual en navegador.
- No se compiló el documento Typst: no se dispone de compilador Typst en la terminal. La tabla se verificó en su texto y mediante pruebas de regresión.

## Segunda tarea: colores de colaboración

Después de completar las interfaces y la revisión textual se normalizaron las seis páginas CU01–CU05/CU07, hoy en `Diagramas_Colaboracion.drawio` y las cuatro páginas `CU06-C`, `CU08-C`, `CU09-C`, `CU10-C` hoy en `Diagramas_Colaboracion.drawio`. Mensajes, enlaces y actores conservan el magenta `#CC0066`; los símbolos circulares BCE usan contorno `#525457` y relleno `#FFFFCC`, con sus trazos auxiliares grises. Se mantuvieron las cabezas de actor sin relleno, siguiendo la página de referencia.

Validación estructural antes/después: mismo número y orden de páginas y celdas, mismos identificadores, textos, geometrías y conexiones. CU07 conserva sus tres diagramas en una página; las cuatro páginas de secuencia del archivo de Max permanecen intactas. Solo cambiaron propiedades de color en los estilos.

## Tercera tarea: secuencias y distribución BCE

Se validaron las nueve páginas de `Diagramas_Secuencia.drawio`: dos escenarios de CU01, CU02–CU05 y tres escenarios de CU07. Su distribución original ya sigue Actor → Boundary → Control → Entity. Se comprobaron las coordenadas de cada llamada contra las líneas de vida: no se encontraron llamadas directas del actor a Control/Entity ni de Boundary a Entity. No fue necesario reordenar participantes ni modificar operaciones.

Se aplicó la composición de cabeceras circulares BCE de `CU11_secuencia.svg`, conservando nombres y estereotipos: Boundary con barra lateral, Control con marca superior y Entity con línea inferior. Los 160 mensajes ahora tienen numeración visible consecutiva por escenario, sin contar las notas como mensajes. Sus textos originales, puntos de origen/destino, cronología, líneas de vida y páginas se conservaron. Los símbolos añadidos son únicamente trazos decorativos de la notación BCE.

En las páginas hoy conservadas en `Diagramas_Secuencia.drawio`, `CU06-S`, `CU08-S`, `CU09-S`, `CU10-S` recibieron exclusivamente cambios de color. Se conservaron exactamente los textos, numeración, participantes, geometrías, conexiones y fuentes Mermaid; también se mantuvieron las formas existentes. Las páginas “C” no se modificaron en esta tarea.

La referencia SVG contiene el tono `#a0204c`; para mantener la paleta solicitada se utilizó expresamente `#CC0066` en mensajes, `#525457` en contornos BCE y `#FFFFCC` en rellenos, con líneas de vida grises y texto oscuro. Validación XML y comparación antes/después aprobadas; sin cambios de reglas de negocio.

## Revisión complementaria CU11–CU14 incorporada el 16/10/2026

> [!info] Procedencia y alcance histórico
> Contenido íntegro trasladado desde `docs/REVISION.md`. Sus referencias a ZIP, diagramas nuevos, fuentes Mermaid/Graphviz y pendientes describen el paquete revisado en ese documento; no certifican el estado actual de todos los archivos del repositorio. Para el modelo de clases actual, consultar [[04-Análisis/Clases]]; para la consolidación de diagramas e informe, [[09-Entregables/Sincronización del informe y CU00]].

# Revisión de los diagramas CU11–CU14 frente al frontend actual

**Base revisada:** `diagramas.zip`, `legajos-ads-ii (2).zip` y `InformeADS_II_Entrega_02.pdf`.  
**Alcance de este paquete:** se revisaron y actualizaron los cuatro pares de diagramas de colaboración y secuencia incluidos en `diagramas.zip` (CU11, CU12, CU13 y CU14). El ZIP recibido no incluye el diagrama de clases.

## Conclusión

Los diagramas originales sirven como bosquejo de interacción, pero **no reflejan con suficiente fidelidad el comportamiento actual del frontend**. Simplifican los flujos a leer/insertar/modificar y no representan varias guardas, validaciones, versionado y auditoría que sí aparecen en el proyecto.

Los diagramas nuevos describen el **comportamiento de la demostración React con estado local**. No deben interpretarse como si ya existiera una API, base de datos central, autenticación real o persistencia institucional: esas partes siguen pendientes.

## Hallazgos por caso de uso

### CU11 — Consultar resultados

**Original:** el diagrama muestra `VerificarPermiso`, `ConsultarEvaluacion` y `ListarDetalle`, pero el flujo no expresa todas las condiciones reales de acceso ni la publicación.

**Actualización:** incluye validación de cuenta activa y rol Docente, vínculo con el docente propio, evaluación concluida, publicación de resultados y consulta de informe final cuando exista. Contempla los estados “sin legajo vinculado” y “resultados pendientes”, además de consulta del detalle, rubros, evidencias y ajustes disponibles. Es de solo lectura; la publicación es una acción separada y el docente no publica.

**Límite:** las comprobaciones se realizan en el frontend con datos de demostración; no equivalen a autorización segura en servidor.

### CU12 — Administrar usuarios y roles

**Original:** solo modela buscar rol, insertar/modificar usuario y registrar actividad. Trata “Grabar” y “Modificar” como controles separados, pero omite las reglas de validación.

**Actualización:** un flujo común de guardado permite registrar o editar. Se incorporan validaciones de nombre y correo institucional `@unp.edu.pe`, correo único, al menos un rol, vínculo docente válido y único, departamento requerido para Comisión de Evaluación, y protección contra desactivar la propia cuenta o quitarse el rol Administrador. La operación confirmada registra responsable, operación, objeto y fecha.

**Límite:** el formulario no crea credenciales ni implementa login real.

### CU13 — Configurar tabla de calificaciones

**Original:** representa selección de rubro y alta/modificación de criterio, pero no distingue versión editable, tabla vigente ni tabla vinculada a convocatoria.

**Actualización:** incluye consulta de versiones, criterios y topes; duplicación de una versión como borrador; edición de criterios y máximos; guardado o publicación; validación y registro de actividad. Una versión vigente o asociada a convocatoria queda bloqueada para edición retroactiva. Se reflejan controles de once rubros, máximo total 100, mínimo 55, distribución de máximos y coherencia de topes/grupos.

**Límite:** la documentación del proyecto advierte que la configuración administrativa no demuestra por sí sola que el motor de puntuación consuma integralmente cada criterio.

### CU14 — Gestionar convocatorias

**Original:** modela búsqueda, inserción y cambio de estado, pero no las validaciones de alta ni la diferencia entre crear una convocatoria y consultar una existente.

**Actualización:** el alta valida campos obligatorios, período válido, duplicidad de código dentro de una facultad y selección de tabla vigente que cubra todo el período. Al abrir una convocatoria existente, sus datos descriptivos quedan bloqueados y solo se cambia el estado. Los cambios confirmados se registran en actividad. Cerrar conserva el expediente en consulta y bloquea nuevos cambios.

**Límite:** el proyecto no establece una regla normativa para reabrir/cerrar procesos más allá del comportamiento implementado en la demostración.

## Convenciones para la entrega

- `secuencia/*.mmd`: fuente Mermaid editable de los diagramas de secuencia.
- `colaboracion/*.dot`: fuente Graphviz editable de los diagramas de colaboración.
- `colaboracion/*.svg`: representación visual de los diagramas de colaboración generada desde Graphviz.
- Los participantes se organizan conceptualmente en BCE: `boundary` (interfaz), `control` (coordinación de la operación) y `entity` (datos/estado del dominio).
- Los controles `Control...`, `Validador...` y entidades conceptuales son **abstracciones UML** para explicar el comportamiento del frontend; no implican que existan clases con esos nombres exactos en el código React.
- El flujo real puede tener mensajes de interfaz que no son llamadas entre objetos. Se representan como mensajes de interacción para conservar el enfoque BCE solicitado en clase.

## Pendiente por fuera de este paquete

El ZIP original solo contiene CU11–CU14. Para certificar el **diagrama de clases** y los diagramas CU01–CU10, hace falta revisar/actualizar los archivos correspondientes de `docs/Diagramas/` y la bóveda. El diagrama de clases existente en el repositorio es un modelo de dominio/análisis y no debe confundirse automáticamente con un diagrama de clases de diseño con operaciones de control e interfaz.

## 16/10/2026 — CU11–CU14 recreados como elementos Draw.io editables

Se añadieron cuatro páginas CU11–CU14 a cada documento: `docs/Diagramas/Diagramas_Colaboracion.drawio` (15 páginas en total) y `docs/Diagramas/Diagramas_Secuencia.drawio` (18 páginas en total). Se conservaron las páginas anteriores y se reutilizaron sus símbolos BCE, fuente Arial, relleno amarillo y líneas magenta. No se insertaron los SVG como imágenes: participantes, mensajes, notas y fragmentos son elementos editables. Los nuevos elementos incluyen `html=1`, `convertToSvg=1` y ajuste de texto SVG.

Las colaboraciones conservan la numeración de las fuentes DOT y agrupan mensajes por dirección; las secuencias conservan los mensajes y fragmentos alt/else/opt de las fuentes Mermaid. Estas son representaciones del prototipo documentado, sin cambios al frontend.

Las fuentes `.dot` y `.mmd` se trasladaron de `docs/assets/` a `docs/Diagramas/Fuentes_CU11_CU14/`, donde se documenta su utilidad y la ausencia de sincronización automática con Draw.io. Los ocho SVG originales permanecen en assets. No se exportaron nuevos SVG: esa acción espera confirmación del usuario.

Validación: XML legible, identificadores únicos por página, referencias de padres y extremos existentes, opciones de texto enriquecido/conversión SVG y conservación de mensajes de origen. La disposición visual final requiere revisión al abrir los documentos en Draw.io; no se ha realizado una exportación gráfica de comprobación.
## Ajuste de convención visual según S6

Se revisó `docs/S6_Diagrama de Colaboraciones.pptx`, especialmente las diapositivas 6, 11 y 12. Se ajustaron exclusivamente CU00 y CU11–CU14 de ambos documentos Draw.io: etiquetas con fondo transparente; texto de secuencia sobre las flechas; vínculos rectos sin punta y flechas cortas de mensaje independientes en colaboración. Los rótulos de colaboración se separaron y alinearon con las flechas. CU00 incorpora los mismos símbolos BCE de las páginas de referencia.

Los textos, mensajes, condiciones y alternativas se conservaron. Se comprobó que CU01–CU10 permanecieran sin cambios. Se validaron identificadores y referencias, y se inspeccionaron vistas previas PNG temporales de CU00 y CU11; no se generaron ni reemplazaron SVG en assets. La interfaz no se modificó.
## CU00 — Resolución de perfiles después del acceso

Se incorporaron en colaboración y secuencia las interfaces conceptuales InicioDocente, InicioComision e InicioAdministrador y las entidades Docente, ComisionEvaluadora y Administrador. Son ajustes del flujo propuesto; la interfaz actual no se modificó. Los pendientes de implementación están en `docs/Ajustes_interfaz_CU00.txt`.

El cambio debe limitarse a consultar y vincular los objetos del dominio: se conservan el contenido inicial y los menús de cada rol. La comisión se resuelve mediante Usuario → MiembroComision → ComisionEvaluadora, sin añadir una asociación directa Usuario–ComisionEvaluadora. Las interfaces BCE no se incorporan al diagrama de clases de dominio.
## Revisión de entidades y distribución — trabajo sobre colaboración

Se acordó terminar colaboración antes de sincronizar secuencia. Los ajustes actuales de CU01–CU05 incluyen Item en los dos escenarios de CU01; Convocatoria, RegistroMerito, Documento y VersionDocumento en CU02; DetalleObservacion en CU03; DetalleObservacion y DetalleSubsanacion en CU04; Documento y VersionDocumento en CU05. Se reordenaron participantes y etiquetas, conservando todos los textos durante la redistribución y revisando PNG temporales de cada caso. CU00 se conserva según los ajustes del usuario.

En CU06 se renombró Legajo a LegajoDocente y se añadió la consulta de VersionDocumento desde Documento, identificando la versión revisada al validar. En CU07 y CU10 se renombró CalificacionItem a ValoracionMerito. CU10 consulta AjustePuntaje explícitamente. CU08 y CU09 no se modificaron.

CU11 utiliza Usuario, Docente, EvaluacionLegajo, PuntajeRubro e InformeEvaluacion. Se retiraron Publicación, su conector y sus dos mensajes por instrucción del usuario; las actividades quedaron numeradas correlativamente del 1 al 18. CU12 utiliza Usuario en lugar de Colección de usuarios. CU13 distingue TablaCalificaciones de CriterioCalificacion y utiliza Convocatoria. CU14 ya tenía los nombres correspondientes y se conservó.

Pendientes: la representación de RegistroMerito y CriterioCalificacion en CU07 espera confirmación; no se incorporan participantes nuevos a CU09 por instrucción del usuario. La fecha de publicación de resultados del prototipo está asociada a la evaluación; no se ha creado una clase Publicacion. La sincronización de secuencia se realizará después de cerrar colaboración.

Los cambios futuros de interfaz de CU01–CU02 están registrados en `docs/Ajustes_interfaz_CU01_CU02.txt`. No se mantuvieron modificaciones de frontend. La regla acordada de edición es por plazo de convocatoria activa; presentar no bloquea por sí solo y, sin convocatoria activa, se permite actualizar. No se exportaron SVG.
## CU11 — Retiro de Publicación

Se eliminó la entidad Publicación y sus mensajes de consulta y respuesta, sin trasladarlos a otra entidad ni modificar el modelo de clases. Se ajustó la nota del caso y se verificaron 18 actividades únicas, consecutivas, sin conectores huérfanos. La interfaz mantiene por ahora su comportamiento actual; los cambios del flujo no se implementan hasta indicación del usuario.
