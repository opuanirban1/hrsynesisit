import { Component, Input, EventEmitter, Output } from '@angular/core';
import { NoticeService } from '../../../services/module-based-services/notice.service';
import { AlertService } from '../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-notice-status-button',
  template: `
    <button nbButton status="{{ rowData.isActive ? 'danger' : 'success' }}" (click)="changeStatus()">
      Change Status
    </button>
  `
})
export class NoticeStatusButtonComponent {
  @Input() rowData: any;
  @Output() statusChanged = new EventEmitter<void>();

  constructor(
    private noticeService: NoticeService,
    private alertService: AlertService,
  ) {}

  changeStatus() {
    const newStatus = !this.rowData.isActive;
    this.noticeService.updateNoticeStatus(this.rowData.id, newStatus).subscribe(
      () => {
        const statusText = this.rowData.isActive ? 'deactivated' : 'activated';
        this.alertService.showSuccessAlertMessage(`Notice ${statusText} successfully`);
        this.statusChanged.emit();
      },
      error => {
        this.alertService.showErrorAlert('Error occurred while updating notice status');
      }
    );
  }
} 