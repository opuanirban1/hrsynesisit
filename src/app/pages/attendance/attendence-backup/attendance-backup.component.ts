import {Component, OnInit} from '@angular/core';
import {DatePipe} from "@angular/common";
import {AlertService} from "../../../services/shared-services/alert.service";
import {AttendanceService} from "../../../services/module-based-services/attendance.service";

@Component({
  selector: 'ngx-attendence-backup',
  templateUrl: './attendance-backup.component.html',
  styleUrls: ['./attendance-backup.component.scss']
})
export class AttendanceBackupComponent implements OnInit {
  date: any;
  minDate = new Date('2023-08-12');

  constructor(private datePipe: DatePipe,
              private alertService: AlertService,
              private attendanceService: AttendanceService) {
  }

  ngOnInit(): void {
  }

  onConfirm() {
    if (this.date) {
      const formattedDate = this.datePipe.transform(this.date, 'yyyy-MM-dd');
      this.attendanceService.backup(formattedDate).subscribe(data => {
        if (data.replyMessage === 0) {
          this.alertService.showSuccessAlertMessage(`Data of ${formattedDate} not found in system`);
        } else {
          this.alertService.showSuccessAlertMessage('Data loaded successfully');
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while loading data');
      });
    } else {
      this.alertService.showSuccessAlertMessage('Date is required');
      return;
    }
  }
}
