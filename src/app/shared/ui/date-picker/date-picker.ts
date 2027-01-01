import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Grid, GridCell, GridCellWidget, GridRow } from '@angular/aria/grid';
import { LucideCalendar, LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import { cn } from 'cn';
import { Button } from '@shared/ui/button/button';
import { Typo } from '@shared/ui/typography/typography';
import {
  addMonths,
  buildWeeks,
  formatDate,
  isSameDay,
  startOfDay,
  toDate,
} from '@shared/ui/date-picker/date-utils';

export type DatePickerSize = 'sm' | 'md' | 'lg';

/** Field heights match Input/Button (h-8 / h-9 / h-10). */
const SIZE_CLASSES: Record<DatePickerSize, string> = {
  sm: 'h-8 px-2.5',
  md: 'h-9 px-3',
  lg: 'h-10 px-4',
};

/** Minimum gap (px) kept between the popup and the viewport edges. */
const VIEWPORT_MARGIN = 8;
/** Matches the popup's `mt-2` / `mb-2` gap to the field. */
const POPUP_GAP = 8;

/**
 * Single-date picker: a field that opens a calendar popup.
 * Built on Angular Aria's combobox + grid ("datepicker grid" pattern).
 *
 *   <app-date-picker label="Start date" [formControl]="startDate" />
 *   <app-date-picker [(value)]="date" [minDate]="today" />
 *
 * Works with Angular forms ([formControl], formControlName, ngModel) or with
 * `[(value)]`. The value is a `Date` (time 00:00) or `null`; writing an ISO
 * string from the API into the control is accepted and turned into a Date.
 *
 * Keyboard: Tab into the calendar, arrows move between days, Enter/Space pick,
 * Escape closes. Click the month heading to jump to another month/year.
 */
@Component({
  selector: 'app-date-picker',
  imports: [
    NgTemplateOutlet,
    A11yModule,
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Grid,
    GridRow,
    GridCell,
    GridCellWidget,
    Button,
    LucideCalendar,
    LucideChevronLeft,
    LucideChevronRight,
    Typo,
  ],
  templateUrl: './date-picker.html',
  host: {
    'data-slot': 'date-picker',
    class: 'relative flex flex-col gap-2',
    '(window:resize)': 'onViewportResize()',
  },
})
export class DatePicker implements ControlValueAccessor, OnInit {
  readonly value = model<Date | null>(null);
  readonly disabled = input(false);
  /** Forces the red error state. A bound FormControl turns it on by itself when invalid + touched. */
  readonly invalid = input(false);
  readonly size = input<DatePickerSize>('md');
  readonly label = input('');
  readonly ariaLabel = input<string | null>(null);
  readonly placeholder = input('Select date');
  /** Days outside [minDate, maxDate] are disabled (not clickable, skipped by the arrow keys). */
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  /** `Intl` locale for month names (e.g. 'vi-VN'). Default = the browser's locale. */
  readonly locale = input<string | undefined>(undefined);
  readonly previousMonthLabel = input('Previous month');
  readonly nextMonthLabel = input('Next month');
  readonly previousYearLabel = input('Previous year');
  readonly nextYearLabel = input('Next year');
  /** Must start on `firstDayOfWeek`. */
  readonly weekdayLabels = input<readonly string[]>(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);
  /** 0 = Sunday, 1 = Monday (default — the week starts on Monday in Vietnam). */
  readonly firstDayOfWeek = input(1);
  /** `'right'` anchors the popup to the field's right edge. */
  readonly align = input<'left' | 'right'>('left');

  private readonly trigger = viewChild<Combobox>('combobox');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /** The FormControl bound on <app-date-picker>, if any. */
  private readonly ngControl = inject(NgControl, { self: true, optional: true });
  private onChange: (value: Date | null) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly formDisabled = signal(false);
  /** Bumped on every FormControl event (value/status/touched), so computeds re-read its state. */
  private readonly controlTick = signal(0);

  protected readonly popupExpanded = signal(false);
  private readonly popupShiftX = signal(0);
  private readonly popupPlacement = signal<'below' | 'above'>('below');
  protected readonly viewMonth = signal(startOfDay(new Date()));
  protected readonly pickerView = signal<'days' | 'months'>('days');
  protected readonly monthsViewYear = signal(new Date().getFullYear());

  constructor() {
    // Register as the control's value accessor (instead of NG_VALUE_ACCESSOR, which would
    // make injecting NgControl circular) — same trick lets us read invalid/touched.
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

  protected readonly monthLabel = computed(() =>
    new Intl.DateTimeFormat(this.locale(), { month: 'long', year: 'numeric' }).format(
      this.viewMonth(),
    ),
  );

  protected readonly weeks = computed(() => buildWeeks(this.viewMonth(), this.firstDayOfWeek()));

  protected readonly monthShortNames = computed(() => {
    const format = new Intl.DateTimeFormat(this.locale(), { month: 'short' });
    return Array.from({ length: 12 }, (_, month) => format.format(new Date(2000, month, 1)));
  });

  protected readonly displayValue = computed(() => {
    const date = this.value();
    return date ? formatDate(date) : this.placeholder();
  });

  protected readonly fieldClass = computed(() =>
    cn(
      'flex w-full min-w-0 items-center justify-between gap-2 rounded-sm border border-input bg-transparent text-sm shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30',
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

  protected readonly popupClass = computed(() =>
    cn(
      'absolute z-50 w-72 max-w-[calc(100vw-1rem)] rounded-md border bg-popover p-3 text-popover-foreground shadow-md outline-none',
      this.popupPlacement() === 'above' ? 'bottom-full mb-2' : 'top-full mt-2',
      this.align() === 'right' ? 'right-0' : 'left-0',
    ),
  );

  protected readonly popupTransform = computed(() => {
    const shift = this.popupShiftX();
    return shift ? `translateX(${shift}px)` : null;
  });

  // --- ControlValueAccessor ---------------------------------------------------

  writeValue(value: unknown): void {
    this.value.set(toDate(value));
  }

  registerOnChange(fn: (value: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  // --- Day grid -----------------------------------------------------------------

  protected isDisabledDay(date: Date): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    if (min && date.getTime() < startOfDay(min).getTime()) return true;
    if (max && date.getTime() > startOfDay(max).getTime()) return true;
    return false;
  }

  protected dayCellClass(date: Date): string {
    const disabled = this.isDisabledDay(date);
    const selected = isSameDay(date, this.value());
    const today = isSameDay(date, new Date());
    return cn(
      'flex size-9 items-center justify-center rounded-sm text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
      disabled
        ? 'cursor-not-allowed bg-muted text-muted-foreground opacity-60'
        : 'cursor-pointer hover:bg-accent hover:text-accent-foreground',
      !disabled && today && !selected && 'bg-accent font-semibold text-accent-foreground',
      !disabled &&
        selected &&
        'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
    );
  }

  // --- Month grid ----------------------------------------------------------------

  protected isMonthDisabled(month: number): boolean {
    const index = this.monthsViewYear() * 12 + month;
    const min = this.minDate();
    const max = this.maxDate();
    if (min && index < min.getFullYear() * 12 + min.getMonth()) return true;
    if (max && index > max.getFullYear() * 12 + max.getMonth()) return true;
    return false;
  }

  protected monthCellClass(month: number): string {
    const disabled = this.isMonthDisabled(month);
    const view = this.viewMonth();
    const selected = view.getFullYear() === this.monthsViewYear() && view.getMonth() === month;
    return cn(
      'flex h-10 items-center justify-center rounded-sm text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
      disabled
        ? 'cursor-not-allowed bg-muted text-muted-foreground opacity-60'
        : 'cursor-pointer hover:bg-accent hover:text-accent-foreground',
      !disabled &&
        selected &&
        'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
    );
  }

  // --- Open / close ----------------------------------------------------------------

  protected onTriggerExpandedChange(expanded: boolean): void {
    if (this.isDisabled()) return;
    const wasOpen = this.popupExpanded();
    this.popupExpanded.set(expanded);
    if (expanded) {
      this.viewMonth.set(startOfDay(this.value() ?? new Date()));
      this.pickerView.set('days');
      this.popupShiftX.set(0);
      this.popupPlacement.set('below');
      // Measure once the popup is in the DOM (before paint — no visible jump).
      afterNextRender(() => this.reposition(), { injector: this.injector });
    } else if (wasOpen) {
      this.onTouched();
    }
  }

  protected onViewportResize(): void {
    if (this.popupExpanded()) this.reposition();
  }

  /**
   * Keeps the popup inside the viewport. The popup is `absolute` to the field (not a CDK
   * overlay) so the picker also works inside another popup (app-date-range-select); this
   * nudges it sideways and flips it above the field when there's no room below.
   */
  private reposition(): void {
    const panel = this.panel()?.nativeElement;
    const trigger = this.trigger()?.element;
    const view = this.document.defaultView;
    if (!panel || !trigger || !view) return;

    const viewportWidth = this.document.documentElement.clientWidth || view.innerWidth;
    const rect = panel.getBoundingClientRect();
    // The rect includes the current transform — remove it to get the anchored position.
    const baseLeft = rect.left - this.popupShiftX();

    let shift = 0;
    const overflowRight = baseLeft + rect.width - (viewportWidth - VIEWPORT_MARGIN);
    if (overflowRight > 0) shift = -overflowRight;
    if (baseLeft + shift < VIEWPORT_MARGIN) shift = VIEWPORT_MARGIN - baseLeft;
    this.popupShiftX.set(Math.round(shift));

    const triggerRect = trigger.getBoundingClientRect();
    const needed = rect.height + POPUP_GAP + VIEWPORT_MARGIN;
    const spaceBelow = view.innerHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;
    this.popupPlacement.set(spaceBelow < needed && spaceAbove > spaceBelow ? 'above' : 'below');
  }

  // --- Navigation ----------------------------------------------------------------

  protected onPreviousMonth(): void {
    this.viewMonth.update((month) => addMonths(month, -1));
  }

  protected onNextMonth(): void {
    this.viewMonth.update((month) => addMonths(month, 1));
  }

  /**
   * Focus the panel BEFORE swapping views: the @if is about to destroy the clicked
   * button, and a destroyed focused element makes the combobox think focus left the
   * popup — it would close itself.
   */
  protected onOpenMonthsView(): void {
    this.panel()?.nativeElement.focus();
    this.monthsViewYear.set(this.viewMonth().getFullYear());
    this.pickerView.set('months');
  }

  protected onPreviousYear(): void {
    this.monthsViewYear.update((year) => year - 1);
  }

  protected onNextYear(): void {
    this.monthsViewYear.update((year) => year + 1);
  }

  /** Same focus-first reason as onOpenMonthsView. */
  protected onMonthSelected(month: number): void {
    if (this.isMonthDisabled(month)) return;
    this.panel()?.nativeElement.focus();
    this.viewMonth.set(new Date(this.monthsViewYear(), month, 1));
    this.pickerView.set('days');
  }

  protected onDaySelected(date: Date): void {
    // Enter/Space can reach here twice (native click + grid key handler) — pick once.
    if (!this.popupExpanded() || this.isDisabledDay(date)) return;
    this.value.set(date);
    this.onChange(date);
    this.onTriggerExpandedChange(false);
    this.trigger()?.element.focus();
  }

  /** Escape closes and returns focus to the field (the popup traps focus inside it). */
  protected onPopupKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.onTriggerExpandedChange(false);
    this.trigger()?.element.focus();
  }
}
