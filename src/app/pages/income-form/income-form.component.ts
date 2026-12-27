import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Income } from '../../models/income';
import { IncomeService } from '../../services/income.service';

@Component({
  selector: 'app-income-form',
  templateUrl: './income-form.component.html',
  styleUrl: './income-form.component.css'
})
export class IncomeFormComponent implements OnInit, OnDestroy {
  formdata!: FormGroup;
  sources: string[] = [];

  incomeId = '';
  editMode = false;
  loading = false;
  errorMessage = '';

  subscription!: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private incomeService: IncomeService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.sources = this.incomeService.sources;

    this.formdata = this.formBuilder.group({
      source: ['', [Validators.required]],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      date: [this.today(), [Validators.required]],
      recurring: [false]
    });

    this.subscription = this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.incomeId = id;
        this.editMode = true;
        this.loadIncome(id);
      } else {
        this.incomeId = '';
        this.editMode = false;
        this.formdata.reset({
          source: '',
          amount: null,
          date: this.today(),
          recurring: false
        });
      }
    });
  }

  today(): string {
    return new Date().toISOString().substring(0, 10);
  }

  loadIncome(id: string) {
    this.loading = true;
    this.incomeService.getIncome(id).subscribe({
      next: income => {
        this.loading = false;
        this.formdata.patchValue({
          source: income.source,
          amount: income.amount,
          date: income.date,
          recurring: income.recurring
        });
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load that income.';
      }
    });
  }

  onSubmit() {
    if (this.formdata.invalid) {
      return;
    }

    const income: Income = {
      source: this.formdata.value.source,
      amount: Number(this.formdata.value.amount),
      date: this.formdata.value.date,
      recurring: this.formdata.value.recurring
    };

    this.loading = true;
    this.errorMessage = '';

    if (this.editMode) {
      this.incomeService.updateIncome(this.incomeId, income).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    } else {
      this.incomeService.addIncome(income).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    }
  }

  onSaved() {
    this.loading = false;
    this.router.navigate(['/income']);
  }

  onFailed() {
    this.loading = false;
    this.errorMessage = 'Could not save this income, please try again.';
  }

  onCancel() {
    this.router.navigate(['/income']);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
