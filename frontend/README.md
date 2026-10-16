# Legajos UNP — frontend

Aplicación React 19 + TypeScript + Vite con datos ficticios para recorrer el proceso docente completo. Conserva los tokens visuales del proyecto y su catálogo de identidad visual.

## Ejecutar

Requiere Node >= 22.12 y pnpm (también se pueden ejecutar los scripts con npm).

```sh
pnpm install
pnpm dev
```

Abrir la dirección local que indique Vite. Sin sesión activa aparece **Iniciar sesión**; al ingresar se abre `/#/inicio` con el rol de la cuenta. Se conserva el selector **Perfil de trabajo** en la barra superior.

Credenciales de interfaz: contraseña `Legajos2026!`; correos `atorres@unp.edu.pe` (Docente), `comision.informatica@unp.edu.pe` (Comisión) y `legajos@unp.edu.pe` (Administrador). «Recuérdame» conserva la sesión entre visitas; «Cerrar sesión» vuelve al formulario. Es un flujo simulado sin backend. Véase [CU_00](../docs/Login/CU_00-Iniciar-sesion.md).

## Escenarios

- **Diego Castillo:** preparar, editar y presentar un legajo con evidencias de muestra.
- **Elena García:** responder una observación y enviar la versión corregida.
- **Comisión de Ingeniería de Sistemas:** revisar los documentos presentados, valorar/calcular/ajustar, registrar clase y entrevista, cerrar con acta, recomendar, generar informe y publicar resultados.
- **Ana Torres:** consultar resultados publicados, desglose y un informe ya generado.
- **Luis Mendoza:** consultar los resultados de otro docente.
- **Administración:** gestionar usuarios y ámbitos, versiones de tabla y convocatorias.

Los méritos incluyen evidencias precargadas. Se pueden adjuntar archivos PDF, PNG o JPG de hasta 2 MB. Los cambios se comparten entre perfiles y persisten en este navegador. La interfaz utiliza nombres de tareas y no muestra avisos sobre el origen de los datos.

## Estructura

- `src/app/navigation.ts`: rutas por tareas, menús y alias anteriores.
- `src/app/demo.ts` y `useDemoStore.ts`: datos iniciales y transacciones compartidas en `legajos-demo-v2`.
- `src/auth/`: formulario de acceso, sesión simulada, persistencia opcional y cierre de sesión; adaptador preparado para incorporar el backend posteriormente.
- `src/features/records/`: legajo, presentación, seguimiento, correcciones y calificación.
- `src/features/records/scoring.ts`: criterios, unidades, topes, exclusiones y bonificaciones.
- `src/features/evaluation/`: validación documental, recomendaciones e informes.
- `src/features/admin/`: usuarios, convocatorias, tablas y resultados personales.
- `src/components/ui/` y `src/styles/`: identidad visual compartida.

Los datos anteriores de los prototipos v1 se conservan en sus claves, separados de la demo integrada. No hay backend ni autenticación real. Las guardas de perfil del cliente deben replicarse con autorización segura en el servidor al integrar la API.

## Verificar

```sh
pnpm run build
pnpm run lint
pnpm test
```

La suite ejecuta 34 pruebas de modelos e integración. La nota de Obsidian documenta además el recorrido verificado en navegador y los límites de simulación.

## Documentación en Obsidian

- `docs/Legajos_KBase/07-Implementación/Frontend funcional con datos simulados.md`
- `docs/Legajos_KBase/07-Implementación/Preparación de autenticación.md`
- `docs/Legajos_KBase/06-Interfaces/Índice de interfaces.md`
- `docs/Legajos_KBase/06-Interfaces/Identidad visual.md`
