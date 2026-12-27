import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Goal } from '../../models/goal';

@Component({
  selector: 'app-goal-card',
  templateUrl: './goal-card.component.html',
  styleUrl: './goal-card.component.css'
})
export class GoalCardComponent {
  @Input() goal!: Goal;
  @Input() currency = 'EGP';

  @Output() addMoney = new EventEmitter<Goal>();
  @Output() edit = new EventEmitter<Goal>();
  @Output() remove = new EventEmitter<Goal>();

  get percentSaved(): number {
    if (this.goal.targetAmount <= 0) {
      return 0;
    }
    return (this.goal.savedAmount / this.goal.targetAmount) * 100;
  }

  get reached(): boolean {
    return this.goal.savedAmount >= this.goal.targetAmount;
  }

  get remaining(): number {
    const left = this.goal.targetAmount - this.goal.savedAmount;
    return left > 0 ? left : 0;
  }

  onAddMoney() {
    this.addMoney.emit(this.goal);
  }

  onEdit() {
    this.edit.emit(this.goal);
  }

  onRemove() {
    this.remove.emit(this.goal);
  }
}
