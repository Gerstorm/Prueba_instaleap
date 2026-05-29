import { Component, computed, inject, signal } from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { RickMortyService } from './services/rick-morty.service';
import { Card, Select, Table, SelectOption, TableColumn } from 'ui-lib';

/** Claves que se ocultan en el modal de detalle */
const HIDDEN_KEYS = ['image', 'url', 'created', 'episode', 'residents', 'characters', 'location', 'origin'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Card, Select, Table, KeyValuePipe],
  templateUrl: './app.html',
})
export class AppComponent {

  /** ---------- DI ---------- */

  private readonly rickMortyService = inject(RickMortyService);

  /** ---------- STATE ---------- */

  readonly data    = this.rickMortyService.data;
  readonly loading = this.rickMortyService.loading;
  readonly error   = this.rickMortyService.error;

  readonly selectedItem    = signal<Record<string, unknown> | null>(null);
  readonly selectedResource = signal<string>('character');
  readonly selectedStatus   = signal<string | null>(null);

  readonly hiddenKeys = HIDDEN_KEYS;

  /** ---------- SELECT OPTIONS ---------- */

  /** Opciones del primer select (recurso) */
  readonly resourceOptions: SelectOption[] = [
    { label: 'Characters', value: 'character' },
    { label: 'Episodes',   value: 'episode'   },
    { label: 'Locations',  value: 'location'  },
  ];

  /** Opciones del segundo select (filtro de status — solo aplica a Characters) */
  readonly statusOptions: SelectOption[] = [
    { label: 'Alive',   value: 'Alive'   },
    { label: 'Dead',    value: 'Dead'    },
    { label: 'Unknown', value: 'unknown' },
  ];

  /** El filtro de status solo se muestra cuando el recurso es 'character' */
  readonly showStatusFilter = computed(() => this.selectedResource() === 'character');

  /** ---------- COLUMNAS DINÁMICAS ---------- */

  /**
   * Computed signal que devuelve las columnas correctas
   * según el recurso activo. No conoce el dominio — solo define
   * qué keys y headers mostrar.
   */
  readonly tableColumns = computed((): TableColumn<Record<string, unknown>>[] => {
    const resource = this.selectedResource();

    if (resource === 'character') {
      return [
        { key: 'id',      header: '#'       },
        { key: 'name',    header: 'Name'    },
        { key: 'species', header: 'Species' },
        { key: 'status',  header: 'Status'  },
        { key: 'gender',  header: 'Gender'  },
      ];
    }

    if (resource === 'episode') {
      return [
        { key: 'id',       header: '#'        },
        { key: 'name',     header: 'Name'     },
        { key: 'episode',  header: 'Code'     },
        { key: 'air_date', header: 'Air Date' },
      ];
    }

    // location
    return [
      { key: 'id',        header: '#'         },
      { key: 'name',      header: 'Name'      },
      { key: 'type',      header: 'Type'      },
      { key: 'dimension', header: 'Dimension' },
    ];
  });

  /** ---------- CONSTRUCTOR ---------- */

  constructor() {
    this.rickMortyService.loadResource('character');
  }

  /** ---------- HANDLERS ---------- */

  /**
   * Cambia el recurso activo, resetea el filtro de status
   * y hace una nueva petición.
   */
  onResourceChange(option: SelectOption): void {
    const value = option.value;
    this.selectedResource.set(value);
    this.selectedStatus.set(null);
    this.rickMortyService.loadResource(value as 'character' | 'episode' | 'location');
  }

  /**
   * Aplica el filtro de status sobre el recurso actual.
   */
  onStatusChange(option: SelectOption): void {
    const value = option.value as 'Alive' | 'Dead' | 'unknown';
    this.selectedStatus.set(value);
    this.rickMortyService.setFilter(value);
  }

  /** Abre el modal con el item seleccionado. */
  openModal(item: Record<string, unknown>): void {
    this.selectedItem.set(item);
  }

  /** Cierra el modal. */
  closeModal(): void {
    this.selectedItem.set(null);
  }

  /**
   * Maneja las acciones emitidas por la tabla.
   * La tabla no conoce el dominio — el padre interpreta la acción.
   */
  onActionTriggered(event: { action: string; row: Record<string, unknown> }): void {
    if (event.action === 'view') {
      this.openModal(event.row);
      return;
    }

    if (event.action === 'delete') {
      const name = String(event.row['name'] ?? 'this item');
      const confirmed = confirm(`Delete ${name}?`);
      if (!confirmed) return;

      this.rickMortyService.removeItem(event.row);
    }
  }
}