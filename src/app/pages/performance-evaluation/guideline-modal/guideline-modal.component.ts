import { Component } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-guideline-modal',
  templateUrl: './guideline-modal.component.html',
  styleUrls: ['./guideline-modal.component.scss']
})
export class GuidelineModalComponent {

  constructor(protected dialogRef: NbDialogRef<GuidelineModalComponent>) {}

  close(): void {
    this.dialogRef.close();
  }
}

