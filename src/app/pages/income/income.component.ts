import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Income } from '../../models/income';
import { AuthService } from '../../services/auth.service';
import { IncomeService } from '../../services/income.service';

@Component({
  selector: 'app-income',
  templateUrl: './income.component.html',
  styleUrl: './income.component.css'
})
export class IncomeComponent implements OnInit, OnDestroy {
  incomes: Income[] = [];
  currency = 'EGP';

  selectedSource = 'All';
  selectedMonth = 'All';

  loading = true;
  errorMessage = '';

  subscription!: Subscription;

  constructor(private incomeService: IncomeService, private authService: AuthService) {}

  ngOnInit() {
    this.currency = this.authService.getCurrency();

    this.subscription = this.incomeService.incomes.subscribe(incomes => {
      this.incomes = incomes;
    });

    this.incomeService.loadIncomes().subscribe({
      next: () => {
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load your income, please try again.';
      }
    });
  }

  get sourceOptions() {
    const options = [{ label: 'All sources', value: 'All' }];
    this.incomeService.sources.forEach(source => options.push({ label: source, value: source }));
    return options;
  }

  get monthOptions() {
    const options = [{ label: 'All months', value: 'All' }];
    this.months.forEach(month => options.push({ label: this.monthLabel(month), value: month }));
    return options;
  }

  monthLabel(month: string): string {
    const date = new Date(`${month}-01`);
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  get months(): string[] {
    const found: string[] = [];
    this.incomes.forEach(income => {
      const month = income.date.substring(0, 7);
      if (found.indexOf(month) === -1) {
        found.push(month);
      }
    });
    return found.sort().reverse();
  }

  get filteredIncomes(): Income[] {
    return this.incomes
      .filter(income => this.selectedSource === 'All' || income.source === this.selectedSource)
      .filter(income => this.selectedMonth === 'All' || income.date.substring(0, 7) === this.selectedMonth)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  get total(): number {
    return this.filteredIncomes.reduce((sum, income) => sum + income.amount, 0);
  }

  onClearFilters() {
    this.selectedSource = 'All';
    this.selectedMonth = 'All';
  }

  onDelete(income: Income) {
    if (!income.id) {
      return;
    }
    if (!confirm(`Delete "${income.source}"?`)) {
      return;
    }
    this.incomeService.deleteIncome(income.id).subscribe({
      error: () => {
        this.errorMessage = 'Could not delete that income, please try again.';
      }
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
