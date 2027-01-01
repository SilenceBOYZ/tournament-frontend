import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  model,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { Overlay, OverlayModule, ScrollStrategy } from '@angular/cdk/overlay';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { LucideCalendar } from '@lucide/angular';
import { cn } from 'cn';
import { Button } from '@shared/ui/button/button';
import { DatePicker, type DatePickerSize } from '@shared/ui/date-picker/date-picker';
import { formatDate, laterOf, toDate } from '@shared/ui/date-picker/date-utils';

/** Committed (or in-progress) value. Either end may be `null`. */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

const EMPTY_RANGE: DateRange = { start: null, end: null };

const SIZE_CLASSES: Record<DatePickerSize, string> = {
  sm: 'min-h-8 px-2.5',
  md: 'min-h-9 px-3',
  lg: 'min-h-10 px-4',
};

/**
 * Date-range filter/field: a trigger that opens a panel with two `app-date-picker`s
 * (From / To) and Clear / Apply. Nothing is committed until Apply; Escape or an
 * outside click discards the draft.
 *
 *   <app-date-range-picker [(value)]="range" />
 *   <app-date-range-picker [formControl]="tournamentDates" />
 *
 * Rules (this component owns them, the pickers know nothing about ranges):
 *  - picking a start after the current end clears the end;
 *  - picking an end before the start is rejected with `endBeforeStartMessage`;
 *  - Apply needs both ends or neither (`incompleteRangeMessage`).
 *
 * All copy is an input with an English default — pass translated strings (`t('…')`).
 * Use `[[start]]` / `[[end]]` (not `{{ }}`) in `rangeLabelTemplate`: Transloco would
 * strip `{{ }}` tokens before this component sees them.
 */
@Component({
  selector: 'app-date-range-picker',
  imports: [
    OverlayModule,
    A11yModule,
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Button,
    DatePicker,
    LucideCalendar,
  ],
  templateUrl: './date-range-picker.html',
  host: { 'data-slot': 'date-range-picker', class: 'inline-block max-w-full' },
})
export class DateRangePicker implements ControlValueAccessor, OnInit {
  readonly value = model<DateRange>(EMPTY_RANGE);
  readonly disabled = input(false);
  readonly startDisabled = input(false);
  readonly endDisabled = input(false);
  /** Forces the red error state. A bound FormControl turns it on by itself when invalid + touched. */
  readonly invalid = input(false);
  readonly size = input<DatePickerSize>('md');
  readonly ariaLabel = input<string | null>(null);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly locale = input<string | undefined>(undefined);

  // Copy
  readonly placeholder = input('Select date range');
  readonly rangeLabelTemplate = input('[[start]] – [[end]]');
  readonly fromLabel = input('From date');
  readonly toLabel = input('To date');
  readonly emptyFieldText = input('Select date');
  readonly clearLabel = input('Clear');
  readonly applyLabel = input('Apply');
  readonly previousMonthLabel = input('Previous month');
  readonly nextMonthLabel = input('Next month');
  readonly previousYearLabel = input('Previous year');
  readonly nextYearLabel = input('Next year');
  readonly weekdayLabels = input<readonly string[]>(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
  readonly firstDayOfWeek = input(1);
  /** External validation message, shown above Clear / Apply. Wins over the built-in ones. */
  readonly errorMessage = input('');
  readonly incompleteRangeMessage = input('Select both a start and end date.');
  readonly endBeforeStartMessage = input('End date must be on or after the start date.');

  private readonly destroyRef = inject(DestroyRef);
  private readonly overlay = inject(Overlay);
  /** Scrolling the page closes the popup instead of dragging it along (like a native <select>). */
  protected readonly scrollStrategy: ScrollStrategy = this.overlay.scrollStrategies.close();

  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private onChange: (value: DateRange) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly formDisabled = signal(false);
  private readonly controlTick = signal(0);

  protected readonly popupExpanded = signal(false);
  protected readonly draftStart = signal<Date | null>(null);
  protected readonly draftEnd = signal<Date | null>(null);
  private readonly applyError = signal<string | null>(null);

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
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

  protected readonly isApplied = computed(() => !!this.value().start || !!this.value().end);

  protected readonly displayError = computed(() => this.errorMessage().trim() || this.applyError());

  protected readonly triggerLabel = computed(() => {
    const { start, end } = this.value();
    if (!start && !end) return this.placeholder();
    return this.rangeLabelTemplate()
      .replace('[[start]]', start ? formatDate(start) : '…')
      .replace('[[end]]', end ? formatDate(end) : '…');
  });

  protected readonly triggerClass = computed(() =>
    cn(
      'flex w-full min-w-48 items-center justify-between gap-2 rounded-sm border border-input bg-transparent py-1 text-left text-sm shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30',
      'focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/50',
      SIZE_CLASSES[this.size()],
      this.isDisabled()
        ? 'cursor-not-allowed bg-muted text-muted-foreground dark:bg-muted'
        : 'cursor-pointer',
      this.popupExpanded() && 'border-primary ring-[3px] ring-primary/50',
      this.showInvalid() &&
        'border-destructive ring-destructive/20 focus-visible:border-destructive focus-visible:ring-destructive/20 dark:ring-destructive/40',
    ),
  );

  /** The End calendar can't go before the chosen start. */
  protected readonly endMinDate = computed(() => laterOf(this.minDate(), this.draftStart()));

  // --- ControlValueAccessor ---------------------------------------------------

  writeValue(value: unknown): void {
    const range = (value ?? EMPTY_RANGE) as Partial<Record<'start' | 'end', unknown>>;
    this.value.set({ start: toDate(range.start), end: toDate(range.end) });
  }

  registerOnChange(fn: (value: DateRange) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  // --- Popup --------------------------------------------------------------------

  protected onExpandedChange(expanded: boolean): void {
    if (this.isDisabled()) return;
    const wasOpen = this.popupExpanded();
    this.popupExpanded.set(expanded);
    if (expanded) {
      this.draftStart.set(this.value().start);
      this.draftEnd.set(this.value().end);
      this.applyError.set(null);
    } else if (wasOpen) {
      this.onTouched();
    }
  }

  protected onStartSelected(date: Date | null): void {
    if (!date) return;
    this.applyError.set(null);
    this.draftStart.set(date);
    const end = this.draftEnd();
    if (end && date.getTime() > end.getTime()) this.draftEnd.set(null);
  }

  protected onEndSelected(date: Date | null): void {
    if (!date) return;
    const start = this.draftStart();
    if (start && date.getTime() < start.getTime()) {
      this.applyError.set(this.endBeforeStartMessage());
      return;
    }
    this.applyError.set(null);
    this.draftEnd.set(date);
  }

  protected onClear(): void {
    this.draftStart.set(null);
    this.draftEnd.set(null);
    this.applyError.set(null);
  }

  protected onApply(): void {
    const start = this.draftStart();
    const end = this.draftEnd();
    if (!start !== !end) {
      this.applyError.set(this.incompleteRangeMessage());
      return;
    }
    const range: DateRange = { start, end };
    this.value.set(range);
    this.onChange(range);
    this.onExpandedChange(false);
  }
}
