# Tablero de tareas

## Pendientes normativos

- [ ] Confirmar procedencia oficial y vigencia de [[Reglamento.pdf]] y modificaciones posteriores.
- [ ] Resolver relación entre plazos de informe: arts. 11.b y 13.f (DN-01).
- [ ] Validar reclamaciones, cómputo de días y efecto de subsanación en sesión (DN-02 a DN-05).
- [ ] Validar relación entre ratificación previa y promoción propuesta durante ratificación (DN-06).
- [ ] Resolver intervalos, acumulación y escalas incompletas de puntuación.
- [ ] Precisar fecha de corte de elegibilidad, empates y evidencia de plaza/financiamiento/registro MEF.

Registro completo: [[01-Contexto/Normativa del proceso#Dudas e inconsistencias del reglamento]].

## Pendientes de análisis y diseño

- [ ] Validar trazabilidad del catálogo RF01–RF19 del informe con [[02-Análisis/Requisitos/Catálogo de requisitos#Requisitos derivados del reglamento|RDN-01 a RDN-18]].
- [ ] Acordar alcance de comisiones, plazas, aprobaciones, reclamaciones e impugnaciones.
- [x] Confirmar CU10 como consulta personal según flujo del equipo del 15/10/2026.
- [x] Contrastar RF15 del informe como consulta y ubicar el mínimo de 55 sin redondeo en RF13/CU07; publicación permanece separada.
- [ ] Definir casos de uso prioritarios y vincular colaboración/secuencia por caso.
- [ ] Revisar diagrama de clases con [[02-Análisis/Entidades del dominio]].
- [ ] Definir permisos por actor y asignación.
- [ ] Diseñar pantallas y relacionarlas con requisitos.
- [ ] Aprobar calendario, precisión numérica y criterios de calidad.
- [ ] Validar [[02-Análisis/Requisitos/Trazabilidad y validación#Escenarios de validación normativa]] con el equipo.

## Documentación completada desde el PDF

- [x] Revisar las diez páginas, artículos 1-22, transitorias, tabla y notas al pie.
- [x] Actualizar referencia de resoluciones de portada y ficha de fuente.
- [x] Corregir distribución de puntajes de las notas iniciales.
- [x] Desglosar once rubros, topes, condiciones y acreditaciones.
- [x] Documentar actores, proceso, plazos y documentos.
- [x] Registrar reglas de negocio, dudas, requisitos derivados y trazabilidad.
- [x] Vincular glosario, entidades, estados y escenarios de validación.

Completar documentación no implica cierre de interpretación, aprobación institucional ni implementación.

## Próxima reunión

- Fecha: por acordar.
- Agenda sugerida: dudas que bloquean cálculo, alcance funcional y correspondencia RF/CU.
- Registrar acuerdos en [[01-Contexto/Registro de decisiones]].

## Interfaces CU06, CU08, CU09 y CU10

- [x] Documentar especificaciones individuales y mensajes BCE aportados por el equipo.
- [x] Construir prototipos locales con identidad visual y catálogo compartidos.
- [ ] Integrar con backend, autenticación, permisos y evidencias institucionales cuando se cierre su alcance.

Véanse [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]] y [[04-Implementación/Interfaces/Validación de interfaces#Validación CU06 a CU10]].

## Revisión de coherencia del 15/10/2026

- [x] Contrastar CU06/08/09/10, mensajes BCE, requisitos y fases con las interfaces.
- [x] Corregir redondeo por ítem, selección filtrada y edición tras cierre.
- [x] Añadir guardas de antecedentes/recomendación vigentes sin borrar registros previos.
- [x] Actualizar trazabilidad y diferenciar funciones implementadas de pendientes del proceso completo.

Evidencia: [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]].

## Frontend integrado — 15/10/2026

- [x] Navegación por tareas con Inicio y menús por perfil, conservando Identidad visual.
- [x] Datos mock compartidos: legajo, revisión, subsanación, puntuación, cierre, recomendación, informe y publicación.
- [x] Escenarios precargados, archivos simulados, descarga de informes y herramientas de restablecimiento.
- [x] Contrato y proveedor de sesión preparados para el login: [[04-Implementación/Preparación de autenticación]].
- [x] Build, lint, 33 pruebas y recorridos de navegador: [[04-Implementación/Frontend funcional con datos simulados]].
- [ ] Integrar autenticación real y autorización de API al iniciar el backend.
- [ ] Definir calendario institucional, reglas pendientes, firma y circuito de órganos competentes.

## CU00, diagramas e informe — 15/10/2026

- [x] Integrar inicio/cierre de sesión y Recuérdame como interfaz simulada.
- [x] Agregar CU00 al informe y a los tres diagramas aplicables.
- [x] Consolidar colaboración (11 páginas) y secuencia (14 páginas), ordenadas.
- [x] Agregar CU10 al diagrama general y alinear títulos de CU12/CU13 en el informe.
- [x] Actualizar catálogo RF01–RF19 y referencias de la bóveda a los archivos actuales.
- [ ] Exportar CU00_colaboracion.svg y CU00_secuencia.svg a docs/assets y activar su inclusión en el .typ.
- [ ] Reexportar DiagramaCasosUso.svg y regenerar el PDF después de revisar las figuras.
- [ ] Revisar visualmente CU00 en Draw.io y el login en navegador, incluidos teclado y móvil.
- [ ] Implementar autenticación/autorización real cuando se aborde el backend.

La comprobación RF13 del mínimo está incluida en CU07; sigue pendiente validar las reglas e interpretaciones normativas del equipo. El catálogo del .typ ya define RF15 como consulta, no publicación. Véase [[05-Entregables/Sincronización del informe y CU00]].
