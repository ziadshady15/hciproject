import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Budget } from '../../models/budget';
import { Expense } from '../../models/expense';
import { AuthService } from '../../services/auth.service';
import { BudgetService } from '../../services/budget.service';
import { ExpenseService } from '../../services/expense.service';

@Component({
  selector: 'app-budgets',
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.css'
})
export class BudgetsComponent implements OnInit, OnDestroy {
  formdata!: FormGroup; //3lshan mafesh lesa value dlw2ty fa hndeha value b3den

  budgets: Budget[] = [];
  expenses: Expense[] = [];
  categories: string[] = [];
  currency = 'EGP';

  selectedMonth = '';
  editId = '';
  loading = true;
  saving = false;
  errorMessage = '';

  budgetSubscription!: Subscription;
  expenseSubscription!: Subscription;

  constructor(private formBuilder: FormBuilder,private budgetService: BudgetService, private expenseService: ExpenseService,private authService: AuthService) {}

  ngOnInit() {
    this.categories = this.expenseService.categories;
    this.currency = this.authService.getCurrency();
    this.selectedMonth = this.currentMonth();

    this.buildForm('', null, this.currentMonth()); //el initial form 
    //subscribe to the budgets and expenses 3lshan ay haga tt8yr tygy
    this.budgetSubscription = this.budgetService.budgets.subscribe(budgets => {this.budgets = budgets;}); 
    this.expenseSubscription = this.expenseService.expenses.subscribe(expenses => {this.expenses = expenses;});
    this.budgetService.loadBudgets().subscribe(() => {this.loading = false;});//awl ma y5ls loading sheel loading sign
    this.expenseService.loadExpenses().subscribe();
  }

  buildForm(category: string, limit: number | null, month: string) {
    this.formdata = this.formBuilder.group({
      category: [category, [Validators.required]],
      limit: [limit, [Validators.required]],
      month: [month, [Validators.required, Validators.pattern('^[0-9]{4}-[0-9]{2}$')]]
    });
  }

  currentMonth(): string {
    return new Date().toISOString().substring(0, 7);
  }

  monthOptions() {
    const found: string[] = [this.currentMonth()];
    for (const budget of this.budgets) {
      if (found.indexOf(budget.month) === -1) {
        found.push(budget.month);
      }
    }
    found.sort().reverse();//sort the months in descending order

    const options: { label: string; value: string }[] = [];
    for (const month of found) {
      options.push({ label: this.monthLabel(month), value: month });
    }
    return options;
  }

  monthLabel(month: string): string {
    const date = new Date(`${month}-01`);
    return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  }

  visibleBudgets(): Budget[] {
    return this.budgets
      .filter(budget => budget.month === this.selectedMonth)
      .sort((a, b) => a.category.localeCompare(b.category));
  }

  spentFor(budget: Budget): number {
    let total = 0;
    for (const expense of this.expenses) {
      if (expense.category === budget.category && expense.date.substring(0, 7) === budget.month) {
        total += expense.amount;
      }
    }
    return total;
  }

  totalLimit(): number {
    let total = 0;
    for (const budget of this.visibleBudgets()) {
      total += budget.limit;
    }
    return total;
  }

  totalSpent(): number {
    let total = 0;
    for (const budget of this.visibleBudgets()) {
      total += this.spentFor(budget);
    }
    return total;
  }

  onSubmit() {
    if (this.formdata.invalid || Number(this.formdata.value.limit) < 1) {
      return;
    }

    const budget: Budget = {
      category: this.formdata.value.category,
      limit: Number(this.formdata.value.limit),
      month: this.formdata.value.month
    };

    this.saving = true;//ybd2 operation el saving w y3ml disable lel button
    this.errorMessage = '';

    if (this.editId) {//lw bn3ml update 3la budget mawgod already
      //bndh b2a on saved b3d el on submit 3lshan n3ml reset lel form w n3ml update lel budgets el gdeda
      this.budgetService.updateBudget(this.editId, budget).subscribe(() => {this.onSaved(budget.month);});
    } else {
      this.budgetService.addBudget(budget).subscribe(() => { this.onSaved(budget.month);});
    }
  }

  onSaved(month: string) {
    this.saving = false;
    this.editId = '';
    this.selectedMonth = month;
    this.buildForm('', null, month);
  }

  onEdit(budget: Budget) {
    if (!budget.id) {
      return;
    }
    this.editId = budget.id;
    this.buildForm(budget.category, budget.limit, budget.month);
  }

  onCancelEdit() {
    this.editId = '';
    this.buildForm('', null, this.selectedMonth);
  }

  trackById(index: number, budget: Budget) {
    return budget.id;
  }

  onRemove(budget: Budget) {
    if (!budget.id) {
      return;
    }
    if (!confirm(`Delete the ${budget.category} budget?`)) {
      return;
    }
    this.budgetService.deleteBudget(budget.id).subscribe();
  }

  ngOnDestroy() {
    this.budgetSubscription.unsubscribe();
    this.expenseSubscription.unsubscribe();
  }
}
