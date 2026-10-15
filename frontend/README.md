# Legajos UNP · Frontend

CU11–CU14 se integran en `src/features/admin/`, con las rutas `/#/consultar-resultados`, `/#/usuarios`, `/#/tabla-calificaciones` y `/#/procesos`; `/#/actividad` consulta el historial. Usa **Perfil de trabajo** para recorrer docente, comisión y administración. Es un selector local, no un inicio de sesión seguro. Las cuentas y configuración se conservan en `legajos-administracion-v1`.

La [revisión funcional y de fidelidad al reglamento](../docs/Legajos_KBase/06-Interfaces/Integraci%C3%B3n%20CU11%20a%20CU14%20y%20revisi%C3%B3n%20funcional.md) documenta la correspondencia con el HTML BCE, las correcciones del informe y las brechas RF01–RF19. Configurar criterios todavía no implementa un motor automático de puntuación. Los módulos anteriores y sus datos se conservan.

Interfaces React + TypeScript + Tailwind + Vite para CU01–CU14. Respetan la identidad visual de la bóveda y utilizan datos ficticios con persistencia local en el navegador. La implementación inicial de CU06/CU08/CU09/CU10 se conserva.

## Ejecución

pnpm 11.25.0 está fijado en `package.json`. Para este desarrollo se instaló Node 24.19.0. Si la terminal ya estaba abierta antes de la instalación de pnpm, recarga su configuración con `source ~/.bashrc`.

Desde esta carpeta:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Pantallas

Se incorporan CU01–CU05 y CU07 en `src/features/records/`, conservando los módulos anteriores. Véase [correspondencia con los diagramas y alcance](../docs/Legajos_KBase/06-Interfaces/Interfaces%20CU01%20a%20CU05%20y%20CU07.md).

| Ruta nueva | Función |
| --- | --- |
| `/#/registrar-legajo` | CU01: registrar/editar méritos, adjuntar archivos y navegar por rubros |
| `/#/presentar-legajo` | CU02: comprobar evidencia y confirmar presentación |
| `/#/estado-legajo` | CU03: consultar estado y observaciones |
| `/#/subsanar-observaciones` | CU04: preparar correcciones y enviar dentro del plazo comunicado |
| `/#/consultar-legajos` | CU05: buscar y consultar legajos asignados |
| `/#/calificar-legajo` | CU07: ajustes justificados, clase magistral y entrevista |

Las pantallas nuevas conservan datos y archivos localmente con claves separadas. CU07 permite calificar a Elena y comparte sus puntajes con las vistas existentes. No añade backend ni autenticación. CU04 informa cuando no hay observaciones o falta el vencimiento comunicado; no calcula un calendario institucional no definido. El alcance detallado del bloque anterior y las muestras originales se mantienen para CU06/CU08–CU10.

| Ruta | Función |
| --- | --- |
| `/#/validar-documentacion` | CU06: buscar docente, revisar evidencia y registrar veredicto justificado |
| `/#/recomendaciones` | CU08: verificar evaluación y emitir recomendación |
| `/#/informes` | CU09: configurar, registrar y consultar informes; exportación HTML |
| `/#/mi-evaluacion` | CU10: consultar puntajes, ítems y observaciones del propio legajo |
| `/#/sistema-visual` | Catálogo de componentes compartidos |

CU10 es consulta personal. Publicar resultados es una capacidad separada.

## Verificación

```bash
pnpm run build
pnpm run lint
pnpm test
```

Los scripts build y lint son los mismos que pueden ejecutarse con npm. Las pruebas del modelo usan `node:test`, sin dependencias adicionales.

## Organización

- `src/App.tsx`: navegación y estado del espacio de trabajo.
- `src/features/evaluation/DocumentReview.tsx`: CU06, revisión documental.
- `src/features/evaluation/Recommendations.tsx`: CU08, recomendaciones.
- `src/features/evaluation/Reports.tsx`: CU09, informes y vista previa.
- `src/features/evaluation/EvaluationResults.tsx`: CU10, consulta personal.
- `src/features/evaluation/shared.tsx`: búsqueda, resumen del docente y tablas reutilizadas.
- `src/features/evaluation/mockData.ts`: personas, evidencia y calificaciones precargadas.
- `src/features/evaluation/model.ts`: tipos, reglas compartidas, recuperación local, totales y serialización del informe.
- `src/ComponentCatalog.tsx`: catálogo accesible desde App.
- `src/components/ui/index.tsx`: componentes reutilizables y accesibles.
- `src/styles/tokens.css`: fuente única de paleta, espaciado y tipografía.
- `src/styles/components.css`: componentes compartidos.
- `src/styles/workbench.css`: composición adaptable de las pantallas.

## Alcance de la demostración

Los registros se guardan con la clave `legajos-evaluacion-demo-v1`. Ana tiene evaluación finalizada con 77.1 puntos; Luis, 50 puntos; Elena tiene evaluación en curso. Los informes conservan una instantánea de los datos al generarse. La vista docente corresponde a Ana y permite lectura.

La representación de los documentos es una muestra HTML. No se implementan backend, autenticación, validación institucional de autenticidad, carga real de archivos ni cálculo de CU07. Los datos locales no constituyen expedientes oficiales ni controles de autorización. La descarga HTML está implementada; durante la verificación el navegador denegó el permiso de descarga, por lo que ese paso no se verificó de extremo a extremo.

## Documentación del equipo

- [Identidad visual](../docs/Legajos_KBase/06-Interfaces/Identidad%20visual.md).
- [Interfaces y correspondencia BCE](../docs/Legajos_KBase/06-Interfaces/Interfaces%20CU06%20a%20CU10.md).
- [Validaciones y límites](../docs/Legajos_KBase/06-Interfaces/Validaci%C3%B3n%20CU06%20a%20CU10.md).
- [Casos de uso](../docs/Legajos_KBase/05-Dise%C3%B1o%20UML/Casos%20de%20uso/Casos%20de%20uso%20by%20MaxAl.md).

La revisión de coherencia del 15/10/2026 añade cierre documental, selección ligada al filtro, total sin redondeo por ítem y guardas de vigencia para informes. Elena es la muestra de revisión abierta; Ana/Luis tienen evaluación concluida. Ver [Revisión de coherencia](../docs/Legajos_KBase/06-Interfaces/Revisi%C3%B3n%20de%20coherencia%20CU06%20a%20CU10.md).

## Colaboración con Git

Cada caso de uso tiene su propio módulo. Modificar la pantalla correspondiente y reutilizar `shared.tsx`, `presentation.ts`, `types.ts` y los componentes comunes; los datos precargados se editan en `mockData.ts`. Mantener las reglas del proceso en `model.ts`. Así se reduce la necesidad de tocar archivos compartidos al trabajar en pantallas distintas.

El estado de ventanas de Obsidian, sus cachés, bloqueos de LibreOffice y temporales de editores quedan fuera de Git. Los ajustes compartidos de la bóveda siguen versionados. `.gitattributes` normaliza los finales de línea y trata PDF e imágenes como binarios. No se aplican estrategias que oculten conflictos o descarten automáticamente cambios de compañeros.

Usar el lockfile de pnpm existente; `node_modules` y `dist` se ignoran. Antes de publicar, actualizar referencias remotas, revisar el diff y ejecutar build, lint y pruebas. Estas medidas reducen conflictos; las ediciones simultáneas de una misma línea todavía requieren integración.

Las interfaces y exportaciones omiten avisos sobre datos ficticios o demostraciones. Los mensajes de fase, campos obligatorios, coherencia y aprobación institucional forman parte del proceso y se conservan. La clave de almacenamiento no cambia, para preservar el historial local; solo se actualiza el texto exacto de los antecedentes precargados de versiones anteriores.
