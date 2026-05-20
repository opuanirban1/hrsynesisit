import { Component, Inject } from '@angular/core';
import { NB_DIALOG_CONFIG, NbDialogRef } from '@nebular/theme';

export interface SubmitConfirmationContext {
  employeeName: string;
  employeeId: string;
  functionalScore: number;
  behavioralScore: number;
  performanceRating: string;
  behavioralGrade: string;
  finalCombinedRating: string;
  totalSelfScore: number;
  totalSupervisorScore: number;
  recommendationType: string;
  employeeStrength: string;
  developmentArea: string;
  discussionSummary: string;
}

@Component({
  selector: 'ngx-submit-confirmation-modal',
  templateUrl: './submit-confirmation-modal.component.html',
  styleUrls: ['./submit-confirmation-modal.component.scss']
})
export class SubmitConfirmationModalComponent {

  context: SubmitConfirmationContext;

  constructor(
    protected dialogRef: NbDialogRef<SubmitConfirmationModalComponent>,
    @Inject(NB_DIALOG_CONFIG) config: { context?: { context: SubmitConfirmationContext } }
  ) {
    this.context = config?.context?.context ?? {} as SubmitConfirmationContext;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirmSubmit(): void {
    this.dialogRef.close(true);
  }
}
