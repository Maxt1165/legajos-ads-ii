# Catálogo de requisitos

Se distinguen los RF y RNF del informe de segunda entrega de las propuestas RDN derivadas del reglamento. Los RDN no renumeran ni aprueban los RF. Fuente de RF y RNF: `docs/InformeADS_II_Entrega_02.typ`, «Alcance del Sistema».

## Índice de requisitos

### Requisitos funcionales RF01–RF08 del informe

Se conservan los identificadores y el alcance del informe. “Incluido en el informe” no significa implementado ni exigido por el PDF en todos sus detalles.

| ID | Resumen existente | Relación con el reglamento |
| --- | --- | --- |
| RF01 | Cargar PDF/PNG en el legajo personal y previsualizar | Soporte documental derivado; formatos y previsualización son decisión de producto |
| RF02 | Organizar documentos por 11 rubros | Art. 14 y tabla; distribución corregida en [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]] |
| RF03 | Mostrar instrucciones por rubro | Propuesta de interfaz para comunicar condiciones de tabla |
| RF04 | Editar/reemplazar/eliminar antes de confirmar | Decisión de producto; art. 13.b permite actualizar antes de evaluación |
| RF05 | Mostrar documentación faltante | Soporte de revisión/subsanación del art. 13.d |
| RF06 | Presentar legajo ante la facultad correspondiente y registrar fecha/hora | Derivación del proceso; recepción por comisión es hito distinto del art. 13.c |
| RF07 | Consultar estado y observaciones | Propuesta de seguimiento; art. 13.d-e y publicación de resultados |
| RF08 | Subsanar en 3 días hábiles | Art. 13.d; cómputo y consecuencias pendientes de criterio |

### Requisitos funcionales RF09–RF19 del informe

Fuente: sección Requisitos Funcionales de `docs/InformeADS_II_Entrega_02.typ`. Sustituye la anterior referencia agrupada del equipo; los RDN mantienen su numeración y carácter de propuesta normativa.

| ID | Resumen vigente | CU relacionado |
| --- | --- | --- |
| RF09 | Consultar legajos y verificar manualmente autenticidad y pertinencia | CU05, CU06 |
| RF10 | Registrar aprobación, rechazo u observación y justificación | CU06 |
| RF11 | Calcular puntajes, límites, exclusiones y bonificaciones | CU07 |
| RF12 | Registrar y ajustar puntajes, clase magistral y entrevista | CU07 |
| RF13 | Verificar mínimo de 55 sin redondeo | CU07 |
| RF14 | Registrar recomendaciones y generar informes | CU08, CU09 |
| RF15 | Consultar resultados según permisos | CU10 (detalle), CU11 (resultados) |
| RF16 | Administrar usuarios y asignar roles | CU12 |
| RF17 | Configurar Tabla de Calificaciones | CU13 |
| RF18 | Gestionar períodos/estados y consultar legajos según permisos | CU14, CU05 |
| RF19 | Conservar historial y registrar operaciones, responsables y fechas | Transversal |

CU00 se relaciona con RNF08 (autenticación) y no introduce ni renumera un RF. La implementación actual es de interfaz, sin backend. Publicación y reclamaciones RDN-14 no se confunden con RF15. La comprobación del mínimo permanece en CU07, aunque CU07d no sea un caso separado.

## Requisitos derivados del reglamento

Propuestas funcionales basadas en [[Reglamento.pdf]]. El reglamento exige actuaciones del negocio, pero no ordena construir estas pantallas ni automatizaciones. Los RDN deben fusionarse o vincularse al catálogo RF del equipo al cerrar alcance.

| ID | Capacidad propuesta | Criterio de aceptación de referencia | Sustento |
| --- | --- | --- | --- |
| RDN-01 | Registrar docente e historial de categoría/modalidad/dedicación | Conserva fechas y resolución; distingue categoría actual y destino; identifica periodo 3/5/7 sin usar antigüedad como puntaje | Arts. 1-4, 14, 16 y 19 |
| RDN-02 | Registrar inicio y tipo de procedimiento | Ratificación y promoción tienen tipo, ámbito, solicitante/autoridad y antecedente de autorización según corresponda | Arts. 8, 13 y 17 |
| RDN-03 | Comprobar elegibilidad de promoción | Lista separada de puntaje: ratificación previa, permanencia, grado presencial e investigación; conserva evidencia y casos pendientes | Arts. 2, 5-6 y 19 |
| RDN-04 | Registrar plaza y condiciones de promoción | Identifica vacante, financiamiento, referencia MEF, mérito y ejercicio de ejecución; no declara ascenso solo por 55 puntos | Art. 6 |
| RDN-05 | Registrar comisión por departamento | Registra designación, presidente, director, especialista titular/suplente, observador y Decano representante; permite reemplazos sustentados y comprobación de incompatibilidad | Arts. 9-10 |
| RDN-06 | Mantener legajo y evidencias versionadas | Clasifica once rubros; distingue fecha del mérito/carga y origen; conserva conjunto efectivamente evaluado | Arts. 13.b/e, 14 y 15; tabla |
| RDN-07 | Registrar citación, instalación y recepción | Mantiene eventos separados que alimentan PLA-01 y PLA-02; entrega de docente no se confunde con recepción por comisión | Art. 13.a-c |
| RDN-08 | Revisar omisiones y tramitar subsanación | Observación vinculada a documento/requisito, plazo de 3 días hábiles, respuesta y decisión de comisión; vencimiento no causa rechazo automático | Art. 13.d |
| RDN-09 | Registrar documentación de oficio y su comunicación | Diferencia origen de evidencia y conserva constancia de conocimiento del evaluado antes de evaluar | Art. 13.e |
| RDN-10 | Asistir puntuación documental por tabla | Registra datos, evidencia, regla y puntaje; aplica topes/exclusiones/fechas expresas; marca ambiguos sin inventar fórmula | Arts. 14 y 18; tabla |
| RDN-11 | Registrar clase magistral y entrevista | Valida cuatro máximos 1/3/3/1, subtotal 8, entrevista 2 y acuerdo/fecha de diferimiento cuando existe | Art. 13.e; tabla 5 |
| RDN-12 | Consolidar resultado y acta | Total máximo 100; 54.99 no cumple 55; guarda resultado detallado y acta suscrita o referencia de suscripción | Arts. 13.e y 18 |
| RDN-13 | Preparar informe final | Incluye resultados, ratificar/no ratificar y propuesta de promoción cuando corresponda; mantiene fecha de elevación y actuados | Arts. 11.b y 13.f |
| RDN-14 | Registrar publicación y reclamaciones | Conserva contenido/fecha/medio de publicación y atención de reclamaciones; distingue puntaje publicado de informe publicado | Arts. 11.b-c y 13.e |
| RDN-15 | Registrar acuerdos, remisión y resolución | Atribuye órgano y documento a cada decisión; registra aprobación por mayoría simple del Consejo de Facultad y resolución del Consejo Universitario | Arts. 12 y 13.g |
| RDN-16 | Registrar impugnaciones por instancia | Vincula docente, decisión recurrida, instancia y resolución, sin importar plazo de reclamación de 24 horas | Art. 20 |
| RDN-17 | Seguir plazos y actuaciones | Usa hitos/unidades de [[01-Contexto/Normativa del proceso#Plazos y calendario]]; no activa reglas ambiguas sin calendario y criterio validados | Arts. 11 y 13 |
| RDN-18 | Registrar conclusión y ejecución de promoción | Separa resultado, resolución y ejecución presupuestal siguiente; conserva cambios y no produce baja automática por no ratificación | Arts. 2, 4, 6, 12-13 |

### Decisiones de automatización

- Calcular automáticamente solo condiciones explícitas y parametrizadas con criterio válido.
- Mantener evaluación humana para autenticidad/pertinencia y valoraciones sin fórmula expresa.
- Permitir registro de criterio documentado para casos ambiguos; no usar un ajuste libre para superar topes.
- No equiparar un indicador favorable con resolución institucional.
- Registrar publicación física exigida; una publicación digital adicional necesita decisión de alcance.
- El PDF exige acta suscrita, pero no exige firma digital ni una tecnología de firma.

### Dependencias de cierre

Los DN de [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento]] deben resolverse antes de automatizar sus casos. Los permisos, historial y precisión de cálculo se detallan en [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos no funcionales]]. La relación con CU existentes se mantiene en [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].

## Requisitos no funcionales

El informe clasifica **RNF01–RNF21** con referencia a ISO/IEC 25010. Estos identificadores reemplazan la numeración preliminar RNF01–RNF06 que aparecía en esta bóveda: el antiguo RNF01 era control de acceso y ahora corresponde a facilidad de uso; por tanto, no deben citarse ambos catálogos como si fueran equivalentes. Fuente: `docs/InformeADS_II_Entrega_02.typ`, «Requisitos No Funcionales».

| Categoría | ID | Requisito y criterio de verificación del informe |
| --- | --- | --- |
| Usabilidad | RNF01 | Facilidad de uso: registrar documentos con instrucciones comprensibles, sin conocimientos técnicos especializados. |
| Usabilidad | RNF02 | Claridad de navegación: identificar ubicación en el proceso y etapas pendientes. |
| Usabilidad | RNF03 | Consistencia visual: navegación, presentación y controles uniformes entre módulos. |
| Usabilidad | RNF04 | Interfaz adaptada al rol: funciones y contenidos acordes con cada perfil. |
| Eficiencia de desempeño | RNF05 | Búsqueda de legajos y documentos en **máximo 3 segundos** bajo condiciones normales. |
| Eficiencia de desempeño | RNF06 | Cálculo de puntajes en **máximo 5 segundos** una vez disponibles los datos validados. |
| Eficiencia de desempeño | RNF07 | Tiempos aceptables con usuarios simultáneos; cantidad y condiciones de prueba pendientes de estimar. |
| Seguridad | RNF08 | Autenticación para acceder a funciones protegidas. |
| Seguridad | RNF09 | Bloquear documentos y operaciones fuera de los permisos del rol. |
| Seguridad | RNF10 | Transmitir datos y documentos personales por conexiones cifradas y proteger su almacenamiento. |
| Seguridad | RNF11 | Impedir cambios no autorizados en documentos, puntajes y resultados. |
| Seguridad | RNF12 | Proteger registros de auditoría contra cambios no autorizados y conservarlos para consulta. |
| Fiabilidad | RNF13 | Persistir de forma consistente entre sesiones la información confirmada. |
| Fiabilidad | RNF14 | Generar copias de seguridad periódicas de base de datos y documentos. |
| Fiabilidad | RNF15 | Restaurar desde una copia y verificar la integridad después de la recuperación. |
| Fiabilidad | RNF16 | Mantener la plataforma accesible durante presentación y evaluación, salvo interrupciones programadas o fallos externos. |
| Compatibilidad | RNF17 | Funcionar en versiones recientes de los principales navegadores, sin instalación adicional. |
| Compatibilidad | RNF18 | Adaptar la interfaz a escritorio, dispositivos móviles y distintas resoluciones. |
| Mantenibilidad | RNF19 | Separar componentes y módulos con responsabilidades definidas. |
| Mantenibilidad | RNF20 | Separar presentación, lógica de negocio y persistencia mediante React, Rust con Axum y SQLx, y PostgreSQL, respectivamente. |
| Mantenibilidad | RNF21 | Permitir incorporar validación documental y servicios externos. |

**Precisiones de aplicación.** El informe fija 3 y 5 segundos para RNF05–RNF06, pero no especifica carga, volumen de datos ni entorno de medición; deben acordarse antes de una prueba concluyente. RNF07 y RNF16 tampoco establecen una cifra de concurrencia o disponibilidad. El reglamento no fija estas métricas ni tecnologías. El prototipo local no acredita aún autenticación de servidor, respaldo, restauración ni despliegue institucional.

**Controles complementarios del análisis normativo.** Mantener autorización por rol **y asignación**; conservar autor, fecha, versión, evidencia y justificación de cada cambio; calcular con precisión suficiente para que 54.99 no se convierta en 55 por redondeo. Son criterios derivados de [[Reglamento.pdf]] y se relacionan con RNF09, RNF11–RNF13 y RF11–RF13; no son identificadores RNF adicionales del informe.

### Decisiones técnicas pendientes

Medio de autenticación, firma/suscripción del acta, versión de reglas por proceso, almacenamiento, cifrado, recuperación, política de conservación, condiciones de rendimiento y descarga/exportación. Registrar acuerdos en [[04-Implementación/Decisiones técnicas]]. Estos controles no sustituyen la aprobación de autoridades ni resuelven los vacíos de [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento]].
