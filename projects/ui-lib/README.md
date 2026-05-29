# Rick & Morty Explorer — UI Component Library

Angular workspace con una librería de componentes reutilizable (`ui-lib`) y una aplicación demo (`demo-app`) que la consume, construida con Angular 17+, TypeScript estricto y Tailwind CSS v3.

---

## Arquitectura

```
my-workspace/
├── projects/
│   ├── ui-lib/          ← Librería de componentes standalone
│   └── demo-app/        ← App que consume la librería
├── angular.json
└── package.json
```

La librería expone todos sus componentes e interfaces desde `public-api.ts`. La demo-app no hace importaciones internas directas — solo consume desde `'ui-lib'`.

El estado de la aplicación (recurso activo, filtro, datos, loading, error) vive en un servicio con signals. Los componentes no hacen llamadas HTTP directas.

---

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Compilar la librería (obligatorio antes de servir la app)
ng build ui-lib

# 3. Levantar la aplicación demo
ng serve demo-app
```

Abrir en el navegador: `http://localhost:4200`

---

## Componentes de la librería

### `<ui-button>`

Botón con variantes visuales, tamaños y estados de carga.

| Tipo | Nombre | Tipo TS | Descripción |
|------|--------|---------|-------------|
| `input()` | `label` | `string` | Texto visible del botón |
| `input()` | `variant` | `'primary' \| 'secondary' \| 'danger'` | Estilo visual |
| `input()` | `size` | `'sm' \| 'md' \| 'lg'` | Tamaño del botón |
| `input()` | `disabled` | `boolean` | Bloquea la interacción |
| `input()` | `loading` | `boolean` | Muestra spinner y bloquea el click |
| `output()` | `clicked` | `void` | Emite solo si no está disabled ni loading |

```html
<ui-button label="Save" variant="primary" size="md" (clicked)="onSave()" />
<ui-button label="Delete" variant="danger" [loading]="isDeleting" (clicked)="onDelete()" />
```

---

### `<ui-card>`

Contenedor con header clickeable y proyección de contenido.

| Tipo | Nombre | Tipo TS | Descripción |
|------|--------|---------|-------------|
| `input()` | `title` | `string` | Título del header |
| `input()` | `subtitle` | `string \| null` | Subtítulo opcional |
| `input()` | `elevation` | `'flat' \| 'raised' \| 'outlined'` | Estilo visual del contenedor |
| `output()` | `headerClicked` | `void` | Emite al hacer clic en el header |
| `ng-content` | — | — | Proyecta contenido arbitrario en el body |

```html
<ui-card title="My Card" subtitle="Optional subtitle" elevation="raised" (headerClicked)="onHeader()">
  <p>Contenido proyectado aquí</p>
</ui-card>
```

---

### `<ui-select>`

Select accesible con two-way binding, estado de carga y placeholder.

| Tipo | Nombre | Tipo TS | Descripción |
|------|--------|---------|-------------|
| `input()` | `options` | `SelectOption[]` | Lista de opciones `{ label, value }` |
| `input()` | `label` | `string` | Etiqueta visible sobre el select |
| `input()` | `placeholder` | `string` | Texto cuando no hay selección |
| `input()` | `loading` | `boolean` | Estado de carga |
| `input()` | `disabled` | `boolean` | Bloquea la interacción |
| `model()` | `value` | `string \| null` | Two-way binding del valor seleccionado |
| `output()` | `selectionChange` | `SelectOption` | Emite el objeto completo al cambiar |

```html
<ui-select
  label="Resource"
  placeholder="Choose one"
  [options]="myOptions"
  [value]="selectedValue()"
  (selectionChange)="onChange($event)"
/>
```

---

### `<ui-table>`

Tabla genérica que no conoce el dominio. Renderiza columnas y emite acciones.

| Tipo | Nombre | Tipo TS | Descripción |
|------|--------|---------|-------------|
| `input()` | `columns` | `TableColumn<T>[]` | Definición de columnas `{ key, header }` |
| `input()` | `rows` | `T[]` | Datos a renderizar |
| `input()` | `loading` | `boolean` | Muestra skeleton rows |
| `input()` | `emptyMessage` | `string` | Mensaje cuando rows está vacío |
| `input()` | `errorMessage` | `string \| null` | Mensaje de error visible en la tabla |
| `output()` | `actionTriggered` | `TableAction` | Emite `{ action: 'view' \| 'delete', row: T }` |

```html
<ui-table
  [columns]="tableColumns()"
  [rows]="$any(data())"
  [loading]="loading()"
  [errorMessage]="error()"
  emptyMessage="No records found."
  (actionTriggered)="onActionTriggered($event)"
/>
```

---

## Decisiones de diseño

**Signals sobre observables en el servicio** — Se optó por signals en lugar de BehaviorSubject para el estado del servicio, ya que Angular 17+ los integra nativamente con OnPush sin necesidad de async pipe ni subscripciones manuales.

**Cache en memoria** — Al cargar un recurso, los resultados se guardan en `_cache` dentro del servicio. El filtro de status opera sobre ese cache sin hacer una nueva petición HTTP, lo que reduce la latencia percibida.

**Tabla genérica sin conocimiento de dominio** — `ui-table` recibe `T[]` y `TableColumn<T>[]`. No sabe si está mostrando personajes o episodios. El componente padre define qué columnas mostrar y cómo interpretar cada acción emitida.

**Tema visual Rick & Morty** — Se usaron colores personalizados en Tailwind (`portal` para el verde característico, `space` para el fondo oscuro, `danger` para los rojos) definidos en `tailwind.config.js`, evitando clases arbitrarias dispersas por el template.

**Filtro de status condicional** — El segundo select solo aparece cuando el recurso activo es `character`, ya que Episodes y Locations no tienen campo `status` en la API. Se maneja con un `computed()` signal llamado `showStatusFilter`.
