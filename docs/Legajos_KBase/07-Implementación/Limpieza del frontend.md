# Limpieza del frontend

Actualización del 07/11/2026. Sustituye las descripciones históricas del frontend simulado como estado actual.

- Se eliminaron los datos de demostración de la aplicación: cuentas, docentes, méritos, evidencias PDF generadas, puntajes, recomendaciones, informes, convocatorias y actividad precargados.
- Se retiraron login con contraseña compartida, selector de personas, persistencia local y migraciones de demos. Los datos antiguos del navegador no se leen.
- Las pantallas reciben sus datos explícitamente. No se generan comisiones o membresías por coincidencia de departamento ni plazos de subsanación ficticios.
- Se conservan tipos de vista, validaciones, catálogos del reglamento, componentes y diseño. Los datos sintéticos necesarios para pruebas están aislados en `frontend/tests/fixtures` y no se distribuyen con la aplicación.
- El login permanece visible con ingreso deshabilitado hasta disponer de un servicio real. La frontera de guardado desconectada rechaza las escrituras.
- La API y el modelado definitivo de BD quedan pendientes. Las interfaces TypeScript actuales describen necesidades de las vistas, no contratos HTTP ni tablas definitivas.

Verificación: build, lint y suite de reglas, relaciones, documentos, sesión explícita y estado vacío. Se retiraron las pruebas específicas de funciones de demostración eliminadas y la referencia al HTML antiguo inexistente.
