---
tipo: decision-tecnica
estado: interfaz-login-integrada-sin-backend
fecha: 2026-10-15
tags: [frontend, autenticacion, sesion, mock, CU00]
---
# Preparación de autenticación

CU00 ya incorpora formulario React + Tailwind + CSS y cierre de sesión. El usuario confirmó alcance de interfaz; backend para después. Sin sesión válida, SessionProvider presenta Login.tsx sin elegir una cuenta automáticamente. Se conserva Perfil de trabajo una vez dentro.

Especificación: [[05-Diseño UML/Casos de uso/CU00 - Iniciar sesión]].

## Contrato y comportamiento

SessionGateway en `frontend/src/auth/session.ts` define `mode`, `restore()`, `switchAccount(session)`, `signIn(email, password, accounts, remember)` y `signOut()`. Session contiene accountId y role. El contexto expone cuenta, rol, modo, cambio de perfil y cierre.

El proveedor usa `resolveSession(session, accounts, false)`: sesión inexistente, cuenta inactiva, cuenta sin roles o rol no asignado no conceden acceso. El fallback opcional de la función auxiliar se conserva por compatibilidad, pero el proveedor no lo activa.

- Correo normalizado y campos requeridos con validación, errores asociados y foco.
- Contraseña compartida de interfaz: `Legajos2026!`.
- Cuentas representativas: `atorres@unp.edu.pe`, `comision.informatica@unp.edu.pe` y `legajos@unp.edu.pe`.
- Cuenta existente, activa y con roles; el primero abre `/#/inicio` con su menú.
- Sin Recuérdame se usa sessionStorage; con Recuérdame, localStorage. Clave: `legajos-login-session-v1`. Solo guarda ID y rol, nunca la contraseña.
- Cerrar sesión elimina ambos registros y presenta el formulario en `/#/login`.
- Recuperación: indicación de contactar con administración, sin envío de correo ni cambio de contraseña.

La clave antigua `legajos-demo-session-v1` no concede acceso. Esto no es autenticación segura.

## Integración posterior

1. Implementar el adaptador de servidor con restauración, acceso y cierre según API.
2. Obtener identidad y roles del servidor y retirar selección libre de perfiles.
3. Sustituir repositorios locales por servicios de legajos, documentos, evaluación y administración.
4. Aplicar autorización por identidad, rol, departamento, docente, convocatoria y etapa en cada endpoint.
5. Definir política de sesión y recuperación de contraseña.

No hay transporte HTTP, tokens/cookies de servidor, registro de credenciales ni backend implementado. `backend/` contiene un marcador para Rust.

## Comprobaciones

En esta conversación pasaron build, lint y 42 pruebas del frontend. Las dos nuevas en `frontend/tests/login-session.test.ts` verifican acceso por rol, credenciales inválidas, cuentas sin permisos, persistencia, restauración, cambio de perfil y cierre sin guardar contraseñas. No se hizo una inspección visual nueva en navegador del login.

Relacionados: [[07-Implementación/Frontend funcional con datos simulados]] · [[09-Entregables/Sincronización del informe y CU00]].
