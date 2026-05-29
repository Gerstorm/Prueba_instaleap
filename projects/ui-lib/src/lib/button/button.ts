import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

type ButtonVariant = 'primary' | 'secondary' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-button',
  standalone: true,
  templateUrl: './button.html',
  styleUrl: './button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button {

  /** ---------- INPUTS ---------- */

  label = input.required<string>();
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  disabled = input(false);
  loading = input(false);

  /** ---------- OUTPUT ---------- */

  clicked = output<void>();

  /** ---------- COMPUTED CLASSES ---------- */

  buttonClasses = computed(() => {
    const base =
      'rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2';

    const variants: Record<ButtonVariant, string> = {
      primary:
        'bg-portal text-space hover:opacity-90 shadow-lg shadow-portal/30',

      secondary:
        'bg-slate-700 text-white hover:bg-slate-600',

      danger:
        'bg-danger text-white hover:bg-red-500',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-5 py-3 text-base',
      lg: 'px-7 py-4 text-lg',
    };

    const state =
      this.disabled() || this.loading()
        ? 'opacity-50 cursor-not-allowed'
        : 'cursor-pointer';

    return `${base} ${variants[this.variant()]} ${sizes[this.size()]} ${state}`;
  });

  /** ---------- CLICK ---------- */

  handleClick(): void {
    if (this.disabled() || this.loading()) return;

    this.clicked.emit();
  }
}