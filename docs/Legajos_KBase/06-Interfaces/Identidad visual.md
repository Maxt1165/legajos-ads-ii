---
tags: [interfaces, frontend, identidad-visual, agentes]
---
# Identidad visual

Base visual v1.0 de Legajos, definida el 15/10/2026. Aplicar a nuevas interfaces y componentes. Referencia estética: sencillez de KDE Plasma con vidrio discreto. Esta propuesta del proyecto no representa un manual de marca oficial de la UNP.

## Fuentes de verdad

- `frontend/src/styles/tokens.css`: paleta, tipografía, espaciado, radios y movimiento.
- `frontend/src/styles/components.css`: componentes y utilidades compartidas.
- `frontend/src/components/ui/index.tsx`: API React tipada.
- `frontend/src/index.css`: entrada global, importada una vez desde `main.tsx`.
- `frontend/src/App.tsx` y `frontend/src/app/navigation.ts`: inicio, menú por tareas, pestañas de expediente y acceso discreto a Identidad visual.
- `frontend/src/ComponentCatalog.tsx`: catálogo interactivo en `/#/sistema-visual`.
- `frontend/src/styles/workbench.css`: composición de las pantallas; consume los mismos tokens.
- `frontend/src/features/`: vistas y modelos; estado integrado de demostración en `frontend/src/app/`; sin backend.

## Paleta y composición

| Token CSS | Valor | Uso |
| --- | --- | --- |
| `--color-canvas` | `#EDF2F5` | Fondo general |
| `--color-surface` | `#FFFFFF` | Formularios y paneles |
| `--color-surface-muted` | `#F4F7F9` | Superficie secundaria |
| `--color-glass` | Blanco al 82 % | Panel glass sobre fondo claro |
| `--color-text` | `#203342` | Texto principal |
| `--color-text-muted` | `#506575` | Texto secundario |
| `--color-border` | `#C0CED7` | Separadores y límites |
| `--color-primary` | `#17627D` | Acción principal, enlaces y foco |
| `--color-primary-hover` | `#104E65` | Hover de acción principal |
| `--color-primary-soft` | `#E1EFF5` | Información y hover secundario |
| `--color-success` / `--color-success-soft` | `#246346` / `#E7F3EC` | Resultado positivo |
| `--color-warning` / `--color-warning-soft` | `#79500C` / `#FFF2D8` | Atención |
| `--color-danger` / `--color-danger-soft` | `#A12C3A` / `#FBECEF` | Error o acción destructiva |
| `--color-danger-hover` | `#84212E` | Hover destructivo |
| `--color-on-primary` | `#FFFFFF` | Texto sobre botones sólidos |

Tipografía local Segoe UI/system-ui, sin descarga de fuentes. Base de lectura de 16 px; ayudas de 14 px. Espaciado mediante `--space-1` a `--space-7`: 4, 8, 12, 16, 24, 32 y 48 px. Radios de 6, 10 y 16 px. Bordes de 1 px. Controles con altura mínima de 44 px. Composición amplia y adaptable a una columna en móvil.

No agregar sombras, gloss, degradados, halos, fondos luminosos ni animaciones decorativas. Reservar glass para contenedores; no aplicarlo al texto ni a campos. La transparencia mantiene un respaldo blanco opaco cuando no hay soporte o se solicita reducir transparencia. Usar sobre fondos claros y tranquilos, nunca fotografías ni fondos que comprometan legibilidad. Desenfoque único de 12 px. No apilar capas glass.

## Componentes

Importar desde `src/components/ui` mediante la ruta relativa correspondiente. Se conservan los atributos, eventos y referencias nativos de React 19. Los campos generan internamente un ID: no aceptan `id` público.

| Componente | API específica | Regla |
| --- | --- | --- |
| `Button` | `variant`: primary, secondary, ghost, danger | Por defecto `type="button"`; envío explícito con `type="submit"` |
| `ButtonGroup` | `label` obligatorio | Grupo de acciones accesible; no implementa tabs ni selección exclusiva |
| `Input` | `label`, `hint?`, `error?` | Etiqueta visible; `required`, `type`, `disabled`, `value`, etc. nativos |
| `Select` | `label`, `hint?`, `error?`, opciones como children | Select nativo |
| `Textarea` | `label`, `hint?`, `error?` | Redimensionable verticalmente |
| `Panel` | `glass?: boolean` | Renderiza section; asociar título con `aria-labelledby` |
| `Badge` | `tone`: neutral, info, success, warning, danger | Texto explícito además de color; no interactivo |
| `Notice` | `tone`: neutral, info, success, warning, danger | Aviso textual; role alert en danger y status en los demás |
| `EmptyState` | `title` obligatorio, children | Mensaje de ausencia de registros con descripción y acción opcional |

```tsx
import { Button, ButtonGroup, Input, Panel } from './components/ui'

// Dentro de un componente React; onSubmit implementa la lógica de la pantalla.
<Panel glass aria-labelledby="datos-title" className="ui-stack">
  <h2 id="datos-title">Datos del docente</h2>
  <form onSubmit={onSubmit} className="ui-stack">
    <Input label="Correo institucional" name="email"
      type="email" autoComplete="email" required
      hint="Utiliza tu cuenta institucional." />
    <ButtonGroup label="Acciones del formulario">
      <Button type="submit">Guardar</Button>
      <Button variant="secondary" type="reset">Limpiar</Button>
    </ButtonGroup>
  </form>
</Panel>
```

`error` contiene el mensaje visible, activa `aria-invalid` y se enlaza mediante `aria-describedby`. `hint` y descripciones externas se conservan. La validación y el guardado pertenecen a la pantalla, no al componente visual. Indicar los campos obligatorios mediante `required`: Input, Select y Textarea añaden automáticamente un asterisco rojo (`ui-required`, token `--color-danger`) en su etiqueta. No escribir «(obligatorio)» en el label. El asterisco es decorativo para lectores de pantalla; la obligatoriedad se anuncia mediante el atributo nativo. Usar etiquetas visibles; un placeholder no sustituye al label.

Utilidades: `ui-stack` crea una columna con separación de 16 px; `ui-inline` alinea elementos con salto de línea y separación de 12 px; `ui-muted` aplica texto secundario. Las clases `showcase*` pertenecen únicamente al catálogo. Tailwind sigue disponible; utilizar variables CSS semánticas para los colores.

## Contrato para agentes y compañeros

1. Leer esta nota y revisar los componentes existentes antes de crear una pantalla.
2. Reutilizar componentes y tokens. No introducir paletas propias ni copiar sus estilos a cada pantalla.
3. Una acción principal por grupo; secundarias para alternativas, ghost para acciones discretas y danger para operaciones destructivas reales. La confirmación y la lógica de negocio corresponden al flujo de la pantalla.
4. Usar HTML semántico, títulos ordenados, foco visible y navegación por teclado. No comunicar estados exclusivamente por color. Proveer nombre accesible a botones con solo icono.
5. Implementar estados vacío, carga, error y éxito según el caso. No inventar reglas normativas a partir de etiquetas de la muestra; consultar [[04-Análisis/Estados del expediente]].
6. Extender la API compartida si falta una variante; documentar aquí su propósito y actualizar el catálogo. Evitar sobrescribir colores con `className`.
7. Ejecutar `pnpm run build` y `pnpm run lint` (equivalentes a los scripts npm del repositorio) desde `frontend`. Revisar manualmente teclado, móvil a 320 px, zoom al 200 %, errores y contraste sobre la superficie final. El build no certifica accesibilidad.

Los estilos contemplan reducción de movimiento y transparencia. No se incluye modo oscuro: añadirlo requerirá un conjunto completo de tokens y revisión de contraste, no colores aislados.

Relacionados: [[06-Interfaces/Índice de interfaces]] · [[07-Implementación/Decisiones técnicas]].

## Aplicación a los casos de uso

Las pantallas del 15/10/2026 y el catálogo mantienen los tokens v1.0. Véanse [[06-Interfaces/Interfaces CU06 a CU10]] y [[06-Interfaces/Validación CU06 a CU10]]. Notice y EmptyState se demuestran en el catálogo. La navegación es por enlaces; ButtonGroup no se reutiliza como tabs.

## Aplicación integrada con datos simulados

Actualización del 15/10/2026: se conserva la paleta v1.0 y el apartado **Identidad visual** (`/#/sistema-visual`). `styles/application.css` compone el inicio, indicadores, pestañas, selector de perfil demo y menú móvil con los tokens existentes. Las pestañas son enlaces con `aria-current`, los formularios reutilizan la API compartida y los botones de ejemplo del catálogo muestran retroalimentación. No se incorporaron nuevos componentes primitivos ni paletas.

Navegación y comportamiento actual: [[07-Implementación/Frontend funcional con datos simulados]]. Los códigos CU quedan en la documentación de trazabilidad y se retiran del menú de producto.

## Limpieza de textos y nomenclatura institucional

Se retiraron del producto los avisos de demostración, generadores de evidencia de muestra y herramientas de restablecimiento. El selector se llama **Perfil de trabajo** y se conserva la navegación existente. Los nombres institucionales se contrastaron con fuentes oficiales; se distingue Facultad de Ingeniería Industrial de Departamento Académico de Ingeniería Informática. Véase [[07-Implementación/Ajustes de interfaz y nomenclatura UNP]].

## Componentes modulares — 07/11/2026

`components/ui/index.tsx` es ahora un punto de exportación. Cada control tiene un archivo propio; `Field` centraliza etiqueta, obligatoriedad, ayuda y error para `Input`, `Select` y `Textarea`. `Button` conserva sus variantes y acepta la referencia nativa.

| Componente | API | Uso |
| --- | --- | --- |
| `ActionLink` | `variant` y atributos nativos de enlace | Navegación y descargas con la apariencia compartida de botones |
| `Checkbox` | `label`, `hint?`, `error?` y atributos nativos | Casilla con etiqueta visible, IDs estables y mensajes asociados |
| `FormFeedback` | `error?`, `message?` | Error o confirmación; un error tiene prioridad sobre una confirmación anterior |
| `TaskTabs` | `label`, `active`, `items: { id, label, href }[]` | Navegación entre páginas mediante enlaces y `aria-current` |
| `TableContainer` | `label`, `children` | Región de tabla desplazable y accesible por teclado |

`components/files/AttachmentList` y `FilePreview` comparten descarga, versiones y previsualización de PDF/imágenes entre méritos, subsanaciones y revisión documental. Reciben archivos explícitos; no generan evidencia.

`components/layout/WorkspaceLayout` contiene navegación lateral, cabecera, foco de título y contenido. `App.tsx` compone sesión y aplicación; `app/WorkspaceApp` selecciona la pantalla, `workspaceActions` agrupa acciones y `useWorkspaceNavigation` gestiona navegación y foco. Las pantallas administrativas, de legajo y los resúmenes de evaluación están separados por tarea. `lib` reúne clases CSS, normalización de búsqueda, iniciales, fechas, números y suma de puntajes.

El catálogo `ComponentCatalog.tsx` incluye los nuevos controles. Se mantienen los tokens y el diseño existente. Las menciones anteriores a perfiles demo y datos iniciales son históricas: ver [[07-Implementación/Limpieza del frontend]].
