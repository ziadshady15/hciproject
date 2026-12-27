import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-summary-card',
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.css'
})
export class SummaryCardComponent {
  @Input() label = '';
  @Input() value = 0;
  @Input() currency = 'EGP';
  @Input() hint = '';
  @Input() tone = 'neutral';
}
