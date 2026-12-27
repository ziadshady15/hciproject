import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Expense } from '../../models/expense';
import { ExpenseService } from '../../services/expense.service';

@Component({
  selector: 'app-expense-form',
  templateUrl: './expense-form.component.html',
  styleUrl: './expense-form.component.css'
})
export class ExpenseFormComponent implements OnInit, OnDestroy {
  formdata!: FormGroup; //set later in ngOnInit
  categories: string[] = [];

  expenseId = '';
  editMode = false; //decide add or edit
  loading = false;
  errorMessage = '';

  subscription!: Subscription;

  constructor( //start and build ExpenseService , routers
    private formBuilder: FormBuilder,
    private expenseService: ExpenseService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.categories = this.expenseService.categories; //getting the data 

    this.formdata = this.formBuilder.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      category: ['', [Validators.required]],
      date: [this.today(), [Validators.required]],
      recurring: [false]
    });
    // Lab 7: Reactive Forms, FormBuilder, Validators.

    this.subscription = this.route.params.subscribe(params => { //expenses/new or expenses/:id
      const id = params['id'];
      if (id) {
        this.expenseId = id;
        this.editMode = true;
        this.loadExpense(id);
      } else {
        this.expenseId = '';
        this.editMode = false;
        this.formdata.reset({
          title: '',
          amount: null,
          category: '',
          date: this.today(),
          recurring: false
        });
      }
    });
  }
  //Lab 7: Route parameters, subscribing to the params observable.
  today(): string {
    return new Date().toISOString().substring(0, 10);
  }

  loadExpense(id: string) { //GET one expense and put it 
    this.loading = true;
    this.expenseService.getExpense(id).subscribe({
      next: expense => {
        this.loading = false;
        this.formdata.patchValue({
          title: expense.title,
          amount: expense.amount,
          category: expense.category,
          date: expense.date,
          recurring: expense.recurring
        });
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load that expense.';
      }
    });
  }

  onSubmit() { //to save the expense edit or add 
    if (this.formdata.invalid) {
      return;
    }

    const expense: Expense = {
      title: this.formdata.value.title,
      amount: Number(this.formdata.value.amount),
      category: this.formdata.value.category,
      date: this.formdata.value.date,
      recurring: this.formdata.value.recurring
    };

    this.loading = true;
    this.errorMessage = '';

    if (this.editMode) {
      this.expenseService.updateExpense(this.expenseId, expense).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    } else {
      this.expenseService.addExpense(expense).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    }
  }

  onSaved() { //go back 
    this.loading = false;
    this.router.navigate(['/expenses']);
  }

  onFailed() { //show the error 
    this.loading = false;
    this.errorMessage = 'Could not save this expense, please try again.';
  }
   // Lab 7: Navigating from the component (router.navigate).
  onCancel() {
    this.router.navigate(['/expenses']);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
