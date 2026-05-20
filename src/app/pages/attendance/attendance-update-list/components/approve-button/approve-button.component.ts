import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ViewCell} from 'ng2-smart-table';
import {AlertService} from '../../../../../services/shared-services/alert.service';
import {AttendanceService} from '../../../../../services/module-based-services/attendance.service';
import {AuthenticationService} from '../../../../../authentication/authentication.service';
import {AttendanceApproveRequest} from '../../attendance.model';
import {Router} from '@angular/router';
import {AttendanceUpdateListComponent} from '../../attendance-update-list.component';
import {SharedServiceService} from '../../../../../services/shared-services/shared-service.service';
import { AttendanceCountService } from '../../../../../services/shared-services/attendance-count.service';
import { ApiService } from '../../../../../services/shared-services/api.service';
import { HttpParams } from '@angular/common/http';
import { API_URLS } from '../../../../../constants/api-urls';
import { ApiUrlService } from '../../../../../services/shared-services/api-url.service';

enum Status {
  pending = 0,
  approved = 1,
  rejected = 2,
}


@Component({
  selector: 'ngx-approve-button',
  templateUrl: './approve-button.component.html',
  styleUrls: ['./approve-button.component.scss'],
})
export class ApproveButtonComponent implements ViewCell, OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();
  @Output() save: EventEmitter<any> = new EventEmitter();
  userId = null;
  attendanceApproveRequest: AttendanceApproveRequest = new AttendanceApproveRequest();

  constructor(
    private service: AttendanceService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private router: Router,
    private component: AttendanceUpdateListComponent,
    private sharedService: SharedServiceService,
    private attendanceCountService: AttendanceCountService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
  ) {
    this.userId = authService.getUser();
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit() {
    this.renderValue = this.value.toString().toUpperCase();
  }

  private updateAttendanceCount() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_REQUEST_COUNT, params)
      .subscribe((count) => {
        this.attendanceCountService.updateAttendanceCount(count);
      });
  }

  approve() {
    if (this.userId.id !== this.rowData.employeeId) {
      this.attendanceApproveRequest.id = this.rowData.id;
      this.attendanceApproveRequest.status = Status.approved;
      this.service.attendanceApprove(this.attendanceApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage);
          this.save.emit();
          this.updateAttendanceCount();
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    }
  }

  reject() {
    if (this.userId.id !== this.rowData.employeeId) {
      this.attendanceApproveRequest.id = this.rowData.id;
      this.attendanceApproveRequest.status = Status.rejected;
      this.service.attendanceApprove(this.attendanceApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Request Successfully Rejected.');
          this.save.emit();
          this.updateAttendanceCount();
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    }
  }

}
