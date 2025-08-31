import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface ToastData {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  actionText?: string;
}

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="toast-container" [class]="'type-' + data().type">
      <div class="toast-content">
        <mat-icon class="toast-icon">
          @switch (data().type) {
            @case ('success') { check_circle }
            @case ('error') { error }
            @case ('warning') { warning }
            @case ('info') { info }
          }
        </mat-icon>
        
        <div class="toast-message">
          <p>{{ data().message }}</p>
        </div>
        
        @if (data().actionText) {
          <button 
            mat-button 
            class="toast-action"
            (click)="onAction()">
            {{ data().actionText }}
          </button>
        }
        
        <button 
          mat-icon-button 
          class="toast-close"
          (click)="onClose()">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      min-width: 300px;
      max-width: 400px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideInRight 0.3s ease-out;
      overflow: hidden;
    }

    .toast-container.type-success {
      background: #4caf50;
      color: white;
    }

    .toast-container.type-error {
      background: #f44336;
      color: white;
    }

    .toast-container.type-warning {
      background: #ff9800;
      color: white;
    }

    .toast-container.type-info {
      background: #2196f3;
      color: white;
    }

    .toast-content {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
    }

    .toast-icon {
      flex-shrink: 0;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .toast-message {
      flex: 1;
      min-width: 0;
    }

    .toast-message p {
      margin: 0;
      line-height: 1.4;
      font-size: 0.9rem;
    }

    .toast-action {
      color: white !important;
      border-color: rgba(255, 255, 255, 0.3) !important;
      font-size: 0.8rem;
      padding: 4px 12px;
      min-width: auto;
    }

    .toast-action:hover {
      background: rgba(255, 255, 255, 0.1) !important;
    }

    .toast-close {
      color: rgba(255, 255, 255, 0.8) !important;
      flex-shrink: 0;
    }

    .toast-close:hover {
      background: rgba(255, 255, 255, 0.1) !important;
      color: white !important;
    }

    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideOutRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }

    .toast-container.closing {
      animation: slideOutRight 0.3s ease-in forwards;
    }

    @media (max-width: 768px) {
      .toast-container {
        top: 10px;
        right: 10px;
        left: 10px;
        min-width: auto;
        max-width: none;
      }

      .toast-content {
        padding: 12px;
        gap: 8px;
      }

      .toast-message p {
        font-size: 0.85rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToastComponent {
  readonly data = input.required<ToastData>();

  protected onAction(): void {
    // Emit action event
  }

  protected onClose(): void {
    // Emit close event
  }
}
