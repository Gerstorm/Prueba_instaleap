import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of } from 'rxjs';

/** ---------- TIPOS ---------- */

interface ApiResponse<T> {
  results: T[];
}

export type ResourceType = 'character' | 'episode' | 'location';
export type StatusFilter = 'Alive' | 'Dead' | 'unknown';

/** ---------- INTERFACES DE DOMINIO ---------- */

export interface Character {
  id: number;
  name: string;
  species: string;
  status: StatusFilter;
  gender: string;
  image?: string;
  url: string;
  created: string;
}

export interface Episode {
  id: number;
  name: string;
  episode: string;
  air_date: string;
  url: string;
  created: string;
}

export interface Location {
  id: number;
  name: string;
  type: string;
  dimension: string;
  url: string;
  created: string;
}

export type RickResource = Character | Episode | Location;

/** ---------- SERVICIO ---------- */

@Injectable({ providedIn: 'root' })
export class RickMortyService {

  private readonly apiUrl = 'https://rickandmortyapi.com/api';

  /** ---------- STATE (signals encapsuladas) ---------- */

  /** Cache completo devuelto por la API */
  private readonly _cache  = signal<RickResource[]>([]);

  /** Recurso activo */
  readonly resource = signal<ResourceType>('character');

  /** Filtro de status aplicado */
  readonly filter   = signal<StatusFilter | null>(null);

  /** Datos filtrados expuestos a los componentes (solo lectura) */
  readonly data     = signal<RickResource[]>([]);

  /** Estado de carga */
  readonly loading  = signal(false);

  /** Mensaje de error o null */
  readonly error    = signal<string | null>(null);

  constructor(private readonly http: HttpClient) {}

  /** ---------- CARGA ---------- */

  /**
   * Carga los resultados del endpoint indicado.
   * Resetea el filtro de status antes de hacer la petición.
   *
   * @param resource - Tipo de recurso a cargar.
   */
  loadResource(resource: ResourceType): void {
    this.resource.set(resource);
    this.filter.set(null);   // ← resetea el filtro al cambiar recurso
    this.loading.set(true);
    this.error.set(null);

    this.http
      .get<ApiResponse<RickResource>>(`${this.apiUrl}/${resource}`)
      .pipe(
        catchError(() => {
          this.error.set(`Failed to load ${resource}. Check your connection and try again.`);
          return of({ results: [] as RickResource[] });
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe((response) => {
        this._cache.set(response.results);
        this._applyFilter();
      });
  }

  /** ---------- FILTRO ---------- */

  /**
   * Aplica el filtro de status sobre el cache actual.
   *
   * @param filter - 'Alive' | 'Dead' | 'unknown'
   */
  setFilter(filter: StatusFilter): void {
    this.filter.set(filter);
    this._applyFilter();
  }

  /** ---------- ELIMINACIÓN ---------- */

  /**
   * Elimina un item del estado local (no persiste en la API).
   *
   * @param item - El registro a eliminar.
   */
removeItem(item: Record<string, unknown>): void {
  const updated = this._cache().filter((r) => r.id !== (item['id'] as number));
  this._cache.set(updated);
  this._applyFilter();
}

  /** ---------- PRIVADO ---------- */

  /**
   * Filtra el cache según el status activo y actualiza data.
   * Si no hay filtro activo, expone el cache completo.
   */
  private _applyFilter(): void {
    const currentFilter = this.filter();

    if (!currentFilter) {
      this.data.set(this._cache());
      return;
    }

    this.data.set(
      this._cache().filter((item) =>
        'status' in item
          ? (item as Character).status.toLowerCase() === currentFilter.toLowerCase()
          : true
      )
    );
  }
}