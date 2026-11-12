# Propuesta de RegistroMerito.datosEspecíficos

Actualizada con las decisiones acordadas y con `05_procedimientos_almacenados.sql`.
Incorpora los comentarios de la responsable. Solo el apartado 9 sigue pendiente de definición. Distingue los datos
que el SQL lee actualmente de los datos complementarios propuestos.

## Dónde se guarda cada información

| Ubicación | Contenido |
| --- | --- |
| `Rubro.instrucciones` y `SubRubro.instrucciones` | Reglas del catálogo, con el objeto `instrucciones` y sus cuatro claves aprobadas. |
| `RegistroMerito.datosEspecíficos` | Características particulares de la evidencia, con los objetos propuestos abajo. |
| `RegistroMerito.fechaMerito` | Fecha que utiliza actualmente el cálculo para comprobar la categoría. |
| `PresentacionMerito` | Ítem o subrubro elegido, cantidad declarada y estado de presentación. |
| `ValidacionDocumento` | Decisión documental. Un estado aprobado de presentación no sustituye esta validación. |
| `EvaluacionMerito` | Cantidad acreditada, bonificación, propuesta y puntaje asignado. |
| `PruebaEvaluacionDetalle` | Nota de clase magistral o entrevista. |
| `AjustePuntaje` y `Auditoria` | Cambios justificados e identificación de la operación y su autor. |

Los JSON de instrucciones y de datos específicos tienen propósitos distintos.
No se introduce la clave `instrucciones` en los datos de cada mérito.

Los esqueletos siguientes no agregan columnas SQL. Los indicadores serán booleanos,
las cantidades y porcentajes números, y las fechas cadenas `AAAA-MM-DD`.
`null` significa falta de dato; no equivale a `false` ni a cero.
Se utiliza el objeto correspondiente al tipo de mérito, no todos los objetos juntos.


## 1. Participación en eventos académicos

Campos que el SQL utiliza para determinar la bonificación:

```json
{
  "evento": {
    "extranjero": null,
    "caracter_internacional": null
  }
}
```

Se requieren ambos indicadores. Basta una de las dos condiciones para aplicar
una sola bonificación de 0.5. Si ambas son verdaderas no se duplica.
La fecha proviene de `fechaMerito`; el papel de panelista/moderador o ponente
proviene del ítem seleccionado y la cantidad de `cantidadAcreditada`.
En organización de eventos (6.2), esos indicadores no intervienen en la fórmula.

## 2. Capacitaciones

```json
{
  "capacitacion": {
    "fecha_inicio": null,
    "fecha_fin": null,
    "duracion": null,
    "unidad_duracion": "",
    "extranjero": null,
    "implica_calificacion": null,
    "institucion_publica": null,
    "universidad_acreditada": null
  }
}
```

El SQL exige `extranjero`. Si es verdadero, exige los otros tres indicadores:
se bonifica cuando implica calificación y la institución es pública o la universidad
está acreditada. El cálculo respeta el límite del ítem, incluida la bonificación. 

El ítem se selecciona antes del cálculo, según la documentación validada.
Tres meses pertenece a b; c requiere más de tres meses. Se acordó no definir
un caso especial para exactamente un año académico.
Los semestres acreditados se informan en `cantidadAcreditada` para ese ítem.

Se incorporan fecha_inicio, fecha_fin, duracion (número) y unidad_duracion (texto). Se propone usar HORAS, MESES, ANIOS_ACADEMICOS o SEMESTRES para la unidad. Son metadatos de la evidencia; el procedimiento sigue usando el ítem seleccionado y cantidadAcreditada. No se duplica semestres_concluidos ni se convierten duraciones automáticamente.

## 3. Investigación y tesis o tesinas

El cálculo actual no requiere un objeto JSON adicional. Usa la referencia al
subrubro/ítem, `fechaMerito`, validación y cantidades acreditadas.

- Investigación: subrubro con tres ítems excluyentes; 1 trabajo da 3.5, 2 dan 7,
  3 o más dan 10. El SQL suma las cantidades de trabajos documentalmente válidos
  de la evaluación para determinar el tramo global, que no se suma por documento.
- Tesis/tesinas: subrubro sin ítems, 1 punto por cada una, máximo propio 10.
- El rubro acumula ambos subrubros, con máximo conjunto 10.

## 4. Informes departamentales

```json
{
  "informe_departamental": {
    "periodo_inicio": null,
    "periodo_fin": null,
    "porcentaje_cumplimiento": null
  }
}
```

Se exige un valor entre 0 y 100. El 100% propone el máximo del criterio.
Para porcentajes menores, la comisión indica el puntaje y justificación en la
llamada al procedimiento. No se calcula proporcionalmente ni se guarda esa
valoración en este JSON: queda en la evaluación y en auditoría.

Se incorporan periodo_inicio y periodo_fin para identificar el período evaluado; no cambian la fórmula.

## 5. Cargos

```json
{
  "cargo": {
    "fecha_inicio": null,
    "fecha_fin": null,
    "meses_acreditados": null
  }
}
```

El SQL exige meses enteros no negativos, con cantidad acreditada 1 por registro
de cargo. La fórmula es `(meses_acreditados / 12) × tasa anual del ítem`.
La unidad del catálogo sigue siendo años; el dato de entrada tiene detalle de meses.
No se convierten días ni se calculan fracciones de mes automáticamente.

Se incorporan fecha_inicio y fecha_fin, necesarias para detectar cargos superpuestos. Las fechas de inicio y fin se consideran incluidas: si comparten un día se envían las presentaciones afectadas a observación, sin puntuarlas hasta resolver la observación. Los meses siguen siendo ingresados, no se deducen de las fechas. La comprobación de categoría aún usa fechaMerito; no recorta automáticamente los períodos.

## 6. Idiomas

```json
{
  "idioma": {
    "codigo": "",
    "es_materno": null,
    "certificado_instituto_unp": null,
    "certificado_instituto_acreditado": null
  }
}
```

El SQL utiliza todas estas claves. `codigo` identifica el idioma, por ejemplo `en`
o `fr`; se normaliza quitando espacios en los extremos y pasando a minúsculas.
El nivel proviene del ítem y no se repite en el JSON. Cantidad acreditada: 1.

Se toma solo el nivel más alto acreditado por idioma y se rechazan los inferiores.
Máximos: 3 por idioma y 6 en total. No se puntúa el idioma materno ni una
certificación que no corresponda a las instituciones admitidas.

Si hay certificados del mismo idioma y mismo nivel, se envían a observación. No se elige uno por su ID. Los certificados de nivel inferior se rechazan cuando no hay un empate que requiera observación.

## 7. Consejería

```json
{
  "consejeria": {
    "periodo_inicio": null,
    "periodo_fin": null,
    "porcentaje_cumplimiento": null,
    "constancia_jefe_departamento": null
  }
}
```

El SQL utiliza ambas claves. Propone 4 si el cumplimiento es 100% y existe la
constancia; en otro caso, con los datos informados, propone cero.
No exige acreditación adicional a la constancia.

Se incorporan periodo_inicio y periodo_fin como metadatos del período de consejería.

## 8. Encuesta estudiantil

```json
{
  "encuesta": {
    "periodo_academico": "",
    "resultado": null
  }
}
```

El resultado se ingresa como número decimal de 0 a 100; la base no calcula
ni consolida la encuesta de origen. `periodo_academico` identifica el período.
Ausente significa pendiente, no cero. Se aplican estos intervalos sin redondear:

| Resultado ingresado | Puntos |
| --- | ---: |
| Menor de 55 | 0 |
| Desde 55 y menor de 66 | 2 |
| Desde 66 y menor de 76 | 4 |
| Desde 76 y menor de 86 | 6 |
| Desde 86 hasta 100 | 8 |

Por ejemplo, 65.5 da 2 puntos. Si se presentan varios resultados, se mantiene
la acumulación por máximo definida en el catálogo, no se calcula un promedio.

## 9. Módulos y asesoría de tesis

Actualmente el cálculo no lee un JSON de requisitos documentales para estos casos:
la comisión los verifica al validar el documento. El puntaje se obtiene del ítem
y de la cantidad acreditada.

Los indicadores propuestos anteriormente, pero no exigidos por el SQL, son:

```json
{
  "modulo": {
    "disponible_biblioteca_central": null,
    "disponible_biblioteca_especializada": null,
    "evaluado_por_pares_departamento": null,
    "ratificado_consejo_facultad": null,
    "derivado_instituto_investigacion": null,
    "constancia_instituto_investigacion": null
  }
}
```

```json
{
  "tesis": {
    "identificador": "",
    "sustentada": null,
    "fecha_sustentacion": null
  }
}
```

El segundo objeto corresponde al mérito de asesoría/patrocinio del rubro 9;
no debe confundirse con las tesis/tesinas propias del rubro 3.
Para patrocinio/copatrocinio se verifica que la tesis esté sustentada.
Estos objetos permitirían conservar verificaciones desglosadas si se aprueban;
actualmente su presencia no sustituye ni controla la validación documental.

Grados/títulos, libros y responsabilidad social no necesitan otro objeto para
su fórmula actual: se usan el concepto, la validación y la cantidad correspondiente.

## Propuestas, aceptación y ajustes ya acordados

- Validación favorable, concepto identificado y datos suficientes generan la propuesta.
- Cantidad acreditada no se sustituye por cantidad declarada automáticamente.
- `puntajeCalculado` conserva la propuesta; `puntajeAsignado` el resultado aceptado.
- Confirmar sin cambiar no es un ajuste. Cambiar puntaje requiere justificación,
  `AjustePuntaje` y auditoría de la operación.
- Rubros sin presentaciones no generan registros con notas cero. Las presentaciones
  pendientes se distinguen de los rubros sin méritos.
- Clase y entrevista tienen una sola calificación por criterio, registrada por un
  miembro vigente de la comisión. No tienen JSON en RegistroMerito para sus notas.
- El cierre genera InformeEvaluacion con el desglose histórico, sin crear Acta.

## Qué debes definir todavía

Solo queda aclarar si los requisitos documentales de módulos y tesis del apartado 9
se dejan comprobados mediante la validación favorable o si quieres guardar también
cada comprobación por separado. Esos indicadores siguen siendo una propuesta.

Un indicador es un campo booleano: por ejemplo, disponible_biblioteca_central=true
significaría que la comisión comprobó ese requisito. No examina el archivo por sí solo.
No se harán obligatorios esos campos sin tu decisión.

Las unidades propuestas para unidad_duracion son convenciones de texto para describir
la duración. No cambian Item.unidad ni su enumeración 0/1/2, ni clasifican la capacitación
automáticamente. Puedes ajustar esos nombres si utilizas otros en el registro.