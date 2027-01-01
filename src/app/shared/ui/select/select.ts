import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  model,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { cn } from 'cn';
import { Typo } from '@shared/ui/typography/typography';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

/** Field heights match Input/Button/DatePicker (h-8 / h-9 / h-10). */
const SIZE_CLASSES: Record<SelectSize, string> = {
  sm: 'h-8 px-2.5',
  md: 'h-9 px-3',
  lg: 'h-10 px-4',
};

/** Open below the field; flip above when there's no room. 4px gap either way. */
const POPUP_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
];

/**
 * Dropdown select — single or multiple. Built on Angular Aria's combobox + listbox
 * ("select" / "multiselect" patterns), styled like shadcn/ui <Select>.
 *
 *   <app-select label="Gender" [options]="genders" [formControl]="gender" />
 *   <app-select label="Positions" [options]="positions" multiple [formControl]="positions" />
 *   <app-select [options]="groups" [(value)]="group" />
 *
 * Value: single → `T | null`; multiple → `T[]`. Use primitive values (string/number):
 * the listbox compares values with `===`.
 *
 * Keyboard: Enter/Space/ArrowDown open; arrows move; Enter/Space pick (multiple: toggle,
 * the popup stays open); type a letter to jump; Escape closes.
 */
@Component({
  selector: 'app-select',
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Listbox,
    Option,
    OverlayModule,
    LucideCheck,
    LucideChevronDown,
    Typo,
  ],
  templateUrl: './select.html',
  host: {
    'data-slot': 'select',
    class: 'flex flex-col gap-2',
  },
})
export class Select<T = string> implements ControlValueAccessor, OnInit {
  readonly options = input<readonly SelectOption<T>[]>([]);
  readonly value = model<T | T[] | null>(null);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false);
  /** Forces the red error state. A bound FormControl turns it on by itself when invalid + touched. */
  readonly invalid = input(false);
  readonly size = input<SelectSize>('md');
  readonly label = input('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input('Select an option');
  /** Multiple: shown after the first picked label. `[[count]]` = the number of other picks. */
  readonly moreLabel = input('+[[count]] more');
  readonly emptyText = input('No options');

  protected readonly positions = POPUP_POSITIONS;

  private readonly combobox = viewChild<Combobox>('combobox');
  private readonly listbox = viewChild<Listbox<T>>('listbox');
  private readonly destroyRef = inject(DestroyRef);

  /** The FormControl bound on <app-select>, if any. */
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private onChange: (value: T | T[] | null) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly formDisabled = signal(false);
  /** Bumped on every FormControl event (value/status/touched), so computeds re-read its state. */
  private readonly controlTick = signal(0);

  protected readonly popupExpanded = signal(false);

  /** What the listbox sees — always an array. Follows `value`, and the listbox writes into it. */
  protected readonly listValues = linkedSignal<T[]>(() => toArray(this.value()));

  constructor() {
    // Register as the control's value accessor (instead of NG_VALUE_ACCESSOR, which would
    // make injecting NgControl circular) — same trick lets us read invalid/touched.
    if (this.ngControl) this.ngControl.valueAccessor = this;

    // Focus stays on the field (activedescendant), so the list won't scroll by itself.
    afterRenderEffect(() => this.listbox()?.scrollActiveItemIntoView({ block: 'nearest' }));
  }

  ngOnInit(): void {
    this.ngControl?.control?.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.controlTick.update((tick) => tick + 1));
  }

  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  protected readonly showInvalid = computed(() => {
    this.controlTick();
    return this.invalid() || (!!this.ngControl?.invalid && !!this.ngControl.touched);
  });

  private readonly selectedOptions = computed(() => {
    const picked = this.listValues();
    return this.options().filter((option) => picked.includes(option.value));
  });

  protected readonly hasValue = computed(() => this.selectedOptions().length > 0);

  protected readonly displayLabel = computed(
    () => this.selectedOptions()[0]?.label ?? this.placeholder(),
  );

  /** Multiple only: "+2 more" when more than one option is picked. */
  protected readonly moreText = computed(() => {
    const others = this.selectedOptions().length - 1;
    return this.multiple() && others > 0
      ? this.moreLabel().replace('[[count]]', String(others))
      : '';
  });

  protected readonly triggerClass = computed(() =>
    cn(
      'flex w-full min-w-0 items-center justify-between gap-2 rounded-sm border border-input bg-transparent text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none select-none dark:bg-input/30',
      'focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/50',
      SIZE_CLASSES[this.size()],
      this.isDisabled()
        ? 'cursor-not-allowed bg-muted text-muted-foreground dark:bg-muted'
        : 'cursor-pointer dark:hover:bg-input/50',
      this.popupExpanded() && 'border-primary ring-[3px] ring-primary/50',
      this.showInvalid() &&
        'border-destructive ring-destructive/20 focus-visible:border-destructive focus-visible:ring-destructive/20 dark:ring-destructive/40',
    ),
  );

  protected readonly chevronClass = computed(() =>
    cn(
      'size-4 shrink-0 text-muted-foreground opacity-50 transition-transform',
      this.popupExpanded() && 'rotate-180',
    ),
  );

  // --- ControlValueAccessor ---------------------------------------------------

  writeValue(value: T | T[] | null): void {
    this.value.set(this.multiple() ? toArray(value) : (toArray(value)[0] ?? null));
  }

  registerOnChange(fn: (value: T | T[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  // --- Selection ----------------------------------------------------------------

  /** The listbox changed its selection (click, Enter or Space). */
  protected onListValueChange(picked: T[]): void {
    if (this.multiple()) {
      this.commit([...picked]);
      return;
    }
    // Single: the listbox toggles, so re-picking the current option would clear it.
    // A select keeps the pick instead — put it back and just close.
    const next = picked[picked.length - 1] ?? this.value();
    this.listValues.set(toArray(next));
    if (next !== this.value()) this.commit(next as T | null);
    this.close();
    this.combobox()?.element.focus();
  }

  private commit(next: T | T[] | null): void {
    this.value.set(next);
    this.onChange(next);
  }

  // --- Open / close ----------------------------------------------------------------

  protected onExpandedChange(expanded: boolean): void {
    if (this.isDisabled()) return;
    if (expanded) this.popupExpanded.set(true);
    else this.close();
  }

  /** Clicks outside the popup close it — except on the field, which toggles it itself. */
  protected onOutsideClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (target && this.combobox()?.element.contains(target)) return;
    this.close();
  }

  private close(): void {
    if (!this.popupExpanded()) return;
    this.popupExpanded.set(false);
    this.onTouched();
  }
}

function toArray<T>(value: T | T[] | null | undefined): T[] {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? [...value] : [value];
}
