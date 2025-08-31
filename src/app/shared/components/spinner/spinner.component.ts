import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="spinner-container" [class.overlay]="overlay()">
      <mat-spinner 
        [diameter]="size()" 
        [color]="color()"
        [mode]="mode()">
      </mat-spinner>
      @if (message()) {
        <p class="spinner-message">{{ message() }}</p>
      }
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      gap: 16px;
    }

    .spinner-container.overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(4px);
      z-index: 9999;
    }

    .spinner-message {
      margin: 0;
      color: #666;
      font-size: 1rem;
      text-align: center;
      max-width: 300px;
    }

    @media (max-width: 768px) {
      .spinner-container {
        padding: 16px;
      }
      
      .spinner-message {
        font-size: 0.9rem;
        max-width: 250px;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SpinnerComponent {
  readonly size = input(50);
  readonly color = input<'primary' | 'accent' | 'warn'>('primary');
  readonly mode = input<'determinate' | 'indeterminate'>('indeterminate');
  readonly message = input<string>('');
  readonly overlay = input(false);
}
