# Instrucciones para agentes — Sistema de Legajos (UNP)

Aplicar a todo el proyecto.

- **Contexto:** revisar `docs/Legajos_KBase/Inicio.md`, `docs/Legajos_KBase/Tablero de tareas.md` y la normativa vigente en `docs/Legajos_KBase/01-Contexto/Normativa del proceso.md` (`docs/Reglamento.pdf`). En código, consultar `backend/INSTRUCCIONES_BACKEND.md`, `backend/API.md` y `frontend/AGENTS.md`.
- **Alcance:** respetar la tarea y el modo solicitado (explicar, proponer, estructurar o editar). No adelantar implementación durante definiciones conceptuales ni editar fuera del apartado indicado.
- **Autoría:** identificar al usuario responsable; preguntarlo si falta. No modificar archivos o secciones firmados por otra persona sin permiso explícito, ni para corregir ortografía.
- **Firmas:** cerrar cada archivo creado o aporte relevante con `Responsable: <nombre> | Agente: <agente> | Modelo: <modelo real> | Fecha: <AAAA-MM-DD HH:mm:ss ±HH:mm>` (zona `America/Lima`, sin inventar modelo). Usar comentarios válidos en código o nota asociada si el formato no lo admite.
- **Dudas y evidencia:** distinguir hechos, propuestas y dudas normativas (`DN-*`). No inventar reglas de negocio, puntajes ni requisitos fuera del reglamento o decisiones registradas; preguntar lo necesario para cerrar definiciones.
- **Redacción:** usar tercera persona, impersonal o pasiva refleja, sin relleno ni obviedades. Mantener terminología institucional (UNP, ratificación, promoción, legajo, comisión).
- **Consistencia:** verificar coherencia entre normativa (`RN-*`), requisitos, UML, esquema PostgreSQL (`backend/migrations/`, `docs/Base de datos/`), API Rust/Axum (`backend/`) e interfaz (`frontend/`).
- **Organización y Obsidian:** crear pocos archivos sin duplicar contenido. En `docs/Legajos_KBase/` solo crear o incorporar `.md`; SQL, diagramas, PDF y entregables van en `docs/Base de datos/`, `docs/Diagramas/`, `docs/Entregables/` o `backend/`/`frontend/`, citados con ruta relativa en backticks. Evitar enlaces rotos o notas fantasma.
- **Backend (`backend/`):** seguir arquitectura Axum + SQLx (esquema `app`) y manejo centralizado con `AppError`; validar cambios con `cargo check` o `cargo test`.
- **Frontend (`frontend/`):** cumplir `frontend/AGENTS.md` (reutilizar `src/components/ui` y `src/styles/tokens.css`, estética minimalista sin sombras ni degradados, accesibilidad); validar con `pnpm build` / `npm run build` y `lint`.
- **Git:** no crear ni cambiar ramas automáticamente. Si se está en `main` sin permiso explícito para trabajar allí, preguntar antes de ejecutar comandos de Git. Conservar cambios ajenos y usar commits claros por tarea.
- **Cierre:** verificar cambios ejecutados e informar resultado y limitaciones reales; fomentar revisión y validación del usuario.

Responsable: MaxAl | Agente: Antigravity | Modelo: Gemini 4 Hydrogen (Medium) | Fecha: 2026-11-16 14:57:00-05:00
