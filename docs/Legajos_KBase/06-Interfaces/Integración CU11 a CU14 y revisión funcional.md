---
tags: [interfaces, requisitos, revision, frontend]
---
# Integración CU11 a CU14 y revisión funcional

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

Después de completar las interfaces y la revisión textual se normalizaron `Diagramas_Colaboracion_1-5_7.drawio` (seis páginas) y las cuatro páginas `CU06-C`, `CU08-C`, `CU09-C`, `CU10-C` de `DiagramasColaboracionSecuencaiabyMaxAl.drawio`. Mensajes, enlaces y actores conservan el magenta `#CC0066`; los símbolos circulares BCE usan contorno `#525457` y relleno `#FFFFCC`, con sus trazos auxiliares grises. Se mantuvieron las cabezas de actor sin relleno, siguiendo la página de referencia.

Validación estructural antes/después: mismo número y orden de páginas y celdas, mismos identificadores, textos, geometrías y conexiones. CU07 conserva sus tres diagramas en una página; las cuatro páginas de secuencia del archivo de Max permanecen intactas. Solo cambiaron propiedades de color en los estilos.

## Tercera tarea: secuencias y distribución BCE

Se validaron las nueve páginas de `Diagramas_Secuencia_1-5_7.drawio`: dos escenarios de CU01, CU02–CU05 y tres escenarios de CU07. Su distribución original ya sigue Actor → Boundary → Control → Entity. Se comprobaron las coordenadas de cada llamada contra las líneas de vida: no se encontraron llamadas directas del actor a Control/Entity ni de Boundary a Entity. No fue necesario reordenar participantes ni modificar operaciones.

Se aplicó la composición de cabeceras circulares BCE de `CU11_secuencia.svg`, conservando nombres y estereotipos: Boundary con barra lateral, Control con marca superior y Entity con línea inferior. Los 160 mensajes ahora tienen numeración visible consecutiva por escenario, sin contar las notas como mensajes. Sus textos originales, puntos de origen/destino, cronología, líneas de vida y páginas se conservaron. Los símbolos añadidos son únicamente trazos decorativos de la notación BCE.

En `DiagramasColaboracionSecuencaiabyMaxAl.drawio`, las páginas `CU06-S`, `CU08-S`, `CU09-S`, `CU10-S` recibieron exclusivamente cambios de color. Se conservaron exactamente los textos, numeración, participantes, geometrías, conexiones y fuentes Mermaid; también se mantuvieron las formas existentes. Las páginas “C” no se modificaron en esta tarea.

La referencia SVG contiene el tono `#a0204c`; para mantener la paleta solicitada se utilizó expresamente `#CC0066` en mensajes, `#525457` en contornos BCE y `#FFFFCC` en rellenos, con líneas de vida grises y texto oscuro. Validación XML y comparación antes/después aprobadas; sin cambios de reglas de negocio.
