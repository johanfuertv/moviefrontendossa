import { Component, input, output, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationModalData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info';
}

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirmation-modal">
      <div class="modal-header" [class]="'type-' + (data()?.type || 'info')">
        <mat-icon class="header-icon">
          @switch (data()?.type) {
            @case ('warning') { warning }
            @case ('danger') { error }
            @default { info }
          }
        </mat-icon>
        <h2 mat-dialog-title>{{ data()?.title || 'Confirmar Acción' }}</h2>
      </div>
      
      <mat-dialog-content>
        <p class="modal-message">{{ data()?.message }}</p>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button 
          mat-button 
          (click)="onCancel()"
          class="cancel-button">
          {{ data()?.cancelText || 'Cancelar' }}
        </button>
        <button 
          mat-raised-button 
          [color]="getConfirmButtonColor()"
          (click)="onConfirm()"
          class="confirm-button">
          {{ data()?.confirmText || 'Confirmar' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirmation-modal {
      min-width: 400px;
      max-width: 500px;
    }

    .modal-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px 0;
      margin-bottom: 16px;
    }

    .modal-header.type-warning {
      color: #f57c00;
    }

    .modal-header.type-danger {
      color: #d32f2f;
    }

    .modal-header.type-info {
      color: #1976d2;
    }

    .header-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 500;
    }

    .modal-message {
      margin: 0;
      line-height: 1.6;
      color: #333;
      font-size: 1rem;
    }

    mat-dialog-actions {
      padding: 16px 24px 24px;
      gap: 12px;
    }

    .cancel-button {
      color: #666;
    }

    .confirm-button {
      min-width: 100px;
    }

    @media (max-width: 600px) {
      .confirmation-modal {
        min-width: 300px;
        max-width: 90vw;
      }

      .modal-header {
        padding: 12px 16px 0;
      }

      mat-dialog-actions {
        padding: 12px 16px 16px;
        flex-direction: column-reverse;
      }

      .cancel-button,
      .confirm-button {
        width: 100%;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmationModalComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmationModalComponent>);
  private readonly dialogData = inject(MAT_DIALOG_DATA);

  readonly data = input<ConfirmationModalData>();

  protected onConfirm(): void {
    this.dialogRef.close(true);
  }

  protected onCancel(): void {
    this.dialogRef.close(false);
  }

  protected getConfirmButtonColor(): 'primary' | 'accent' | 'warn' {
    switch (this.data()?.type) {
      case 'danger': return 'warn';
      case 'warning': return 'accent';
      default: return 'primary';
    }
  }
}
