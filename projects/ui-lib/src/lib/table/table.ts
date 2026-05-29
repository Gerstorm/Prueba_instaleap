import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import { Button } from '../button/button';
import { TableColumn } from '../models/table-column.interface';

/** Acción emitida por la tabla hacia el componente padre. */
export interface TableAction {
  action: 'view' | 'delete';
  row: Record<string, unknown>;
}

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [Button],
  templateUrl: './table.html',
  styleUrl: './table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Table<T extends Record<string, unknown>> {

  /** ---------- INPUTS ---------- */

  /** Definición de columnas a renderizar. */
  columns = input<TableColumn<T>[]>([]);

  /** Filas de datos a mostrar. */
  rows = input<T[]>([]);

  /** Muestra skeleton rows en lugar de los datos reales. */
  loading = input(false);

  /** Mensaje cuando rows está vacío y no hay error. */
  emptyMessage = input('No data available');

  /** Mensaje de error de red visible dentro de la tabla. */
  errorMessage = input<string | null>(null);

  /** ---------- OUTPUT ---------- */

  /**
   * Emite cuando el usuario pulsa View o Delete.
   * El padre es responsable de interpretar la acción.
   */
  actionTriggered = output<TableAction>();

  /** ---------- HANDLERS ---------- */

  /**
   * Emite la acción 'view' con el registro pulsado.
   * @param row - Fila seleccionada.
   */
  onView(row: T): void {
    this.actionTriggered.emit({ action: 'view', row });
  }

  /**
   * Emite la acción 'delete' con el registro pulsado.
   * La eliminación real es responsabilidad del padre.
   * @param row - Fila a eliminar.
   */
  onDelete(row: T): void {
    this.actionTriggered.emit({ action: 'delete', row });
  }

  /** trackBy por índice para el @for de filas. */
  trackByIndex(index: number): number {
    return index;
  }

  /** Array de N elementos para renderizar N skeleton rows. */
  readonly skeletonRows = Array.from({ length: 6 });
}