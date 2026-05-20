import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApprovalRequestList, AttendanceApproveRequest} from '../../attendance/attendance-update-list/attendance.model';
import {AttendanceCountService} from '../../../services/shared-services/attendance-count.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';

enum Status {
  pending = 0,
  approved = 1,
  rejected = 2,
}

@Component({
  selector: 'ngx-attendance-requests',
  templateUrl: './attendance-requests.component.html',
  styleUrls: ['./attendance-requests.component.scss']
})
export class AttendanceRequestsComponent implements OnInit {
  isModalOpen = false;
  userRole = null;
  userId = null;
  status: boolean;
  attendanceRequestList = [];
  attendanceApproveRequest: AttendanceApproveRequest = new AttendanceApproveRequest();
  approvalRequestList: ApprovalRequestList = new ApprovalRequestList();
  selectedItems: any[] = [];
  filteredData: any[] = [];
  searchText: string = '';
  isRemarksModalOpen: boolean = false;
  selectedRemarks: string;
  serviceUrl: string;
  isMyTeam: boolean = false;
  constructor(private alertService: AlertService,
              private attendanceService: AttendanceService,
              private authService: AuthenticationService,
              private attendanceCountService: AttendanceCountService,
              private apiUrlService: ApiUrlService,
              private apiService: ApiService,
              private router: Router) {
    this.userRole = authService.getRole();
    this.userId = authService.getUser();

    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getAttendanceRequest();
  }

  // Update attendance count after approval/rejection actions
  updateAttendanceRequestCount() {
    if (this.userId?.id) {
      const params = new HttpParams()
        .set('employeeId', this.userId.id);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_REQUEST_COUNT, params).subscribe(
        (res) => {
          this.attendanceCountService.updateAttendanceCount(res);
        });
    }
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  convertTimeToDate(time: string): Date {
    const today = new Date();
    const [hours, minutes, seconds] = time?.split(':').map(Number);
    return new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes, seconds);
  }

  toggleSelection(item: any) {
    const index = this.selectedItems.findIndex(x => x.id === item.id);
    if (index === -1) {
      this.selectedItems.push(item);
    } else {
      this.selectedItems.splice(index, 1);
    }
  }

  isSelected(item: any): boolean {
    return this.selectedItems.findIndex(x => x.id === item.id) !== -1;
  }

  isAllSelected(): boolean {
    const pendingItems = this.filteredData.filter(item => item.isApproved === 'pending'
      && item.employeeId !== this.userId.id);
    return pendingItems.length > 0 && pendingItems.every(item => this.isSelected(item));
  }

  toggleSelectAll() {
    const pendingItems = this.filteredData.filter(item => item.isApproved === 'pending'
      && item.employeeId !== this.userId.id);
    if (this.isAllSelected()) {
      this.selectedItems = [];
    } else {
      this.selectedItems = [...pendingItems];
    }
  }

  filterData() {
    if (!this.searchText) {
      this.filteredData = this.attendanceRequestList;
    } else {
      this.filteredData = this.attendanceRequestList.filter(item =>
        item.employeeName.toLowerCase().includes(this.searchText.toLowerCase()));
    }
  }

  approveSelected() {
    if (this.selectedItems.length === 0) {
      this.alertService.showSuccessAlertMessage('Please select at least one request');
      return;
    }

    this.approvalRequestList.applicationId = this.selectedItems.map(item => item.id);
    this.approvalRequestList.status = Status.approved;
    this.attendanceService.attendanceApproveBulk(this.approvalRequestList).subscribe(
      (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage);
        this.getAttendanceRequest();
        this.updateAttendanceRequestCount(); // Update count after approval
        this.selectedItems = [];
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  rejectSelected() {
    if (this.selectedItems.length === 0) {
      this.alertService.showSuccessAlertMessage('Please select at least one request');
      return;
    }

    this.approvalRequestList.applicationId = this.selectedItems.map(item => item.id);
    this.approvalRequestList.status = Status.rejected;
    this.attendanceService.attendanceApproveBulk(this.approvalRequestList).subscribe(
      (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage);
        this.getAttendanceRequest();
        this.updateAttendanceRequestCount(); // Update count after rejection
        this.selectedItems = [];
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  approve(employeeId: number, applicationId: number) {
    if (this.userId.id !== employeeId) {
      this.attendanceApproveRequest.id = applicationId;
      this.attendanceApproveRequest.status = Status.approved;
      this.attendanceService.attendanceApprove(this.attendanceApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage);
          this.getAttendanceRequest();
          this.updateAttendanceRequestCount(); // Update count after approval
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    }
  }

  reject(employeeId: number, applicationId: number) {
    if (this.userId.id !== employeeId) {
      this.attendanceApproveRequest.id = applicationId;
      this.attendanceApproveRequest.status = Status.rejected;
      this.attendanceService.attendanceApprove(this.attendanceApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Request Successfully Rejected.');
          this.getAttendanceRequest();
          this.updateAttendanceRequestCount(); // Update count after rejection
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    }
  }

  getAttendanceRequest() {
    if (this.userRole === 'EMPLOYEE') {
      this.attendanceService.getUpdateAttendanceRequestListBySupervisor(this.userId?.id).subscribe(value => {
        this.status = value.success;
        this.attendanceRequestList = value.replyMessage;
        this.filteredData = this.attendanceRequestList;
        // if (this.status === false) {
        //   this.attendanceService.getAttendanceRequestList(this.userId.id).subscribe(valuea => {
        //     this.attendanceRequestList = valuea.replyMessage;
        //   });
        //   this.getAttendanceRequest();
        // } else {
        //   this.getAttendanceRequest();
        // }
      }, error => {
        this.alertService.showSuccessAlertMessage(error.error.replyMessage);
      });
    }
    if (this.userRole !== 'EMPLOYEE') {
      this.attendanceService.getUpdateAttendanceRequestList(this.isMyTeam).subscribe(value => {
        this.status = value.success;
        this.attendanceRequestList = value.replyMessage;
        this.filteredData = this.attendanceRequestList;
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting request list');
      });
    }
  }

  closeRemarksModal() {
    this.isRemarksModalOpen = false;
    this.selectedRemarks = '';
  }
  openRemarksModal(remarks: string) {
    this.selectedRemarks = remarks;
    this.isRemarksModalOpen = true;
  }

  navigateToOutstationRequest() {
    this.router.navigate(['/pages/attendance-leave/attendance-outstation-desktop']);
  }
}
