---
fecha: 2026-10-15
tags: [frontend, interfaces, identidad-visual, unp]
---
# Ajustes de interfaz y nomenclatura UNP

## Presentación

- Se eliminan avisos, badges, pies y textos de demostración, datos ficticios o ejemplos en las pantallas y en los documentos generados.
- El selector de acceso entre cuentas pasa a **Perfil de trabajo**. El inicio conserva únicamente información del proceso; se retiran las herramientas de restablecimiento y los botones que generaban evidencias de muestra. La carga, vista previa y descarga de archivos permanecen operativas.
- `Input`, `Select` y `Textarea` muestran un asterisco rojo automáticamente cuando tienen `required`. Se eliminan las aclaraciones «(obligatorio/a)» de las etiquetas, manteniendo las restricciones y los atributos accesibles. También se identifican los campos de presentación, corrección y acta que se confirman mediante botones fuera de un formulario.
- El apartado **Identidad visual** se conserva con sus componentes y colores compartidos.

## Verificación institucional

Consultas a fuentes oficiales realizadas el 15/10/2026:

1. [Organización académica de la Universidad Nacional de Piura](https://www.unp.edu.pe/organizacion-academica/): enumera la **Facultad de Ingeniería Industrial**, sus departamentos y sus escuelas; incluye el **Departamento Académico de Ingeniería Informática**.
2. [Portal de la Facultad de Ingeniería Industrial](https://fii.unp.edu.pe/): confirma la denominación de la facultad.
3. [Escuela Profesional de Ingeniería Informática](https://fii.unp.edu.pe/escuela-profesional-de-ingenieria-informatica/): confirma el nombre de la escuela dentro de la facultad.

Se corrige «Ingeniería de Sistemas» a «Ingeniería Informática» en la adscripción departamental y la comisión correspondientes. La facultad sigue siendo **Ingeniería Industrial**; no se utiliza el nombre del departamento como nombre de facultad. El inicio y el pie muestran expresamente la facultad. Los nombres y correos de cuentas siguen siendo datos internos del proyecto, no un directorio oficial de personas de la UNP.

También se utiliza «Unidad de Investigación» como emisor en la evidencia inicial correspondiente, según la denominación del portal de la facultad; no se modifica la terminología de las reglas normativas históricas.

## Conservación de datos existentes

`migratePresentation()` se ejecuta antes de validar la información recuperada del navegador. Actualiza las denominaciones y los textos iniciales conocidos; también sustituye los PDFs generados anteriormente que contenían el rótulo de simulación. Conserva IDs de archivos, versiones, fechas, méritos editados, evaluaciones y archivos adjuntados por el usuario. La corrección del departamento se realiza antes de comprobar permisos, evitando que el cambio de nombre invalide el estado guardado y provoque un reinicio.

Los nombres internos de módulos y claves de almacenamiento se conservan para mantener compatibilidad. El origen simulado de los datos continúa siendo una decisión técnica, sin mostrarse como contenido de la interfaz.

## Validación

- Compilación TypeScript/Vite y lint.
- 34 pruebas aprobadas de modelos e integración, con una regresión adicional para la migración, conservación de méritos y sustitución de archivos iniciales.
- Navegador: inicio sin avisos de demostración, adscripción corregida y formularios con asterisco rojo y atributo `required`.

Relacionados: [[04-Implementación/Interfaces/Identidad visual#Identidad visual]] · [[04-Implementación/Frontend funcional con datos simulados]] · [[04-Implementación/Preparación de autenticación]].

## Campos requeridos

![[04-Implementación/Interfaces/Recursos/frontend-campos-requeridos.jpg]]
