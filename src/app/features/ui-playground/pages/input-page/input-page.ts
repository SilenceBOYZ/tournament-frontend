import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Input } from '@shared/ui/input/input';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-input-page',
  imports: [Typo, Preview, Input, ReactiveFormsModule],
  templateUrl: './input-page.html',
})
export class InputPage {
  protected readonly name = new FormControl('', Validators.required);
  protected readonly city = new FormControl('', { nonNullable: true });
  protected readonly disabled = new FormControl({ value: 'Danang', disabled: true });
}
