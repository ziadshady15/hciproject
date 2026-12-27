import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'budgetStatus'
})
export class BudgetStatusPipe implements PipeTransform {
  transform(percentUsed: number): string {
    if (percentUsed > 100) {
      return 'Over';
    }
    if (percentUsed >= 85) {
      return 'Warning';
    }
    return 'Safe';
  }
}
//bnhwl percentused le kelma el budget elly 3ndo el limit w el spent 3ashan n3rf el status bta3o safe aw warning aw over
//steps 3lshan el pipe: 1-@pipe 2-implement transform() 3-add it to declarations in AppModule