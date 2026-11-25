# Diseño y Proceso de Diseño en RUP

> Fundamentos del diseño orientado a objetos, transición desde el análisis, roles clave, artefactos y flujo de actividades en el Proceso Unificado de Rational (RUP).
>
> **Curso/área:** Ingeniería de Informática  
> **Tema:** Rational Unified Process (RUP)

## Diapositiva 1 — Portada

![Escudo de la Universidad Nacional de Piura: emblema circular azul con un escudo central, una antorcha y el texto «Universidad Nacional de Piura» y «Perú».](S4_diseno_rup_assets/image1.png)

**Descripción de la imagen:** Escudo institucional de la Universidad Nacional de Piura. Se muestra como identificador visual de la presentación.

## Diapositiva 2 — Estructura bidimensional de RUP: fases y disciplinas (esfuerzo)

![Gráfica cualitativa del esfuerzo de las disciplinas de RUP a través de las fases Inicio, Elaboración, Construcción y Transición.](S4_diseno_rup_assets/image2.png)

**Descripción para interpretación:** La gráfica compara seis disciplinas (filas) con cuatro fases de RUP (eje horizontal). Las curvas representan esfuerzo relativo a lo largo del tiempo; no presentan valores numéricos. Las líneas verticales punteadas marcan hitos entre fases.

- **Modelado de Negocio:** mayor esfuerzo al inicio; disminuye durante Elaboración y es mínimo en las fases posteriores.
- **Requisitos:** esfuerzo alto en Inicio y Elaboración; desciende hacia Construcción.
- **Análisis y Diseño:** crece durante Inicio, alcanza su punto más alto en Elaboración y disminuye durante Construcción.
- **Implementación:** aumenta en Elaboración y alcanza su punto más alto durante Construcción; baja en Transición.
- **Pruebas (Testing):** se intensifica a partir de Elaboración y llega a su mayor esfuerzo durante Construcción y el comienzo de Transición.
- **Despliegue:** se concentra principalmente en Transición.

**Lectura general:** las disciplinas no ocurren de forma aislada. Todas pueden aparecer durante varias fases, pero su intensidad cambia; el trabajo pasa de comprender el negocio y los requisitos a diseñar, implementar, probar y desplegar.

## Diapositiva 3 — El diseño en RUP

> El Diseño en RUP transforma requerimientos conceptuales en especificaciones técnicas de software.

### Propósito del Diseño en RUP

- **Disciplina de Análisis y Diseño:** representa el puente entre la especificación de requisitos (casos de uso) y la implementación del sistema.
- **Definición del «cómo»:** el análisis establece qué debe hacer el sistema; el diseño especifica cómo se construirá tecnológicamente.
- **Especificación técnica:** produce planos detallados de la arquitectura, clases, interfaces, subsistemas, mecanismos de persistencia y distribución física.
- **Mitigación de riesgos:** permite validar la viabilidad técnica y el rendimiento antes de escribir el código de producción a gran escala.

### Principios orientadores del diseño

- **Arquitectura restringida:** el diseño se adapta a las guías arquitectónicas y restricciones definidas por el arquitecto.
- **Desarrollo iterativo e incremental:** el diseño evoluciona progresivamente. En Elaboración se diseña el núcleo arquitectónico; en Construcción se detallan los subsistemas.
- **Modelado en UML:** RUP utiliza el Lenguaje Unificado de Modelado (UML) para representar modelos de objetos, secuencia y despliegue.
- **Mantenibilidad y escalabilidad:** busca alta cohesión y bajo acoplamiento para facilitar cambios y mantenimiento futuro.

## Diapositiva 4 — Transición del análisis al diseño

> La transición de Análisis a Diseño evoluciona el modelo conceptual hacia componentes ejecutables.

| Aspecto | Modelo de Análisis (conceptual) | Modelo de Diseño (técnico) |
|---|---|---|
| Propósito central | Comprender el problema y los requisitos del negocio sin atarse a la tecnología. | Especificar la solución técnica considerando lenguaje, bases de datos y marcos de trabajo. |
| Abstracción de clases | Clases de análisis conceptuales (Boundary, Control, Entity) de grano grueso. | Clases de diseño concretas, interfaces, estructuras de datos, tipos y métodos especificables. |
| Enfoque de realización | Realización conceptual de casos de uso mediante el flujo básico de eventos. | Realización técnica detallada con diagramas de secuencia y colaboración, incluidos los casos de excepción. |
| Entorno de ejecución | Independiente del lenguaje, sistema operativo y arquitectura física. | Considera el entorno de despliegue, hilos, concurrencia, red y persistencia relacional. |

## Diapositiva 5 — Proceso de diseño en RUP

> El proceso de diseño en RUP estructura el desarrollo en cuatro actividades fundamentales.

1. **Definir la arquitectura — Diseñar la Arquitectura de Software**  
   Identificar subsistemas, capas arquitectónicas, marcos de trabajo, mecanismos de persistencia y distribución física en el modelo de despliegue.

2. **Diseñar casos de uso — Realizaciones del Diseño**  
   Refinar los casos de uso del análisis y convertirlos en realizaciones de diseño mediante diagramas de interacción, como secuencia y comunicación.

3. **Diseñar clases — Especificación de Clases e Interfaces**  
   Definir en detalle visibilidad, atributos, operaciones, tipos de parámetros, manejo de excepciones y asociaciones entre clases.

4. **Diseñar persistencia — Base de Datos y Despliegue**  
   Mapear objetos del modelo de diseño a tablas de una base de datos relacional y asignar componentes a nodos físicos.

## Diapositiva 6 — Roles especializados

> Tres roles especializados dirigen la arquitectura, los componentes y la persistencia en RUP.

### Arquitecto de Software — líder técnico de la arquitectura

- Conduce la disciplina de Análisis y Diseño.
- Define la estructura global, las capas, los patrones y los mecanismos arquitectónicos.
- Garantiza la integridad arquitectónica y toma decisiones técnicas clave.
- Produce y mantiene el Documento de Arquitectura de Software (SAD).

### Diseñador de Software — especialista en clases y casos de uso

- Lleva a cabo las realizaciones de casos de uso en el modelo de diseño.
- Especifica las operaciones, los atributos y las relaciones detalladas de clases.
- Asegura la trazabilidad desde los requisitos hasta el diseño.
- Diseña los subsistemas, las interfaces y los contratos de componentes.

### Diseñador de Base de Datos — especialista en persistencia de datos

- Diseña el modelo físico de una base de datos relacional u orientada a objetos.
- Especifica el mapeo objeto-relacional (ORM) entre clases y tablas.
- Optimiza el rendimiento, los índices, las transacciones y los mecanismos de consulta.
- Asegura la integridad y consistencia de los datos almacenados.

## Diapositiva 7 — Artefactos de diseño

> Los artefactos de diseño formalizan la arquitectura, los componentes y la infraestructura física.

- **Modelo de Diseño:** artefacto central que abstrae la solución. Contiene clases de diseño, paquetes, subsistemas e interfaces claramente definidas.
- **Documento de Arquitectura (SAD):** describe las vistas arquitectónicas clave: vista lógica, de implementación, de despliegue y de procesos.
- **Realizaciones de Casos de Uso:** diagramas de secuencia y comunicación que muestran cómo interactúan los objetos para ejecutar cada caso de uso.
- **Modelo de Despliegue:** relaciona los componentes de software con la infraestructura de hardware y los nodos de red donde se ejecutan.

## Diapositiva 8 — Conclusiones del Diseño en RUP

- **Puente entre requisitos e implementación:** ayuda a traducir las necesidades del usuario en código funcional, mantenible y escalable.
- **Enfoque centrado en la arquitectura:** la arquitectura proporciona la estructura sobre la cual se construye el resto del sistema.
- **Trazabilidad:** cada elemento de diseño responde a un requerimiento de análisis y se proyecta hacia un componente de implementación.
- **Reducción de costos de desarrollo:** identificar y resolver fallas de diseño durante Elaboración suele ser mucho menos costoso que corregirlas en producción.