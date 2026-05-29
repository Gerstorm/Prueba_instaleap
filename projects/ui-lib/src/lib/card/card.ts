import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

type CardElevation = 'flat' | 'raised' | 'outlined';

@Component({
  selector: 'ui-card',
  standalone: true,
  templateUrl: './card.html',
  styleUrl: './card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Card {

  /** ---------- INPUTS ---------- */

  title = input.required<string>();
  subtitle = input<string | null>(null);
  elevation = input<CardElevation>('raised');

  /** ---------- OUTPUT ---------- */

  headerClicked = output<void>();

  /** ---------- STYLES ---------- */

  cardClasses = computed(() => {
    const base =
      'rounded-2xl p-6 transition-all duration-300 backdrop-blur-sm';

    const elevations: Record<CardElevation, string> = {
      flat: 'bg-slate-800',

      raised:
        'bg-slate-900 shadow-2xl shadow-portal/10 border border-slate-700',

      outlined:
        'border border-portal bg-transparent',
    };

    return `${base} ${elevations[this.elevation()]}`;
  });

  /** ---------- ACTION ---------- */

  onHeaderClick(): void {
    this.headerClicked.emit();
  }
}