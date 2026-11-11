---
tipo: registro-de-cambios
fecha: 2026-10-15
estado: editables-actualizados-exportacion-pendiente
tags: [entrega, typst, CU00, diagramas, trazabilidad]
---
# Sincronización del informe y CU00

## Fuentes del registro

Basado en los mensajes disponibles de esta conversación y los archivos locales. No presupone memoria de otras conversaciones. Las notas normativas conservan sus fuentes y dudas; esta revisión no certifica vigencia ni validación institucional.

## Cambios realizados

| Artefacto | Cambio |
| --- | --- |
| Diagrama general | CU00 asociado con los tres roles; CU10 «Consultar detalle de evaluación» asociado con Docente |
| Colaboración y secuencia | Tres documentos consolidados en dos, ordenados y con CU00 primero; 11 y 14 páginas |
| Frontend | Login React + Tailwind + CSS, validación, acceso simulado por rol, Recuérdame, ayuda de recuperación y cierre de sesión |
| Informe `.typ` | CU_00 antes de CU_01, descripción del acceso y figuras preparadas para exportación |
| CU_12 | «Administrar usuarios y roles» en título y ambas leyendas del informe |
| CU_13 | «Configurar Tabla de Calificaciones» en título y ambas leyendas del informe |
| CU_10 | Se conserva el título del informe y se actualiza el comentario sobre su incorporación al editable |
| Bóveda | Índices reales, catálogo CU00–CU14 y RF01–RF19, sesión, trazabilidad, decisiones y pendientes |

Se preservaron los modelos de las 23 páginas originales. La consolidación no añadió editables CU11–CU14: sus SVG existen en `docs/assets/` y se incluyen en el informe. `docs/Login/iniciarSesion.txt` y los recursos de restaurante se conservaron como guía original.

## Información desactualizada corregida

- Login pendiente y acceso automático: ahora hay formulario y sesión explícita.
- Clave de perfil antigua: se usa `legajos-login-session-v1` con persistencia opcional y sin contraseña.
- Índice UML con archivos inexistentes en `Archivos/`: se reemplaza por rutas reales de `docs/Diagramas/`.
- RF15 como publicación: el `.typ` lo define como consulta según permisos. Publicación permanece distinta, relacionada con RDN-14.
- CU10 con título histórico ambiguo: su nota conserva el nombre de archivo para mantener enlaces, con título vigente «Consultar detalle de evaluación»; CU11 conserva «Consultar resultados de evaluación».
- Entregables totalmente pendientes: se distingue existencia de archivos, revisión, exportación y aprobación.

Las notas de prototipos y pruebas de navegador anteriores permanecen como antecedentes, sin atribuir sus recorridos a CU00.

## Exportación pendiente del usuario

1. Revisar CU00 en Draw.io, especialmente símbolos BCE y legibilidad.
2. Exportar la primera página de `docs/Diagramas/Diagramas_Colaboracion.drawio` a `docs/assets/CU00_colaboracion.svg`.
3. Exportar la primera página de `docs/Diagramas/Diagramas_Secuencia.drawio` a `docs/assets/CU00_secuencia.svg`.
4. Cambiar `diagramas-cu00-exportados` de `false` a `true` en el `.typ`. Mientras sea `false`, las figuras muestran marcadores sin leer SVG inexistentes.
5. Reexportar `docs/Diagramas/DiagramaCasosUso.drawio` a `docs/assets/DiagramaCasosUso.svg` para incluir CU00 y CU10.
6. Revisar los textos internos de las imágenes existentes de CU12/CU13 y regenerar `docs/InformeADS_II_Entrega_02.pdf`.

No se exportaron SVG ni se regeneró el PDF, conforme a la indicación del usuario. Los archivos visuales existentes pueden reflejar el estado anterior.

## Validación y límites

- En esta conversación: build y lint correctos; 42 pruebas de frontend correctas, incluidas dos nuevas de acceso y persistencia.
- Consolidación contrastada con Git: 23 modelos gráficos originales conservados, con IDs de página únicos.
- XML de los diagramas validado; títulos contrastados por código entre informe y diagrama general.
- SVG de CU00 pendientes expresamente, con inclusión condicional.
- No se encontró ejecutable `typst`: no se declara compilado ni revisado visualmente el informe actualizado.
- Sin inspección visual nueva en navegador del login. Sin backend ni autenticación segura de servidor.

Relacionados: [[03-Diseño UML/Índice de diagramas]] · [[03-Diseño UML/Casos de uso/CU00 - Iniciar sesión]] · [[02-Análisis/Requisitos/Catálogo de requisitos#Índice de requisitos]] · [[04-Implementación/Preparación de autenticación]] · [[01-Contexto/Tablero de tareas]].
