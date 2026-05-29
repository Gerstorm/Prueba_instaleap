import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
} from '@angular/core';

import { SelectOption } from '../models/select-option.interface';

@Component({
  selector: 'ui-select',
  standalone: true,
  templateUrl: './select.html',
  styleUrl: './select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Select {
  /** ---------- INPUTS ---------- */

  options = input<SelectOption[]>([]);
  label = input.required<string>();
  placeholder = input('Select option');
  loading = input(false);
  disabled = input(false);

  /** ---------- MODEL ---------- */

  value = model<string | null>(null);

  /** ---------- OUTPUT ---------- */

  selectionChange = output<SelectOption>();

  /** ---------- HANDLER ---------- */

  onSelectionChange(event: Event): void {
    const target = event.target as HTMLSelectElement;

    const selectedValue = target.value || null;

    this.value.set(selectedValue);

    const selectedOption =
      this.options().find(o => o.value === selectedValue) ?? null;

    this.selectionChange.emit(selectedOption as SelectOption);
  }
}