import { computed, Directive, input } from '@angular/core';
import { cn } from 'cn';

/**
 * Angular port of shadcn/ui <Table> (new-york-v4/ui/table.tsx).
 *
 * Each part is a directive on the native table element, so the HTML stays a real
 * <table>. A `class` you add is merged with cn(), so it overrides the default
 * (e.g. `class="text-right"` beats the default `text-left`), like React's className.
 *
 *   <div appTableContainer>
 *     <table appTable>
 *       <caption appTableCaption>…</caption>
 *       <thead appTableHeader><tr appTableRow><th appTableHead>Team</th></tr></thead>
 *       <tbody appTableBody><tr appTableRow><td appTableCell>…</td></tr></tbody>
 *       <tfoot appTableFooter>…</tfoot>
 *     </table>
 *   </div>
 */
@Directive()
abstract class TablePart {
  protected abstract readonly base: string;
  readonly class = input<string>('');
  protected readonly classes = computed(() => cn(this.base, this.class()));
}

/** React renders this wrapper inside <Table>; in Angular you add it yourself (horizontal scroll). */
@Directive({
  selector: 'div[appTableContainer]',
  host: { 'data-slot': 'table-container', '[class]': 'classes()' },
})
export class TableContainer extends TablePart {
  protected readonly base = 'relative w-full overflow-x-auto';
}

@Directive({
  selector: 'table[appTable]',
  host: { 'data-slot': 'table', '[class]': 'classes()' },
})
export class Table extends TablePart {
  protected readonly base = 'w-full caption-bottom text-sm';
}

@Directive({
  selector: 'thead[appTableHeader]',
  host: { 'data-slot': 'table-header', '[class]': 'classes()' },
})
export class TableHeader extends TablePart {
  protected readonly base = '[&_tr]:border-b';
}

@Directive({
  selector: 'tbody[appTableBody]',
  host: { 'data-slot': 'table-body', '[class]': 'classes()' },
})
export class TableBody extends TablePart {
  protected readonly base = '[&_tr:last-child]:border-0';
}

@Directive({
  selector: 'tfoot[appTableFooter]',
  host: { 'data-slot': 'table-footer', '[class]': 'classes()' },
})
export class TableFooter extends TablePart {
  protected readonly base = 'border-t bg-muted/50 font-medium [&>tr]:last:border-b-0';
}

@Directive({
  selector: 'tr[appTableRow]',
  host: { 'data-slot': 'table-row', '[class]': 'classes()' },
})
export class TableRow extends TablePart {
  protected readonly base =
    'border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted';
}

@Directive({
  selector: 'th[appTableHead]',
  host: { 'data-slot': 'table-head', '[class]': 'classes()' },
})
export class TableHead extends TablePart {
  protected readonly base =
    'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]';
}

@Directive({
  selector: 'td[appTableCell]',
  host: { 'data-slot': 'table-cell', '[class]': 'classes()' },
})
export class TableCell extends TablePart {
  protected readonly base =
    'p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]';
}

@Directive({
  selector: 'caption[appTableCaption]',
  host: { 'data-slot': 'table-caption', '[class]': 'classes()' },
})
export class TableCaption extends TablePart {
  protected readonly base = 'mt-4 text-sm text-muted-foreground';
}

/** Import this one array instead of 9 directives. */
export const TABLE_IMPORTS = [
  TableContainer,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
] as const;
