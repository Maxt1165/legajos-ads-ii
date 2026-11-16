# Identidad visual

Criterios de diseño e interfaz para `frontend/`. Estética minimalista con vidrio discreto inspirado en KDE Plasma, sin sombras, degradados ni efectos luminosos.

## 1. Fuentes de verdad

- `frontend/src/styles/tokens.css`: paleta semántica, tipografía, espaciado, radios y movimiento.
- `frontend/src/styles/components.css`, `workbench.css` y `application.css`: estilos de controles y disposición de vistas.
- `frontend/src/components/ui/index.tsx`: controles React tipados.
- `frontend/src/ComponentCatalog.tsx`: catálogo interactivo en `/#/sistema-visual`.

## 2. Paleta y composición

| Token CSS | Valor | Uso |
| --- | --- | --- |
| `--color-canvas` | `#EDF2F5` | Fondo general |
| `--color-surface` | `#FFFFFF` | Formularios, tablas y paneles |
| `--color-surface-muted` | `#F4F7F9` | Superficie secundaria |
| `--color-glass` | `rgb(255 255 255 / 82%)` | Panel glass sobre fondo claro (`blur(12px)`) |
| `--color-text` / `--color-text-muted` | `#203342` / `#506575` | Texto principal y secundario |
| `--color-border` | `#C0CED7` | Bordes de 1 px y separadores |
| `--color-primary` / `--color-primary-hover` | `#17627D` / `#104E65` | Acción principal, enlaces y foco |
| `--color-primary-soft` | `#E1EFF5` | Estado informativo y hover secundario |
| `--color-success` / `--color-success-soft` | `#246346` / `#E7F3EC` | Confirmación o estado activo |
| `--color-warning` / `--color-warning-soft` | `#79500C` / `#FFF2D8` | Advertencia u observación pendiente |
| `--color-danger` / `--color-danger-soft` | `#A12C3A` / `#FBECEF` | Error o acción destructiva |

Tipografía del sistema (`Segoe UI`, `system-ui`). Controles interactivos con altura mínima de `44px`.

## 3. Componentes compartidos (`src/components/ui`)

| Componente | Uso principal |
| --- | --- |
| `Button` | Variantes `primary`, `secondary`, `ghost`, `danger`; `type="button"` por defecto |
| `ButtonGroup` | Agrupación de acciones con `label` accesible |
| `ActionLink` | Enlace con apariencia de botón |
| `Input`, `Select`, `Textarea`, `Checkbox` | Controles con `label` visible, `hint?`, `error?` y asterisco automático en `required` |
| `Panel` | Contenedor de sección (`glass?: boolean`) |
| `Badge`, `Notice`, `FormFeedback`, `EmptyState` | Indicadores de estado, avisos y retroalimentación de formularios |
| `TaskTabs`, `TableContainer` | Pestañas de navegación y contenedor desplazable de tablas |

## 4. Reglas de implementación

1. Reutilizar `src/components/ui` y variables de `src/styles/tokens.css`; no crear paletas por pantalla.
2. Mantener etiquetas visibles, navegación por teclado, foco en modales (`<dialog>`) y nombres accesibles (`aria-label`) en botones de solo ícono.
3. Validar compilación y estilo con `pnpm build` / `npm run build` y `pnpm lint` / `npm run lint`.

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Argon (Medium) | Fecha: 2026-11-16 15:15:30-05:00
