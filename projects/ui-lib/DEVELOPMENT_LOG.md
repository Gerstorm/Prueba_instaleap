# Development Log

Bitácora del proceso de desarrollo de la prueba técnica.

---

## Punto de partida

Al recibir el documento de la prueba, lo primero que hice fue leerlo completo con calma y también apoyarme en ChatGPT para entender mejor el alcance. El objetivo era identificar qué tecnologías conocía, cuáles eran nuevas para mí y por dónde era más lógico empezar.

Las tecnologías principales — Angular workspace, Signals API, Tailwind CSS — eran en su mayoría nuevas o poco familiares. Eso generó algo de inseguridad al inicio, pero decidí avanzar por partes en lugar de intentar entender todo al mismo tiempo.

---

## Decisiones iniciales

Empecé por la estructura del workspace y la librería `ui-lib`, ya que era la base sobre la que todo lo demás dependía. Antes de escribir código, revisé la documentación de Angular libraries y la guía de Signals API para tener claridad sobre cómo debían funcionar `input()`, `output()` y `model()`.

Decidí construir los componentes en este orden: Button → Card → Select → Table, de menor a mayor complejidad, para poder reutilizar los anteriores en los siguientes.

---

## Retos encontrados

### 1. Entender la Signals API de Angular 17+

El mayor reto conceptual fue comprender la diferencia entre `signal()`, `computed()` y `model()`, y cuándo usar cada uno. Al principio no tenía claro por qué `computed()` era mejor que calcular el valor directamente en el template.

**Solución:** Después de leer ejemplos y experimentar, entendí que `computed()` se recalcula automáticamente cuando cambia cualquier signal que dependa, sin necesidad de lógica adicional. Eso lo usé para `tableColumns` y `showStatusFilter`, que dependen de `selectedResource`.

### 2. Importaciones entre librería y demo-app

Uno de los errores más frecuentes fue intentar importar componentes de `ui-lib` con rutas relativas internas (`../../ui-lib/src/lib/...`). Esto funciona en desarrollo local pero no respeta el contrato de la librería.

**Solución:** Compilar la librería con `ng build ui-lib` primero, y luego importar siempre desde `'ui-lib'` usando el nombre del paquete definido en `package.json`. A partir de ahí los imports quedaron limpios.

### 3. Conflicto de exports en public-api.ts

`TableAction` estaba exportado dos veces: una desde `table.ts` (como interface inline) y otra desde `table-action.interface.ts`. Esto causaba un error de compilación en `ng build ui-lib`.

**Solución:** Se eliminó la exportación duplicada de `public-api.ts` y se dejó `TableAction` únicamente en `table.ts`, que es donde se usa y donde tiene más sentido que viva.

### 4. Tipado estricto con generics en la tabla

La tabla es genérica (`Table<T>`), pero Angular no puede inferir `T` directamente desde el template cuando el tipo viene del servicio como `RickResource[]`. Esto generaba un error de tipo en `[rows]="data()"`.

**Solución:** Se usó `$any(data())` en el template para indicarle a Angular que confíe en el tipo en tiempo de ejecución. Es un workaround aceptable cuando el genérico no puede resolverse estáticamente desde el template.

### 5. Estado de error no visible

Inicialmente el error se mostraba como un div manual en `app.html`, fuera de la tabla. La prueba pide que el estado de error sea visible dentro de la tabla como uno de sus cuatro estados (loading, empty, error, data).

**Solución:** Se movió la lógica de error al template de `table.html` usando `errorMessage` como input, y se eliminó el div manual del template principal.

---

## Uso de herramientas de IA

Durante el desarrollo se usaron dos herramientas: ChatGPT al inicio para entender el alcance de la prueba, y Claude (Anthropic) como asistente principal durante el desarrollo.

### ChatGPT
- **Prompt usado:** Se le pidió que explicara el documento de la prueba y listara las tecnologías involucradas.
- **Qué se aceptó:** La lectura general del documento y la identificación de conceptos clave.
- **Qué se rechazó:** Las sugerencias de código generadas no se usaron directamente porque no aplicaban las convenciones de Angular 17+ correctamente (usaba `@Input()` en lugar de `input()`, y no generaba componentes standalone).

### Claude (Anthropic)
- **Prompt principal:** Se compartió el PDF de la prueba y el código existente, y se pidió un diagnóstico de qué faltaba y qué estaba mal según los requisitos.
- **Qué se aceptó:** La estructura de `app.ts` con `computed()` signals para columnas y filtro condicional, la refactorización del servicio para encapsular el estado, los skeleton rows en `table.html`, y la corrección de los imports entre librería y demo-app.
- **Qué se rechazó o modificó:** Las rutas de importación iniciales que Claude generó con rutas relativas internas no funcionaron y se corrigieron usando el nombre del paquete `'ui-lib'`. El cast `$any()` fue una solución propuesta por Claude que se evaluó y se aceptó como workaround válido dado que el problema es una limitación del template compiler, no un error de lógica.

### Reflexión sobre el uso de IA

Usar IA como asistente fue clave para avanzar en una prueba con tecnologías poco familiares. Sin embargo, el proceso no fue de copiar y pegar — cada bloque de código generado requirió entenderlo, probarlo y en varios casos corregirlo cuando no compilaba o no se ajustaba a la estructura del proyecto. Los errores de compilación fueron los mejores maestros: cada uno obligó a entender por qué fallaba antes de poder corregirlo.

---

## Resultado final

La aplicación cumple con los requisitos principales de la prueba:

- Cuatro componentes en `ui-lib` con Signals API, OnPush y standalone
- Flujo completo: selección de recurso, filtro de status, tabla con cuatro estados, modal de detalle
- Estado manejado en servicio con signals, sin llamadas HTTP desde los componentes
- Tema visual inspirado en Rick & Morty con Tailwind CSS v3
- Cero uso de `any` en la lógica de negocio
- Commits atómicos y descriptivos siguiendo Conventional Commits