import { Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePicker } from '@shared/ui/date-picker/date-picker';
import { formatDate } from '@shared/ui/date-picker/date-utils';
import { DateRangePicker, type DateRange } from '@shared/ui/date-range-picker/date-range-picker';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-date-picker-page',
  imports: [Typo, Preview, DatePicker, DateRangePicker, ReactiveFormsModule],
  templateUrl: './date-picker-page.html',
})
export class DatePickerPage {
  protected readonly picked = signal<Date | null>(null);
  protected readonly range = signal<DateRange>({ start: null, end: null });

  protected readonly birthDate = new FormControl<Date | null>(null, Validators.required);
  protected readonly startDate = new FormControl<Date | null>(null);

  // FormControl state isn't a signal — read it through its events stream so the
  // template updates in zoneless change detection.
  private readonly birthDateEvents = toSignal(this.birthDate.events, { initialValue: null });

  protected readonly birthDateError = computed(() => {
    this.birthDateEvents();
    return this.birthDate.invalid && this.birthDate.touched
      ? 'Date of birth is required.'
      : null;
  });

  protected readonly birthDateValue = computed(() => {
    this.birthDateEvents();
    const value = this.birthDate.value;
    return value ? formatDate(value) : 'null';
  });

  protected readonly today = new Date();
  protected readonly inTwoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  protected readonly rangeText = computed(() => {
    const { start, end } = this.range();
    return start && end ? `${formatDate(start)} → ${formatDate(end)}` : 'null';
  });
}
