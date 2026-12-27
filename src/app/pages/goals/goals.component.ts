import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Goal } from '../../models/goal';
import { AuthService } from '../../services/auth.service';
import { GoalService } from '../../services/goal.service';

@Component({
  selector: 'app-goals',
  templateUrl: './goals.component.html',
  styleUrl: './goals.component.css'
})
export class GoalsComponent implements OnInit, OnDestroy {
  formdata!: FormGroup;

  goals: Goal[] = [];
  currency = 'EGP';

  editId = '';
  loading = true;
  saving = false;
  errorMessage = '';

  subscription!: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private goalService: GoalService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currency = this.authService.getCurrency();

    this.formdata = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      targetAmount: [null, [Validators.required, Validators.min(1)]],
      savedAmount: [0, [Validators.required, Validators.min(0)]],
      deadline: ['', [Validators.required]]
    });

    this.subscription = this.goalService.goals.subscribe(goals => {
      this.goals = goals;
    });

    this.goalService.loadGoals().subscribe({
      next: () => {
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load your goals, please try again.';
      }
    });
  }

  get sortedGoals(): Goal[] {
    return this.goals.slice().sort((a, b) => a.deadline.localeCompare(b.deadline));
  }

  get totalSaved(): number {
    return this.goals.reduce((sum, goal) => sum + goal.savedAmount, 0);
  }

  get totalTarget(): number {
    return this.goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  }

  onSubmit() {
    if (this.formdata.invalid) {
      return;
    }

    const goal: Goal = {
      name: this.formdata.value.name,
      targetAmount: Number(this.formdata.value.targetAmount),
      savedAmount: Number(this.formdata.value.savedAmount),
      deadline: this.formdata.value.deadline
    };

    this.saving = true;
    this.errorMessage = '';

    if (this.editId) {
      this.goalService.updateGoal(this.editId, goal).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    } else {
      this.goalService.addGoal(goal).subscribe({
        next: () => this.onSaved(),
        error: () => this.onFailed()
      });
    }
  }

  onSaved() {
    this.saving = false;
    this.editId = '';
    this.formdata.reset({
      name: '',
      targetAmount: null,
      savedAmount: 0,
      deadline: ''
    });
  }

  onFailed() {
    this.saving = false;
    this.errorMessage = 'Could not save this goal, please try again.';
  }

  onEdit(goal: Goal) {
    if (!goal.id) {
      return;
    }
    this.editId = goal.id;
    this.formdata.patchValue({
      name: goal.name,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      deadline: goal.deadline
    });
  }

  onCancelEdit() {
    this.editId = '';
    this.formdata.reset({
      name: '',
      targetAmount: null,
      savedAmount: 0,
      deadline: ''
    });
  }

  onAddMoney(goal: Goal) {
    if (!goal.id) {
      return;
    }
    const entered = prompt(`How much do you want to add to "${goal.name}"?`, '500');
    if (entered === null) {
      return;
    }
    const amount = Number(entered);
    if (isNaN(amount) || amount <= 0) {
      this.errorMessage = 'Enter an amount greater than zero.';
      return;
    }

    const updated: Goal = {
      name: goal.name,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount + amount,
      deadline: goal.deadline
    };

    this.errorMessage = '';
    this.goalService.updateGoal(goal.id, updated).subscribe({
      error: () => {
        this.errorMessage = 'Could not add money to this goal, please try again.';
      }
    });
  }

  onRemove(goal: Goal) {
    if (!goal.id) {
      return;
    }
    if (!confirm(`Delete the goal "${goal.name}"?`)) {
      return;
    }
    this.goalService.deleteGoal(goal.id).subscribe({
      error: () => {
        this.errorMessage = 'Could not delete that goal, please try again.';
      }
    });
  }

  trackById(index: number, goal: Goal) {
    return goal.id;
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
