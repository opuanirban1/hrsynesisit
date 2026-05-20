import {Component, OnInit} from '@angular/core';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {AuthenticationService} from '../../../authentication/authentication.service';

@Component({
  selector: 'ngx-leave-history',
  templateUrl: './leave-history.component.html',
  styleUrls: ['./leave-history.component.scss'],
})
export class LeaveHistoryComponent implements OnInit {
  serviceUrl: string;
  data: any[] = [];
  leaveTypes: any[] = [];
  source: LocalDataSource = new LocalDataSource();
  user = null;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private leaveService: LeaveService,
    private auth: AuthenticationService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

    this.user = this.auth.getUser();
  }

  settings = {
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
        valuePrepareFunction: (value) => value ?? 0,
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
        valuePrepareFunction: (value) => value ?? 0,
      },
      leaveTypeId: {
        title: 'Leave Type',
        type: 'string',
      },
      status: {
        title: 'Status',
        type: 'string',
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
    this.leaveService.getLeaveType().subscribe(
      (res) => {
        console.log('leave type: ', res);
        this.leaveTypes = res;
        this.getData();
      },
      (error) => {
        console.log(error);
      },
    );
  }

  getData(event?) {
    console.log('Leave Types: ', this.leaveTypes);
    this.leaveService.getLeaveHistoryById(this.user.id).subscribe(
      (res) => {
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
            noOfDays: x.noOfDays,
            leaveTypeId: leaveType ? leaveType : null,
            status: x.status?.charAt(0).toUpperCase() + x.status.slice(1),
          };
        });
        this.source.load(this.data);
      },
      (error) => {
        console.log(error);
      },
    );
  }
}
