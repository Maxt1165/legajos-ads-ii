---
tipo: proceso
tags:
  - analisis
---
# Anotaciones del modelado de Base de datos

## Datos: 
* La selección de los tipos de datos se baso en la información resumida en [[Tipos de datos en PostgreSQL]]
* Para asegurar que los textos no tengan espacios vacios unicamente se crea un procedimiento almacenado
* No existe diferencia entre VARCHAR(N) Y VARCHAR en el almacenamiento. Únicamente colocar un n, fuerza a PostgreSQL  a validar que se respete el limite cada vez que se ingresa un dato.  Si se desconoce la magnitud, dejar simplemente como VARCHAR
* Entre JSON y JSONB, se consideró la siguiente tabla de comparación y se eligió el segundo 

| Característica | `JSON` | `JSONB` |
| :--- | :--- | :--- |
| **Formato interno** | Texto plano (String) | Binario optimizado |
| **Velocidad de Inserción** | **Más rápida** (no analiza el contenido) | Un poco más lenta (debe procesarlo) |
| **Velocidad de Consulta** | Lenta (debe parsear el texto cada vez) | **Muy rápida** (acceso directo a llaves) |
| **Espacio en Disco** | Menor (guarda el string exacto) | Ligeramente mayor (por los metadatos binarios) |
| **Soporte de Índices** | No (solo mediante funciones) | **Sí** (soporta índices GIN para búsquedas ultra rápidas) |
| **Espacios y Duplicados** | Preserva espacios, orden y llaves duplicadas | Elimina espacios, cambia el orden y quita duplicados |

## Seguridad y accesos

En roles, actualmente existirán 3: 
* Administrador (1)
* Docente(1:n)
* MiembroComision(0:n)

* El atributo esAdministrador busca asegurar que solo exista un 1 en la fila de usuario si activo es 1
* El tipo de dato TEXT en  el atributo contraseña permitirá en un futuro almacenarla hasheada. 
* Respecto a fechas, para precisas en segundos y milisegundos se escogió TIMESTAMPTZ(). Para guardar hasta los segundos en sesión (0) y para auditoria (3). Se considera la zona horaria porque puede que los docentes viajen al extranjero e inicien sesion y deberia poder registrarse los datos adecuadamente.  

* Para la sesión, es conveniente almacenar los datos en un JSON

PROPUESTA:
```{
  "metadatos_sesion": {
    "fecha_registro": "${fecha_iso_8601}",
    "evento_tipo": "${tipo_evento}",
    "estado": "${estado_evento}"
  },
  "dispositivo": {
    "tipo": "${dispositivo_tipo}",
    "sistema_operativo": "${os_nombre}",
    "sistema_version": "${os_version}",
    "navegador": "${navegador_nombre}",
    "navegador_version": "${navegador_version}"
  },
  "red_y_ubicacion": {
    "direccion_ip": "${ip_usuario}",
    "pais_codigo": "${pais_iso_2}",
    "ciudad": "${ciudad_nombre}",
    "proveedor_internet": "${isp_nombre}"
  },
  "seguridad_avanzada": {
    "huella_dispositivo_hash": "${device_fingerprint_sha256}",
    "solicitud_id": "${request_uuid}"
  }
}
```

## Asignación y Evaluacion

Respecto a los atributos denominados estados:
* En Observación:  0 Emitida, 1 Subsanada
* En Subsanación: 0 Enviada, 1 Aprobada
* En Convocatoria: 0 abierta, 1 cerrada, 2 anulada
* En Postulación: 0:Recibida, 1:Aceptada, 2: rechazada
* En evaluacionLegajo: 0:pendiente, 1:emitida, 2:conReclamo 
* En presentacionMerito: 0: aceptada, 1: observada, 2:rechazada 

En Convocatoria:
* BOOLEAN para tipoProceso: 0 Ratificacion,1: Promocion

Datos resumidos sobre los cargos de miembros de la comisión:

| Normal                               | Excepcion                                                                                                                                                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decano                               | Docente ordinario de la más alta categoría que ostente el grado académico más alto en el Consejo de Facultad                                                                                                                                                    |
| Director del Departamento Académico  | Docente ordinario de la más alta categoría y con el más alto grado académico del Departamento Académico respectivo.                                                                                                                                             |
| Profesor de la especialidad titular  | Dato: de la más alta categoría, con el más alto grado académico y perteneciente al Departamento Académico al que pertenece el docente a evaluar. Se pueden designar al número de docentes que sean necesarios como consecuencia del requerimiento del evaluado. |
| Profesor de la especialidad suplente |                                                                                                                                                                                                                                                                 |
| Representante del tercio estudiantil |                                                                                                                                                                                                                                                                 |
| Decano designado                     |                                                                                                                                                                                                                                                                 |

* La unidad de ítem puede ser unidad, años o idioma
0: Unidad
1: Años
2: Idioma

## Creación de scripts
* Fuente: Modelo de Base de Datos.md (32 tablas y una enumeración).
* Se conservan los nombres del modelo sin comillas: PostgreSQL los convierte a minúsculas.
* Las PK y UNIQUE generan sus índices automáticamente en este archivo.
* Flujo inicial: -- Detener si hay error --> usar UTF-8 --> crear BD --> entrar a la BD
* La presencia de \  indica comando psql y debe ejecutarse en dicha terminal 


### Propuestas de indices para rendimiento

-- Seguridad y accesos.
CREATE INDEX ix_rolpermiso_permiso ON RolPermiso (idPermiso);
CREATE INDEX ix_usuario_rol ON Usuario (idRol);
CREATE INDEX ix_sesionusuario_usuario ON SesionUsuario (idUsuario);
CREATE INDEX ix_auditoria_sesion_usuario ON Auditoria (idSesionUsuario, idUsuario);
CREATE INDEX ix_auditoria_versiondoc ON Auditoria (idVersionDoc);

-- Docente y asignación.
CREATE INDEX ix_departamentoacademico_facultad ON DepartamentoAcademico (idFacultad);
CREATE INDEX ix_docente_departamento ON Docente (idDepartamento);
CREATE INDEX ix_registromerito_legajo ON RegistroMerito (idLegajo);
CREATE INDEX ix_registromerito_tipodocumento ON RegistroMerito (tipoDocumento);
CREATE INDEX ix_convocatoria_facultad ON Convocatoria (idFacultad);
CREATE INDEX ix_postulacion_legajo ON Postulacion (idLegajo);
CREATE INDEX ix_comisionevaluadora_convocatoria ON ComisionEvaluadora (idConvocatoria);
CREATE INDEX ix_comisionevaluadora_departamento ON ComisionEvaluadora (idDepartamento);
CREATE INDEX ix_asignacioncomision_comision ON AsignacionComision (idComision);
CREATE INDEX ix_miembrocomision_usuario ON MiembroComision (idUsuario);

-- Tabla de calificaciones: Rubro y SubRubro ya tienen UNIQUE con la FK
-- como primera columna; Item necesita su propio índice.
CREATE INDEX ix_item_subrubro ON Item (idSubRubro);


-- Evaluación.
CREATE INDEX ix_evaluacionlegajo_comisionasignada ON EvaluacionLegajo (idComisionAsignada);
CREATE INDEX ix_presentacionmerito_registromerito ON PresentacionMerito (idRegistroMerito);
CREATE INDEX ix_presentacionmerito_versiondoc ON PresentacionMerito (idVersionDoc);
CREATE INDEX ix_presentacionmerito_subrubro ON PresentacionMerito (idSubRubro);
CREATE INDEX ix_presentacionmerito_item ON PresentacionMerito (idItem);
CREATE INDEX ix_evaluacionmerito_presentacion ON EvaluacionMerito (idPresentacionM);
CREATE INDEX ix_evaluacionprueba_evaluacionlegajo ON EvaluacionPrueba (idEvaluacionLegajo);
CREATE INDEX ix_pruebaevaluaciondetalle_subrubro ON PruebaEvaluacionDetalle (idSubRubro);
CREATE INDEX ix_pruebaevaluaciondetalle_item ON PruebaEvaluacionDetalle (idItem);
CREATE INDEX ix_pruebaevaluaciondetalle_prueba ON PruebaEvaluacionDetalle (idPruebaEvaluacion);
CREATE INDEX ix_ajustepuntaje_pruebadetalle ON AjustePuntaje (idEPruebaDetalle);
CREATE INDEX ix_ajustepuntaje_evalmerito ON AjustePuntaje (idEvalMerito);