import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.css'
})
export class ProgressBarComponent {
  @Input() percent = 0;
  @Input() status = 'safe';

  get width(): number {
    return this.percent > 100 ? 100 : this.percent;
  }
}
