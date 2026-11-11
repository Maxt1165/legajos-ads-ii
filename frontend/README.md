# Legajos UNP — frontend

React + TypeScript + Vite. Conserva las pantallas, componentes y validaciones del proceso docente; la integración con backend está pendiente del modelo de datos y del contrato de API.

## Ejecutar

Node >= 22.12 y pnpm:

```sh
pnpm install
pnpm dev
```

Sin un servicio de sesión conectado se muestra el formulario de acceso con el ingreso deshabilitado. No existen cuentas de demostración, selección libre de perfiles, datos precargados ni persistencia simulada. Las antiguas claves de almacenamiento del navegador no se leen ni se migran.

## Límites de integración

- `src/auth/session.ts`: contrato de sesión de la interfaz. El adaptador futuro deberá aportar identidad y roles; no se han fijado endpoints ni estructuras de base de datos.
- `src/app/store.ts`: frontera de estado y acciones de las pantallas. Sin conexión, el estado está vacío y guardar produce un error; no se simula un guardado exitoso.
- `src/app/state.ts`: estado vacío, selectores y funciones puras de coordinación del proceso.
- `src/features/`: pantallas, tipos de vista y reglas existentes. No son un esquema definitivo de base de datos.
- `src/components/ui/`: controles en archivos individuales, con exportaciones públicas en `index.tsx`.
- `src/components/files/`: lista de adjuntos y vista previa compartida.
- `src/components/layout/`: estructura de navegación y contenido.
- `src/app/WorkspaceApp.tsx`, `workspaceActions.ts` y `useWorkspaceNavigation.ts`: composición de pantallas, acciones y navegación, respectivamente.
- `src/lib/`: clases, búsqueda, iniciales, fechas, números y suma de puntajes.
- `src/index.css`: entrada única de los estilos, respetando el orden de capas de Tailwind.

Se conservan los catálogos de ítems, etiquetas y máximos del reglamento como reglas de interfaz. No se precarga una tabla vigente ni una convocatoria. Las asignaciones de comisión deben recibirse explícitamente; no se generan a partir del departamento de una cuenta. Los plazos de observación se ingresan expresamente, sin calendario ficticio.

Los datos sintéticos de `tests/fixtures/` se usan exclusivamente para comprobar reglas e historial. Ningún módulo de `src` los importa y no se incluyen en el bundle de producción. Las pruebas de login simulado, migración de demos y el HTML de prototipo eliminado se retiraron junto con esas funciones; se conservan las pruebas de negocio y se comprueban los estados vacíos.

## Verificar

```sh
pnpm run build
pnpm run lint
pnpm test
```

Las pruebas de componentes usan Vite y React ya instalados para comprobar semántica accesible, acceso desconectado y administración vacía, sin dependencias adicionales.

Las notas anteriores de Obsidian describen entregas históricas con simulación. El estado actual está documentado en `docs/Legajos_KBase/07-Implementación/Limpieza del frontend.md`.
