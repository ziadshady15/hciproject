import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Budget } from '../../models/budget';

@Component({
  selector: 'app-budget-card',
  templateUrl: './budget-card.component.html',
  styleUrl: './budget-card.component.css'
})
export class BudgetCardComponent {
  @Input() budget!: Budget;//parent component byb3t el budget elly 3ayzen n3mllo display feh el card component
  @Input() spent = 0;
  @Input() currency = 'EGP';
  //emitter 3ashan el child yblgh el parent 3ashan y3ml edit aw delete  lel budget elly 3ndo el id elly 3ayzen n3mllo edit
  @Output() edit = new EventEmitter<Budget>();
  @Output() remove = new EventEmitter<Budget>();

  //getters 3ady 3lshan n3rf nst5dmha fe el html 
  get percentUsed(): number {
    if (this.budget.limit <= 0) {
      return 0;
    }
    return (this.spent / this.budget.limit) * 100;
  }

  get status(): string {
    if (this.percentUsed > 100) {
      return 'over';
    }
    if (this.percentUsed >= 85) {
      return 'warning';
    }
    return 'safe';
  }

  get remaining(): number {
    return this.budget.limit - this.spent;
  }

  onEdit() {
    this.edit.emit(this.budget);
  }

  onRemove() {
    this.remove.emit(this.budget);
  }
}
