---
tipo: decision-tecnica
estado: preparado-para-integracion
fecha: 2026-10-15
tags: [frontend, autenticacion, sesion, mock]
---
# Preparación de autenticación

El frontend actual funciona sin login real, con un selector **Perfil de trabajo**. El acceso está centralizado para incorporar el login posteriormente sin repetir selectores ni lecturas de identidad en cada pantalla.

## Contrato de sesión

`frontend/src/auth/session.ts` define:

```ts
type Session = { accountId: string; role: Role }
interface SessionGateway {
  readonly mode: 'demo' | 'server'
  restore(): Promise<Session | null>
  switchAccount(session: Session): Promise<void>
}
```

`demoSessionGateway` restaura y guarda únicamente el perfil simulado, sin contraseñas ni tokens. `SessionProvider.tsx` recibe el adaptador por prop; el valor por defecto es la demo. `context.ts` expone `useSession()` con cuenta, rol, indicador de modo y cambio de perfil. El contexto está separado del componente para conservar su identidad durante la recarga de desarrollo.

En modo demo se puede elegir una cuenta activa y uno de sus roles. Si el perfil ya no es válido, se selecciona una cuenta activa disponible. **En modo servidor no hay selección automática de cuenta ni rol**: una sesión inexistente, inactiva o con un rol no asignado no entra al espacio de trabajo. La interfaz de cambio de perfil se oculta y la acción de cambio de cuenta de demo se deshabilita.

## Integración prevista del login

1. Implementar un `SessionGateway` con `mode: 'server'` que consulte la sesión validada por la API. El proveedor ya contempla carga, error y ausencia de sesión.
2. Sustituir el aviso de ausencia de sesión por la pantalla de login y añadir el cierre de sesión real según el contrato de la API. No hay formulario de credenciales ficticias que deba conservarse.
3. Proporcionar las cuentas/roles devueltos por el servidor en lugar de `state.administration.users` y pasar el adaptador al `SessionProvider` de `App.tsx`.
4. Sustituir `useDemoStore` por repositorios/API para legajos, documentos, evaluación y administración. Los modelos y vistas quedan separados del almacenamiento local.
5. Aplicar en cada endpoint permisos por identidad, rol, departamento, docente, convocatoria y etapa. Las comprobaciones de `canAccess`, `canEvaluate`, vínculo personal y estado del proceso en el frontend son ayudas de navegación, no controles seguros por sí solos.
6. Retirar el selector de demo y las herramientas de generar/restablecer datos al activar el entorno institucional. No almacenar credenciales de producción en las claves de demostración.

El proveedor de sesión prepara el punto de conexión del login; no incluye todavía transporte HTTP, gestión de tokens/cookies, recuperación de contraseña, registro de credenciales ni autorización de servidor. Esas decisiones deben acordarse con el backend.

## Comprobaciones incluidas

Las pruebas verifican que el perfil docente no puede convertirse en administrador mediante un rol no asignado y que una sesión nula de servidor no obtiene la cuenta por defecto de demo. Las rutas directas sin permiso muestran un estado de acceso restringido. La comisión filtra por departamento y el portal docente usa su vínculo de cuenta.

Véase [[07-Implementación/Frontend funcional con datos simulados]] para el mapa de funciones y los escenarios de prueba.

Actualización de presentación y nombres institucionales: [[07-Implementación/Ajustes de interfaz y nomenclatura UNP]]. La denominación de los adaptadores internos no se muestra en la interfaz.
