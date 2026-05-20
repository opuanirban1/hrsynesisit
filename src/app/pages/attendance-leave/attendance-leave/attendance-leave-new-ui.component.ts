import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/shared-services/api.service';
import { ApiUrlService } from '../../../services/shared-services/api-url.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpParams } from '@angular/common/http';
import { API_URLS } from '../../../constants/api-urls';
import { LeaveCountService } from '../../../services/shared-services/leave-count.service';
import { AttendanceCountService } from '../../../services/shared-services/attendance-count.service';

@Component({
  selector: 'ngx-attendance-leave-new-ui',
  templateUrl: './attendance-leave-new-ui.component.html',
  styleUrls: ['./attendance-leave-new-ui.component.scss']
})
export class AttendanceLeaveNewUiComponent implements OnInit {

  // Badge counts for each tab
  attendanceRequestCount: number = 0;
  leaveRequestCount: number = 0;
  activeTabIndex: number = 0;
  serviceUrl: string;
  userId: any = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private authService: AuthenticationService,
    private leaveCountService: LeaveCountService,
    private attendanceCountService: AttendanceCountService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    // Get actual counts from services
    this.getRequestCount();
    this.getLeaveRequestCount();

    // Subscribe to count updates
    this.leaveCountService.leaveCount$.subscribe(count => {
      this.leaveRequestCount = count;
    });

    this.attendanceCountService.attendanceCount$.subscribe(count => {
      this.attendanceRequestCount = count;
    });
  }

  getRequestCount() {
    if (this.userId?.id) {
      const params = new HttpParams()
        .set('employeeId', this.userId.id);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_REQUEST_COUNT, params).subscribe(
        (res) => {
          this.attendanceRequestCount = res;
          this.attendanceCountService.updateAttendanceCount(res);
        });
    }
  }

  getLeaveRequestCount() {
    if (this.userId?.id) {
      const params = new HttpParams()
        .set('employeeId', this.userId.id);
      this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_LEAVE_APPLICATION_COUNT, params).subscribe(
        (res) => {
          this.leaveRequestCount = res;
          this.leaveCountService.updateLeaveCount(res);
        });
    }
  }

  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.includes(route);
  }

  navigateToTab(route: string): void {
    this.router.navigateByUrl(route);
  }
}
