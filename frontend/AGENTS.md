# Convenciones del frontend

Antes de modificar interfaces, leer `../docs/Legajos_KBase/06-Interfaces/Identidad visual.md`.

- Reutilizar `src/components/ui` y los tokens semánticos de `src/styles/tokens.css`.
- Mantener interfaces minimalistas, con vidrio discreto inspirado en KDE Plasma. Sin sombras, gloss, degradados ni efectos luminosos.
- No crear paletas por pantalla. Actualizar la documentación y el catálogo de `src/App.tsx` al extender componentes compartidos.
- Mantener etiquetas visibles, navegación por teclado, foco y mensajes de error accesibles.
- Validar cambios con `npm run build` y `npm run lint`.
