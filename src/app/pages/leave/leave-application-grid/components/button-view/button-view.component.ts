import {Component, EventEmitter, Input, NgModule, OnInit, Output} from '@angular/core';
import {ViewCell} from 'ng2-smart-table';
import {LeaveApproveRequest} from '../../../leave.model';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {ApiUrlService} from '../../../../../services/shared-services/api-url.service';
import {LeaveService} from '../../../../../services/module-based-services/leave.service';
import {AlertService} from '../../../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../../../authentication/authentication.service';
import {LeaveApplicationComponent} from '../../../leave-application/leave-application.component';
import {LeaveApplicationGridComponent} from '../../leave-application-grid.component';
import {LeaveModule} from '../../../leave.module';
import {SharedServiceService} from '../../../../../services/shared-services/shared-service.service';
import { LeaveCountService } from '../../../../../services/shared-services/leave-count.service';
import { HttpParams } from '@angular/common/http';
import { ApiService } from '../../../../../services/shared-services/api.service';
import { API_URLS } from '../../../../../constants/api-urls';

enum Status {
  pending = 0,
  approved = 1,
  rejected = 2,
}
@Component({
  selector: 'ngx-button-view',
  templateUrl: './button-view.component.html',
  styleUrls: ['./button-view.component.scss'],
})
export class ButtonViewComponent implements ViewCell, OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();
  @Output() save: EventEmitter<any> = new EventEmitter();
  userId: any = null;
  leaveApproveRequest: LeaveApproveRequest = new LeaveApproveRequest();
  // applicationComponent: LeaveApplicationGridComponent;
  constructor(
    private http: HttpClient,
    private router: Router,
    private apiUrlService: ApiUrlService,
    private service: LeaveService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    // private applicationComponent: LeaveApplicationGridComponent,
    private sharedService: SharedServiceService,
    private leaveCountService: LeaveCountService,
    private apiService: ApiService,
  ) {
    this.userId = authService.getUser();
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit() {
    this.renderValue = this.value.toString().toUpperCase();
  }

  private updateLeaveCount() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_LEAVE_APPLICATION_COUNT, params)
      .subscribe((count) => {
        this.leaveCountService.updateLeaveCount(count);
      });
  }

  approve() {
    if (this.rowData.employeeId !== this.userId.id) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = Status.approved;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.service.leaveApprove(this.leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Successfully approved application.');
          this.save.emit(this.rowData);
          this.sharedService.triggerGridInit();
          this.updateLeaveCount();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    }
  }
  cancel() {
    if (this.rowData.employeeId === this.userId.id) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = null;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.service.leaveCancel(this.leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage);
          this.sharedService.triggerGridInit();
          this.updateLeaveCount();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    }
  }

  reject() {
    if (this.rowData.employeeId !== this.userId.id) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = Status.rejected;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.service.leaveApprove(this.leaveApproveRequest).subscribe(
        (res) => {
          // this.router.navigate(["/pages/leave/application-grid"]);
          this.alertService.showSuccessAlertMessage('Successfully rejected application.');
          this.sharedService.triggerGridInit();
          this.updateLeaveCount();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    }
  }

}
