import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Expense } from '../../models/expense';
import { AuthService } from '../../services/auth.service';
import { ExpenseService } from '../../services/expense.service';

@Component({ //Lab 4: @Component, lifecycle hooks. Lab 6: injecting a service.
  selector: 'app-expenses',
  templateUrl: './expenses.component.html',
  styleUrl: './expenses.component.css'
})
export class ExpensesComponent implements OnInit, OnDestroy {
  expenses: Expense[] = [];
  categories: string[] = [];
  currency = 'EGP';

  selectedCategory = 'All'; // bound to the filter 
  selectedMonth = 'All'; //bound to the filter

  loading = true; //spinner
  errorMessage = '';

  subscription!: Subscription; //is stored so we can unsubscribe later.

  constructor(private expenseService: ExpenseService, private authService: AuthService) {}

  ngOnInit() {
    this.categories = this.expenseService.categories;
    this.currency = this.authService.getCurrency();

    this.subscription = this.expenseService.expenses.subscribe(expenses => { //sub to bahavior subject and changes when changed ((add / edit / delete anywhere))
      this.expenses = expenses;
    });

    this.expenseService.loadExpenses().subscribe({ //send the GET 
      next: () => {
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load your expenses, please try again.';
      }
    });
  }

  get categoryOptions() {
    const options = [{ label: 'All categories', value: 'All' }];
    this.categories.forEach(category => options.push({ label: category, value: category }));
    return options;
  }

  get monthOptions() {
    const options = [{ label: 'All months', value: 'All' }];
    this.months.forEach(month => options.push({ label: this.monthLabel(month), value: month }));
    return options; //GET by selected month 
  }

  monthLabel(month: string): string { //change month label 
    const date = new Date(`${month}-01`);
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  get months(): string[] { //list of months that have expenses
    const found: string[] = [];
    this.expenses.forEach(expense => {
      const month = expense.date.substring(0, 7);
      if (found.indexOf(month) === -1) {
        found.push(month);
      }
    });
    return found.sort().reverse();
  }

  get filteredExpenses(): Expense[] { //filter cat / month / then sort new 1st 
    return this.expenses
      .filter(expense => this.selectedCategory === 'All' || expense.category === this.selectedCategory)
      .filter(expense => this.selectedMonth === 'All' || expense.date.substring(0, 7) === this.selectedMonth)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  get total(): number {
    return this.filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  onClearFilters() {
    this.selectedCategory = 'All';
    this.selectedMonth = 'All';
  }

  onDelete(expense: Expense) {
    if (!expense.id) {
      return;
    }
    if (!confirm(`Delete "${expense.title}"?`)) {
      return; // asks for confirmation b3do b call DELETE
    }
    this.expenseService.deleteExpense(expense.id).subscribe({
      error: () => {
        this.errorMessage = 'Could not delete that expense, please try again.';
      }
    });
  }

  trackById(index: number, expense: Expense) {
    return expense.id; // to identefy by id instead if mem ref
  }
   //Lab 5: trackBy. Lab 6: unsubscribing.
  ngOnDestroy() { //when leave the page 
    this.subscription.unsubscribe();
  }
}
