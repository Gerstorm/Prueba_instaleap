/**
 * Representa una opción individual del componente ui-select.
 */
export interface SelectOption {
  /** Texto visible para el usuario. */
  label: string;
  /** Valor interno que se emite al seleccionar. */
  value: string;
}