import {Component, OnInit} from '@angular/core';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {CustomDateRenderComponent} from '../custom-date/custom-date-render.component';
import {ButtonViewComponent} from '../leave-application-grid/components/button-view/button-view.component';
import {StatusViewComponent} from '../leave-application-grid/components/status-view/status-view.component';

@Component({
  selector: 'ngx-leave-requests',
  templateUrl: './leave-requests.component.html',
  styleUrls: ['./leave-requests.component.scss'],
})
export class LeaveRequestsComponent implements OnInit {

  serviceUrl: string;
  data: any[] = [];
  leaveTypes: any[] = [];
  source: LocalDataSource = new LocalDataSource();
  userRole: string = null;
  user: any = null;
  status: boolean;
  isMyTeam: boolean = false;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private service: LeaveService,
    private alertService: AlertService,
    private authService: AuthenticationService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = authService.getUser();
    this.userRole = authService.getRole();
  }

  settings: any = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      // id: {
      //   title: 'ID',
      //   type: 'number',
      // },
      employeeId: {
        title: 'Employee ID',
        type: 'number',
      },
      employeeName: {
        title: 'Employee Name',
        type: 'string',
      },
      applicableFrom: {
        title: 'Applicable From',
        type: 'string',
      },
      applicableTo: {
        title: 'Applicable To',
        type: 'string',
      },
      noOfDays: {
        title: 'No of Days',
        type: 'string',
      },
      leaveTypeId: {
        title: 'Leave Type',
        type: 'string',
      },
      status: {
        title: 'Status',
        type: 'custom',
        renderComponent: StatusViewComponent,
      },
      createdAt: {
        title: 'Applying Date',
        filter: false,
        type: 'custom',
        renderComponent: CustomDateRenderComponent,
      },
      approvedByName: {
        title: 'Approved/Rejected By',
        type: 'string',
        // type: 'html',
        // valuePrepareFunction: (cell, row) => {
        //   const name = row.approvedByName || '';
        //   const date = row.updatedAt ? new Date(row.updatedAt).toLocaleString() : '';
        //   return `${name}<br/>${date}`;
        // },
      },

      // updatedAt: {
      //   title: 'Approved/Rejected Time',
      //   filter: false,
      //   type: 'html',
      //   renderComponent: CustomDateRenderComponent,
      // },
      approval: {
        title: 'Action',
        type: 'custom',
        filter: false,
        renderComponent: ButtonViewComponent,
        onComponentInitFunction: (instance) => {
          instance.save.subscribe(() => {
            this.getAllApplicationsBySupervisor();  // Refresh data
          });
        },
      },
    },
    pager: {
      perPage: 10,
    },
  };


  ngOnInit(): void {
    this.getLeaveTypes();
  }

  getLeaveTypes() {
    this.service.getLeaveType()
      .subscribe(
        (res) => {
          this.leaveTypes = res;
          this.getAllApplicationsBySupervisor();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage('Error occurred while getting leave type');
        },
      );
  }

  getAllApplicationsBySupervisor() {
    this.service.getLeaveApplicationsBySupervisor(this.user?.id, null, this.isMyTeam).subscribe(
      (res) => {
        if (res) {
          this.status = true;
          this.data = res.map(x => {
            let leaveType = '';
            this.leaveTypes.forEach(value => {
              if (value.id === x.leaveTypeId) {
                leaveType = value.leaveType;
              }
            });
            return {
              id: x.id,
              employeeId: x.employeeId,
              employeeName: x.employeeName,
              applicableFrom: x.applicableFrom,
              applicableTo: x.applicableTo,
              noOfDays: x.noOfDays === 0 ? 0.5 : x.noOfDays,
              leaveTypeId: leaveType ? leaveType : null,
              status: x.status?.charAt(0).toUpperCase() + x.status?.slice(1),
              createdAt: x.createdAt,
              isCancelled: x.isCancelled,
              approvedByName: (x.approvedByName || x.rejectedByName),
              updatedAt: x.updatedAt,
            };
          });
          this.source.load(this.data);
        }
      },
      (error) => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting leave application');
      },
    );
  }

}
