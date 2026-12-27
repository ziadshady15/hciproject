import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Budget } from '../../models/budget';
import { Expense } from '../../models/expense';
import { Goal } from '../../models/goal';
import { Income } from '../../models/income';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';
import { GoalService } from '../../services/goal.service';
import { IncomeService } from '../../services/income.service';

interface Transaction {
  title: string;
  category: string;
  date: string;
  amount: number;
  kind: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  currency = 'EGP';

  expenses: Expense[] = [];
  incomes: Income[] = [];
  budgets: Budget[] = [];
  goals: Goal[] = [];

  selectedMonth = '';
  loading = true;

  barData: any;
  barOptions: any;
  doughnutData: any;
  doughnutOptions: any;

  categoryColors = ['#0F766E', '#F59E0B', '#6366F1', '#EC4899', '#94A3B8', '#14B8A6', '#7C3AED', '#64748B'];

  userSubscription!: Subscription;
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

    this.userSubscription = this.authService.user.subscribe(user => {
      this.user = user;
    });

    this.expenseSubscription = this.expenseService.expenses.subscribe(expenses => {
      this.expenses = expenses;
      this.buildCharts();
    });

    this.incomeSubscription = this.incomeService.incomes.subscribe(incomes => {
      this.incomes = incomes;
      this.buildCharts();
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
    return found
      .sort()
      .reverse()
      .map(month => ({ label: this.monthLabel(month), value: month }));
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  }

  get monthExpenses(): Expense[] {
    return this.expenses.filter(expense => expense.date.substring(0, 7) === this.selectedMonth);
  }

  get monthIncomes(): Income[] {
    return this.incomes.filter(income => income.date.substring(0, 7) === this.selectedMonth);
  }

  get totalIncome(): number {
    return this.monthIncomes.reduce((sum, income) => sum + income.amount, 0);
  }

  get totalExpenses(): number {
    return this.monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  get balance(): number {
    return this.totalIncome - this.totalExpenses;
  }

  get totalSaved(): number {
    return this.goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
  }

  get savedPercent(): number {
    if (this.totalIncome <= 0) {
      return 0;
    }
    return this.balance / this.totalIncome;
  }

  get monthBudgets(): Budget[] {
    return this.budgets
      .filter(budget => budget.month === this.selectedMonth)
      .sort((a, b) => a.category.localeCompare(b.category));
  }

  spentFor(budget: Budget): number {
    return this.expenses
      .filter(expense => expense.category === budget.category)
      .filter(expense => expense.date.substring(0, 7) === budget.month)
      .reduce((sum, expense) => sum + expense.amount, 0);
  }

  get sortedGoals(): Goal[] {
    return this.goals.slice().sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  get recentTransactions(): Transaction[] {
    const expenses: Transaction[] = this.expenses.map(expense => ({
      title: expense.title,
      category: expense.category,
      date: expense.date,
      amount: expense.amount,
      kind: 'expense'
    }));
    const incomes: Transaction[] = this.incomes.map(income => ({
      title: income.source,
      category: 'Income',
      date: income.date,
      amount: income.amount,
      kind: 'income'
    }));
    return expenses
      .concat(incomes)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }

  lastMonths(count: number): string[] {
    const months: string[] = [];
    const base = new Date(`${this.selectedMonth}-01`);
    for (let i = count - 1; i >= 0; i--) {
      const date = new Date(base.getFullYear(), base.getMonth() - i, 1);
      const month = `${date.getFullYear()}-${('0' + (date.getMonth() + 1)).slice(-2)}`;
      months.push(month);
    }
    return months;
  }

  setChartOptions() {
    this.barOptions = {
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

    this.doughnutOptions = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'right',
          labels: { usePointStyle: true, boxWidth: 9, color: '#0F2E2B' }
        }
      }
    };
  }

  buildCharts() {
    const months = this.lastMonths(6);

    this.barData = {
      labels: months.map(month => new Date(`${month}-01`).toLocaleDateString('en-GB', { month: 'short' })),
      datasets: [
        {
          label: 'Income',
          backgroundColor: '#0F766E',
          borderRadius: 5,
          data: months.map(month =>
            this.incomes
              .filter(income => income.date.substring(0, 7) === month)
              .reduce((sum, income) => sum + income.amount, 0)
          )
        },
        {
          label: 'Expenses',
          backgroundColor: '#F59E0B',
          borderRadius: 5,
          data: months.map(month =>
            this.expenses
              .filter(expense => expense.date.substring(0, 7) === month)
              .reduce((sum, expense) => sum + expense.amount, 0)
          )
        }
      ]
    };

    const byCategory = this.categoryTotals();
    this.doughnutData = {
      labels: byCategory.map(item => item.category),
      datasets: [
        {
          data: byCategory.map(item => item.amount),
          backgroundColor: byCategory.map((item, index) => this.categoryColors[index % this.categoryColors.length]),
          borderWidth: 0
        }
      ]
    };
  }

  categoryTotals() {
    const totals: { category: string; amount: number }[] = [];
    this.monthExpenses.forEach(expense => {
      const found = totals.find(item => item.category === expense.category);
      if (found) {
        found.amount = found.amount + expense.amount;
      } else {
        totals.push({ category: expense.category, amount: expense.amount });
      }
    });
    return totals.sort((a, b) => b.amount - a.amount);
  }

  get hasCategoryData(): boolean {
    return this.monthExpenses.length > 0;
  }

  onMonthChange() {
    this.buildCharts();
  }

  trackByCategory(index: number, item: { category: string }) {
    return item.category;
  }

  trackById(index: number, item: { id?: string }) {
    return item.id;
  }

  trackByTitle(index: number, item: Transaction) {
    return item.title + item.date;
  }

  ngOnDestroy() {
    this.userSubscription.unsubscribe();
    this.expenseSubscription.unsubscribe();
    this.incomeSubscription.unsubscribe();
    this.budgetSubscription.unsubscribe();
    this.goalSubscription.unsubscribe();
  }
}
