---
tipo: caso-de-uso
estado: interfaz-simulada-implementada
fecha: 2026-10-15
actores: [Docente, Comisión de Evaluación, Administrador]
requisitos: [RNF08]
tags: [CU00, login, sesion]
---
# CU00 - Iniciar sesión

## Objetivo y alcance

Abrir el espacio de trabajo correspondiente al rol de una cuenta activa. La implementación actual es de interfaz, sin backend, conforme a la indicación del usuario. No se crea ni renumera un RF; se vincula con RNF08 del informe.

Actores: Docente, Comisión de Evaluación y Administrador. Precondiciones: cuenta registrada, activa y con roles; sin sesión válida. Disparador: abrir la aplicación.

## Curso normal

1. El sistema muestra correo, contraseña, Recuérdame, Ingresar y ayuda de recuperación.
2. El usuario completa las credenciales y opcionalmente marca Recuérdame.
3. El formulario valida campos completos y formato de correo.
4. El control busca la cuenta, comprueba contraseña, estado y roles.
5. Crea la sesión y abre `/#/inicio`: Mi espacio para Docente, Evaluación docente para Comisión y Administración para Administrador.

Postcondición de éxito: sesión activa y menú según el rol. Ante fallo, permanece el formulario sin una sesión nueva.

## Alternativas

- A1: contraseña incorrecta.
- A2: usuario no encontrado.
- A3: campos incompletos o correo inválido; se señala y enfoca el campo antes de autenticar.
- A4: cuenta inactiva o sin roles; no accede al espacio de trabajo.
- A5: error de servicio o persistencia; se informa y permite reintentar.
- Recuperación: se muestra una indicación de contacto con administración; no se envían correos.
- Cerrar sesión elimina los registros persistidos y vuelve al formulario.

## Artefactos

- Informe: `docs/InformeADS_II_Entrega_02.typ`, sección CU_00.
- Colaboración y secuencia: primera página de cada documento consolidado; véase [[03-Diseño UML/Índice de diagramas]]. Participantes: actor Usuario, FormularioInicioSesion (boundary), ControlAutenticacion (control), Usuario y Sesion (entity).
- Interfaz: `frontend/src/auth/Login.tsx`, `SessionProvider.tsx`, `session.ts` y `frontend/src/styles/login.css`.
- Especificación complementaria: `docs/Login/CU_00-Iniciar-sesion.md`.
- Guía original: `docs/Login/iniciarSesion.txt` y sus HTML/CSS/JS. Corresponden a un restaurante y se conservan como referencia; actores, identidad y destinos se adaptaron a Legajos.

Credenciales y pruebas: [[04-Implementación/Preparación de autenticación]]. Exportaciones pendientes: [[05-Entregables/Sincronización del informe y CU00]].
