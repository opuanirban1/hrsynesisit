import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';
import { AttendanceService } from '../../../services/module-based-services/attendance.service';
import { AlertService } from '../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-profile-action-button',
  template: `
    <button class="btn {{ btnClass }} btn-sm" (click)="onToggleStatus()">
      {{ btnText }}
    </button>
  `,
})
export class ProfileActionButtonComponent implements ViewCell, OnInit {
  @Input() value: any;
  @Input() rowData: any;
  @Output() statusChanged = new EventEmitter<void>();

  btnClass: string;
  btnText: string;

  constructor(
    private attendanceService: AttendanceService,
    private alertService: AlertService,
  ) {}

  ngOnInit() {
    this.btnClass = this.rowData.isActive ? 'btn-danger' : 'btn-success';
    this.btnText = this.rowData.isActive ? 'Deactivate' : 'Activate';
  }

  onToggleStatus() {
    const newStatus = !this.rowData.isActive;
    this.attendanceService.updateCallCenterProfileStatus(this.rowData.id, newStatus)
      .subscribe(
        (response: any) => {
          if (response.success) {
            this.alertService.showSuccessAlertMessage('Status updated successfully');
            this.statusChanged.emit(); // Emit event to parent
          } else {
            this.alertService.showErrorAlert('Failed to update status');
          }
        },
        (error) => {
          this.alertService.showErrorAlert('Error updating status');
        }
      );
  }
} 