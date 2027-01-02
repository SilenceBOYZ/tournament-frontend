import { Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Select, type SelectOption } from '@shared/ui/select/select';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-select-page',
  imports: [Typo, Preview, Select, ReactiveFormsModule],
  templateUrl: './select-page.html',
})
export class SelectPage {
  readonly groups: SelectOption[] = [
    { value: 'A', label: 'Group A' },
    { value: 'B', label: 'Group B' },
    { value: 'C', label: 'Group C' },
    { value: 'D', label: 'Group D' },
  ];

  readonly positions: SelectOption[] = [
    { value: 'PG', label: 'Point guard' },
    { value: 'SG', label: 'Shooting guard' },
    { value: 'SF', label: 'Small forward' },
    { value: 'PF', label: 'Power forward' },
    { value: 'C', label: 'Center' },
  ];

  readonly players: SelectOption[] = [
    { value: 'tri', label: 'Tri' },
    { value: 'nam', label: 'Nam' },
    { value: 'linh', label: 'Linh' },
    { value: 'tuan', label: 'Tuấn' },
    { value: 'hung', label: 'Hưng' },
  ];

  protected readonly picked = signal<string | string[] | null>(null);
  protected readonly pickedPlayers = signal<string | string[] | null>([]);

  protected readonly group = new FormControl<string | null>(null, Validators.required);
  protected readonly playerPositions = new FormControl<string[]>([]);

  // FormControl state isn't a signal — read it through its events stream so the
  // template updates in zoneless change detection.
  private readonly groupEvents = toSignal(this.group.events, { initialValue: null });
  private readonly positionsEvents = toSignal(this.playerPositions.events, { initialValue: null });

  protected readonly groupError = computed(() =>
    this.groupEvents() && this.group.invalid && this.group.touched ? 'Group is required.' : null,
  );

  protected readonly pickedText = computed(() => JSON.stringify(this.picked()));
  protected readonly playersText = computed(() => JSON.stringify(this.pickedPlayers()));

  protected readonly positionsText = computed(() => {
    this.positionsEvents();
    return JSON.stringify(this.playerPositions.value);
  });
}
