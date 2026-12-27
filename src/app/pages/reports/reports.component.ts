import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Budget } from '../../models/budget';
import { Expense } from '../../models/expense';
import { Goal } from '../../models/goal';
import { Income } from '../../models/income';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { GoalService } from '../../services/goal.service';
import { IncomeService } from '../../services/income.service';

interface Variance {
  category: string;
  limit: number;
  spent: number;
  variance: number;
}

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit, OnDestroy {
  currency = 'EGP';
  selectedMonth = '';
  loading = true;

  expenses: Expense[] = [];
  incomes: Income[] = [];
  budgets: Budget[] = [];
  goals: Goal[] = [];

  chartData: any;
  chartOptions: any;

  expenseSubscription!: Subscription;
  incomeSubscription!: Subscription;
  budgetSubscription!: Subscription;
  goalSubscription!: Subscription;

  constructor(
    private authService: AuthService,
    private expenseService: ExpenseService,
    private incomeService: IncomeService,
    private budgetService: BudgetService,
    private goalService: GoalService
  ) {}

  ngOnInit() {
    this.currency = this.authService.getCurrency();
    this.selectedMonth = this.currentMonth();
    this.setChartOptions();

    this.expenseSubscription = this.expenseService.expenses.subscribe(expenses => {
      this.expenses = expenses;
      this.buildChart();
    });

    this.incomeSubscription = this.incomeService.incomes.subscribe(incomes => {
      this.incomes = incomes;
      this.buildChart();
    });

    this.budgetSubscription = this.budgetService.budgets.subscribe(budgets => {
      this.budgets = budgets;
    });

    this.goalSubscription = this.goalService.goals.subscribe(goals => {
      this.goals = goals;
    });

    this.expenseService.loadExpenses().subscribe({
      next: () => {
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
    this.incomeService.loadIncomes().subscribe({ error: () => {} });
    this.budgetService.loadBudgets().subscribe({ error: () => {} });
    this.goalService.loadGoals().subscribe({ error: () => {} });
  }

  currentMonth(): string {
    return new Date().toISOString().substring(0, 7);
  }

  monthLabel(month: string): string {
    const date = new Date(`${month}-01`);
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  get monthOptions() {
    const found: string[] = [this.currentMonth()];
    this.expenses.forEach(expense => {
      const month = expense.date.substring(0, 7);
      if (found.indexOf(month) === -1) {
        found.push(month);
      }
    });
    this.incomes.forEach(income => {
      const month = income.date.substring(0, 7);
      if (found.indexOf(month) === -1) {
        found.push(month);
      }
    });
    this.budgets.forEach(budget => {
      if (found.indexOf(budget.month) === -1) {
        found.push(budget.month);
      }
    });
    return found
      .sort()
      .reverse()
      .map(month => ({ label: this.monthLabel(month), value: month }));
  }

  get totalIncome(): number {
    return this.incomes
      .filter(income => income.date.substring(0, 7) === this.selectedMonth)
      .reduce((sum, income) => sum + income.amount, 0);
  }

  get totalExpenses(): number {
    return this.expenses
      .filter(expense => expense.date.substring(0, 7) === this.selectedMonth)
      .reduce((sum, expense) => sum + expense.amount, 0);
  }

  get netSaving(): number {
    return this.totalIncome - this.totalExpenses;
  }

  get savingRate(): number {
    if (this.totalIncome <= 0) {
      return 0;
    }
    return this.netSaving / this.totalIncome;
  }

  get variances(): Variance[] {
    return this.budgets
      .filter(budget => budget.month === this.selectedMonth)
      .map(budget => {
        const spent = this.expenses
          .filter(expense => expense.category === budget.category)
          .filter(expense => expense.date.substring(0, 7) === budget.month)
          .reduce((sum, expense) => sum + expense.amount, 0);
        return {
          category: budget.category,
          limit: budget.limit,
          spent: spent,
          variance: budget.limit - spent
        };
      })
      .sort((a, b) => a.variance - b.variance);
  }

  get totalVariance(): number {
    return this.variances.reduce((sum, item) => sum + item.variance, 0);
  }

  get sortedGoals(): Goal[] {
    return this.goals.slice().sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  setChartOptions() {
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { usePointStyle: true, boxWidth: 9, color: '#5B7271' }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#5B7271' } },
        y: { grid: { color: '#EEF2F2' }, ticks: { color: '#5B7271' }, beginAtZero: true }
      }
    };
  }

  buildChart() {
    this.chartData = {
      labels: ['Income', 'Expenses', 'Net saving'],
      datasets: [
        {
          label: this.monthLabel(this.selectedMonth),
          backgroundColor: ['#0F766E', '#F59E0B', '#14B8A6'],
          borderRadius: 5,
          data: [this.totalIncome, this.totalExpenses, this.netSaving]
        }
      ]
    };
  }

  onMonthChange() {
    this.buildChart();
  }

  trackByCategory(index: number, item: Variance) {
    return item.category;
  }

  trackById(index: number, goal: Goal) {
    return goal.id;
  }

  ngOnDestroy() {
    this.expenseSubscription.unsubscribe();
    this.incomeSubscription.unsubscribe();
    this.budgetSubscription.unsubscribe();
    this.goalSubscription.unsubscribe();
  }
}
