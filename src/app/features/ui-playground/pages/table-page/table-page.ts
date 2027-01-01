import { Component } from '@angular/core';
import { TABLE_IMPORTS } from '@shared/ui/table/table';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

interface StandingRow {
  rank: number;
  team: string;
  played: number;
  won: number;
  lost: number;
  diff: number;
  points: number;
}

@Component({
  selector: 'app-table-page',
  imports: [Typo, Preview, TABLE_IMPORTS],
  templateUrl: './table-page.html',
})
export class TablePage {
  // Demo data. FIBA points: win 2, loss 1.
  protected readonly standings: StandingRow[] = [
    { rank: 1, team: 'Saigon Heat', played: 3, won: 3, lost: 0, diff: 41, points: 6 },
    { rank: 2, team: 'Hanoi Buffaloes', played: 3, won: 2, lost: 1, diff: 12, points: 5 },
    { rank: 3, team: 'Danang Dragons', played: 3, won: 1, lost: 2, diff: -9, points: 4 },
    { rank: 4, team: 'Cantho Catfish', played: 3, won: 0, lost: 3, diff: -44, points: 3 },
  ];

  protected readonly totalPoints = this.standings.reduce((sum, row) => sum + row.points, 0);
}
