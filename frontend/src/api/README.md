# API del backend actual

`contracts.ts` describe el JSON de las entidades y entradas Rust; `client.ts` implementa autenticación, usuarios/roles/docentes, facultades, convocatorias, tablas, actividad, legajos, méritos, documentos, evaluaciones/puntajes, comisiones/miembros, validaciones, observaciones, ítems, criterios y resultados. Se conservan UUID y snake_case en transporte.

Puntos de contrato verificados en handlers:
- Login: `{correo,password,recordar}` → `{usuario:{id,nombre},rol_activo,roles}`.
- `/auth/me`: `{usuario_id,nombre,rol_activo,roles}`. No devuelve correo ni vínculo docente.
- Sesión por cookie HttpOnly: todas las peticiones usan credentials include. Un 401 al restaurar significa sesión ausente; otros errores se propagan.
- Cambiar evaluación recibe el string JSON `"Completa"` o `"EnActa"`, no un objeto.
- Detalle de tabla devuelve `{tabla,rubros}`; los ítems y criterios se consultan aparte.
- Documentos reciben JSON con contenido_base64, no multipart.
- Errores: `{error:string}`; logout y eliminaciones aceptan 204.
- Vite redirige `/api` a localhost:3000; en producción configurar el mismo prefijo mediante proxy inverso, o proporcionar baseUrl a createApi.

El adaptador de sesión está conectado en main.tsx. El estado de las pantallas sigue desconectado: no se traducen automáticamente las mutaciones síncronas locales en operaciones HTTP ni se simulan escrituras exitosas. Falta adaptar esas pantallas y sus acciones asíncronas. Tampoco existen endpoints de recomendaciones, informes, publicación, clonación de tablas o subsanaciones detalladas equivalentes al modelo visual. No se inventaron endpoints ni relaciones para cubrir esas diferencias.

Se corrigió el montaje del router Rust: todas las rutas protegidas se incorporan antes del middleware y las administrativas dejan de montarse dos veces. Esto no sustituye los permisos por propiedad/asignación que aún faltan en varios handlers.
