/**
 * Define una columna de la tabla genérica.
 *
 * @template T - Tipo del objeto fila. La key debe ser una propiedad existente.
 */
export interface TableColumn<T> {
  /** Propiedad del objeto fila a renderizar en esta columna. */
  key: keyof T & string;
  /** Texto visible en el encabezado de la columna. */
  header: string;
}