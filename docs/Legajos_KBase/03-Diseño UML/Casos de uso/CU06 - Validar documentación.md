---
tipo: caso-de-uso
estado: documentado-con-prototipo-local
actor-principal: Comité evaluador
requisitos: [RF09, RF10, RDN-06, RDN-08, RDN-09]
---
# CU06 - Validar documentación

## Objetivo y alcance

Verificar autenticidad y pertinencia de un documento del legajo y registrar aprobación, rechazo u observación con justificación. El flujo y sus 22 mensajes proceden de la especificación del equipo del 15/10/2026. La validación documental no asigna por sí misma un puntaje ni decide ratificación.

## Actor principal y precondiciones

Comité evaluador. En el sistema definitivo debe estar autorizado y asignado al expediente; el docente, su legajo y el documento deben existir. La revisión documental debe estar abierta; un expediente con evaluación concluida solo se consulta en este prototipo. El prototipo usa docentes y evidencias ficticios con almacenamiento en el navegador, sin autenticación real.

## Flujo principal

1. Comité busca docente por nombre, código o departamento; el sistema consulta y muestra coincidencias (mensajes 1-5).
2. Selecciona docente; el sistema obtiene y muestra legajo (6-10).
3. Selecciona documento; el sistema obtiene y presenta sus datos (11-15).
4. Revisa el documento y registra veredicto con justificación (16-17).
5. El sistema registra validación, actualiza estado documental y confirma la operación (18-22).

## Alternativas y errores

- Búsqueda sin resultados: mostrar estado vacío y permitir limpiar búsqueda/facultad.
- Sin documentos para un estado: ocultar documento/formulario activos, mostrar vacío y permitir cambiar filtro. Si el filtro contiene otros documentos, seleccionar uno visible y reiniciar el formulario.
- Veredicto o justificación vacíos: impedir registro, mostrar error asociado y enfocar el campo.
- Nueva revisión del mismo documento mientras la etapa esté abierta: añadir un registro al historial y mostrar la última decisión, conservando antecedentes.
- Guardado local no disponible: advertir que el registro solo permanece durante la sesión.
- Omisión subsanable: registrar observación. La gestión completa de notificación, calendario y plazo de tres días hábiles pertenece al flujo de subsanación; no se presume implementada aquí.

## Poscondiciones y reglas

Se vinculan documento, veredicto, justificación y fecha/hora. Estado y validación se actualizan en la misma operación local. Aprobar una evidencia no equivale a declarar auténtico un documento mediante un servicio externo.

Sustento: arts. 13.d-e, 14 y 15; [[01-Contexto/Normativa del proceso#Reglas de negocio]] RN-17, RN-19 y RN-20; [[01-Contexto/Tabla_de_Calificaciones#Tabla de calificaciones]]. La representación ficticia del documento no sustituye un visor de archivos de un backend.

## Participantes BCE

| Tipo | Participantes |
| --- | --- |
| Boundary | BuscarDocente, ConsultarLegajo, ValidarDocumento |
| Control | ControlConsultaLegajo, ControlValidacionDocumento |
| Entity | Docente, Legajo, Documento, ValidacionDocumento |

Los controles describen responsabilidades de análisis. La separación en servicios o controladores de backend no está implementada por el prototipo React.

## Comunicación recibida

```mermaid
flowchart TB
    A["Comité evaluador"]
    subgraph B["BOUNDARY"]
        direction LR
        B1["«boundary»<br/>BuscarDocente"]
        B2["«boundary»<br/>ConsultarLegajo"]
        B3["«boundary»<br/>ValidarDocumento"]
    end
    subgraph C["CONTROL"]
        direction LR
        C1["«control»<br/>ControlConsultaLegajo"]
        C2["«control»<br/>ControlValidacionDocumento"]
    end
    subgraph E["ENTITY"]
        direction LR
        E1["«entity»<br/>Docente"]
        E2["«entity»<br/>Legajo"]
        E3["«entity»<br/>Documento"]
        E4["«entity»<br/>ValidacionDocumento"]
    end
    A -->|"1: buscarDocente()"| B1
    B1 -->|"2: consultarDocente()"| C1
    C1 -->|"3: buscarDocente()"| E1
    E1 -.->|"4: datosDocente"| C1
    C1 -->|"5: mostrarDocente()"| B1
    A -->|"6: seleccionarDocente()"| B1
    B1 -->|"7: abrirLegajo()"| C1
    C1 -->|"8: obtenerLegajo()"| E2
    E2 -.->|"9: datosLegajo"| C1
    C1 -->|"10: mostrarLegajo()"| B2
    A -->|"11: seleccionarDocumento()"| B2
    B2 -->|"12: solicitarDocumento()"| C1
    C1 -->|"13: obtenerDocumento()"| E3
    E3 -.->|"14: datosDocumento"| C1
    C1 -->|"15: mostrarDocumento()"| B3
    A -->|"16: registrarVeredicto()"| B3
    B3 -->|"17: enviarValidacion()"| C2
    C2 -->|"18: registrarValidacion()"| E4
    E4 -.->|"19: confirmacionRegistro"| C2
    C2 -->|"20: actualizarEstado()"| E3
    E3 -.->|"21: confirmacionActualizacion"| C2
    C2 -->|"22: mostrarConfirmacion()"| B3
```

## Secuencia equivalente

```mermaid
sequenceDiagram
    actor A as Comité evaluador
    box Boundary
        participant B1 as BuscarDocente
        participant B2 as ConsultarLegajo
        participant B3 as ValidarDocumento
    end
    box Control
        participant C1 as ControlConsultaLegajo
        participant C2 as ControlValidacionDocumento
    end
    box Entity
        participant E1 as Docente
        participant E2 as Legajo
        participant E3 as Documento
        participant E4 as ValidacionDocumento
    end
    A->>B1: 1: buscarDocente()
    B1->>C1: 2: consultarDocente()
    C1->>E1: 3: buscarDocente()
    E1-->>C1: 4: datosDocente
    C1->>B1: 5: mostrarDocente()
    A->>B1: 6: seleccionarDocente()
    B1->>C1: 7: abrirLegajo()
    C1->>E2: 8: obtenerLegajo()
    E2-->>C1: 9: datosLegajo
    C1->>B2: 10: mostrarLegajo()
    A->>B2: 11: seleccionarDocumento()
    B2->>C1: 12: solicitarDocumento()
    C1->>E3: 13: obtenerDocumento()
    E3-->>C1: 14: datosDocumento
    C1->>B3: 15: mostrarDocumento()
    A->>B3: 16: registrarVeredicto()
    B3->>C2: 17: enviarValidacion()
    C2->>E4: 18: registrarValidacion()
    E4-->>C2: 19: confirmacionRegistro
    C2->>E3: 20: actualizarEstado()
    E3-->>C2: 21: confirmacionActualizacion
    C2->>B3: 22: mostrarConfirmacion()
```

Fuentes editables: [[03-Diseño UML/Archivos/CU06-comunicacion.mmd]] y [[03-Diseño UML/Archivos/CU06-secuencia.mmd]]. El esquema Mermaid conserva participantes y mensajes del equipo; para una entrega con iconografía Rational Rose, aplicar [[03-Diseño UML/Notación de comunicación]].

## Interfaz y validación

Ruta: `/#/validar-documentacion`. Implementación: `frontend/src/features/evaluation/DocumentReview.tsx`, componentes DocumentReview, DocumentPreview y VerdictForm; búsqueda compartida en `shared.tsx`. Tokens y componentes de [[04-Implementación/Interfaces/Identidad visual#Identidad visual]].

Recorrido verificable: seleccionar Elena (revisión abierta), elegir ponencia, registrar observación y filtrar observados/pendientes. Un filtro vacío no debe dejar activo el formulario. Seleccionar Luis muestra validaciones de lectura. CU10 corresponde a Ana y no debe mostrar observaciones de Elena. Cambiar docente no traslada documento ni formulario de otro legajo.

Véanse [[04-Implementación/Interfaces/Índice de interfaces#Interfaces CU06 a CU10]] y [[02-Análisis/Requisitos/Trazabilidad y validación#Matriz de trazabilidad]].

Revisión de fases y cobertura: [[04-Implementación/Interfaces/Validación de interfaces#Revisión de coherencia CU06 a CU10]]. El bloqueo posterior al cierre es un control de producto derivado de la secuencia de etapas; no implementa ni decide un procedimiento de reapertura.
