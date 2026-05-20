import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {OnLeaveComponent} from './components/on-leave/on-leave.component';
import {HomeOfficeComponent} from './components/home-office/home-office.component';
import {InTimeComponent} from './components/in-time/in-time.component';
import {OutTimeComponent} from './components/out-time/out-time.component';
import {RemaksComponent} from './components/remaks/remaks.component';
import {ApproveButtonComponent} from './components/approve-button/approve-button.component';
import {CustomDateRenderComponent} from './components/custom-date-render/custom-date-render.component';
import {LocalDataSource} from 'ng2-smart-table';

@Component({
  selector: 'ngx-attendance-update-list',
  templateUrl: './attendance-update-list.component.html',
  styleUrls: ['./attendance-update-list.component.scss'],
})
export class AttendanceUpdateListComponent implements OnInit {
  attendanceRequestList = [];
  userRole = null;
  userId = null;
  status: boolean;
  source: LocalDataSource = new LocalDataSource();
  currentFilter: any = null;

  settings: any = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      attendanceDate: {
        title: 'Attendance Date',
        type: 'string',
        filter: true,
        sortDirection: 'desc',
      },
      employeeId: {
        title: 'Employee ID',
        type: 'number',
        filter: true,
      },
      employeeName: {
        title: 'Employee Name',
        type: 'string',
        filter: true,
      },
      inTime: {
        title: 'In Time',
        type: 'custom',
        filter: false,
        renderComponent: InTimeComponent,
      },
      outTime: {
        title: 'Out Time',
        type: 'custom',
        filter: false,
        renderComponent: OutTimeComponent,
      },
      homeOffice: {
        title: 'Home Office?',
        type: 'custom',
        filter: false,
        renderComponent: HomeOfficeComponent,
      },
      onLeave: {
        title: 'On Leave?',
        type: 'custom',
        filter: false,
        renderComponent: OnLeaveComponent,
      },
      createdAt: {
        title: 'Applying Date',
        filter: false,
        type: 'custom',
        renderComponent: CustomDateRenderComponent,
      },
      remarks: {
        title: 'Remarks',
        type: 'custom',
        filter: false,
        renderComponent: RemaksComponent,
      },
      approval: {
        title: 'Action',
        type: 'custom',
        filter: true,
        sortDirection: 'desc',
        renderComponent: ApproveButtonComponent,
        onComponentInitFunction: (instance) => {
          instance.save.subscribe(() => {
            this.getAttendanceRequests();
          });
        },
      },
    },
    pager: {
      perPage: 10,
    },
  };

  constructor(private route: ActivatedRoute,
              private formBuilder: FormBuilder,
              private datePipe: DatePipe,
              private alertService: AlertService,
              private router: Router,
              private attendanceService: AttendanceService,
              private authService: AuthenticationService) {
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    this.getAttendanceRequests();
  }

  getAttendanceRequests() {
    if (this.userRole === 'EMPLOYEE') {
      this.attendanceService.getUpdateAttendanceRequestListBySupervisor(this.userId?.id).subscribe(value => {
        this.status = value.success;
        this.attendanceRequestList = value.replyMessage;
        this.source.load(this.attendanceRequestList);
        this.reapplyFilter();
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting request list');
      });
    }
    if (this.userRole !== 'EMPLOYEE') {
      this.attendanceService.getUpdateAttendanceRequestList(false).subscribe(value => {
        this.status = value.success;
        this.attendanceRequestList = value.replyMessage;
        this.source.load(this.attendanceRequestList);
        this.reapplyFilter();
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting request list');
      });
    }
  }

  getAttendanceRequest() {
    if (this.status === true) {
      this.settings = {
        actions: {
          add: false,
          edit: false,
          delete: false,
        },
        columns: {
          attendanceDate: {
            title: 'Attendance Date',
            type: 'string',
            filter: true,
          },
          employeeId: {
            title: 'Employee ID',
            type: 'number',
            filter: true,
          },
          employeeName: {
            title: 'Employee Name',
            type: 'string',
            filter: true,
          },
          inTime: {
            title: 'In Time',
            type: 'custom',
            filter: false,
            renderComponent: InTimeComponent,
          },
          outTime: {
            title: 'Out Time',
            type: 'custom',
            filter: false,
            renderComponent: OutTimeComponent,
          },
          homeOffice: {
            title: 'Home Office?',
            type: 'custom',
            filter: false,
            renderComponent: HomeOfficeComponent,
          },
          onLeave: {
            title: 'On Leave?',
            type: 'custom',
            filter: false,
            renderComponent: OnLeaveComponent,
          },
          createdAt: {
            title: 'Applying Date',
            filter: false,
            type: 'custom',
            renderComponent: CustomDateRenderComponent,
          },
          remarks: {
            title: 'Remarks',
            type: 'custom',
            filter: false,
            renderComponent: RemaksComponent,
          },
          approval: {
            title: 'Action',
            type: 'custom',
            filter: false,
            renderComponent: ApproveButtonComponent,
          },
        },
        pager: {
          perPage: 10,
        },
      };
    } else {
      this.settings = {
        actions: {
          add: false,
          edit: false,
          delete: false,
        },
        columns: {
          attendanceDate: {
            title: 'Attendance Date',
            type: 'string',
            filter: true,
          },
          employeeId: {
            title: 'Employee ID',
            type: 'number',
            filter: true,
          },
          employeeName: {
            title: 'Employee Name',
            type: 'string',
            filter: true,
          },
          inTime: {
            title: 'In Time',
            type: 'string',
            filter: false,
          },
          outTime: {
            title: 'Out Time',
            type: 'string',
            filter: false,
          },
          homeOffice: {
            title: 'Home Office?',
            type: 'custom',
            filter: false,
            renderComponent: HomeOfficeComponent,
          },
          onLeave: {
            title: 'On Leave?',
            type: 'custom',
            filter: false,
            renderComponent: OnLeaveComponent,
          },
          createdAt: {
            title: 'Applying Date',
            filter: false,
            type: 'custom',
            renderComponent: CustomDateRenderComponent,
          },
          remarks: {
            title: 'Remarks',
            type: 'string',
            filter: false,
          },
          isApproved: {
            title: 'Action',
            type: 'string',
            filter: false,
          },
        },
        pager: {
          perPage: 10,
        },
      };
    }
  }

  onFilter(event: any) {
    this.currentFilter = event.filter;
  }

  reapplyFilter() {
    if (this.currentFilter) {
      this.source.setFilter(this.currentFilter, true);
    }
  }
}
