import {Component, OnDestroy, OnInit} from '@angular/core';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {CustomDateRenderComponent} from '../custom-date/custom-date-render.component';
import {ButtonViewComponent} from './components/button-view/button-view.component';
import {Subscription} from 'rxjs';
import {SharedServiceService} from '../../../services/shared-services/shared-service.service';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';

import {saveAs} from "@progress/kendo-file-saver";
import {FileType} from "../leave.model";



@Component({
  selector: 'ngx-leave-application-grid',
  templateUrl: './leave-application-grid.component.html',
  styleUrls: ['./leave-application-grid.component.scss'],
})

export class LeaveApplicationGridComponent implements OnInit, OnDestroy  {
  serviceUrl: string;
  data: any[] = [];
  leaveTypes: any[] = [];
  source: LocalDataSource = new LocalDataSource();
  userRole: string = null;
  user: any = null;
  subscription: Subscription;
  selectedValue: string = null;
  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private service: LeaveService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private sharedService: SharedServiceService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = authService.getUser();
    this.userRole = authService.getRole();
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
        sortable: true, // Enable sorting on this field
        sortDirection: 'desc',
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
      createdAt: {
        title: 'Applying Date',
        filter: false,
        type: 'custom',
        renderComponent: CustomDateRenderComponent,
      },
      approval: {
        title: 'Update',
        type: 'custom',
        filter: false,
        renderComponent: ButtonViewComponent,
        onComponentInitFunction(instance) {
          // instance.approveApplication.subscribe(row => {

          // });
          // instance.rejectApplication.subscribe(row => {

          // });
        },
      },
    },
    pager: {
      perPage: 10,
    },
  };


  ngOnInit(): void {
    this.getLeaveTypes();
    this.subscription = this.sharedService.triggerInit$.subscribe(() => {
      this.initializeGrid();
    });
  }
  initializeGrid() {
    this.getLeaveTypes();
    this.getAllApplications();
    // Your grid initialization logic here
  }

  ngOnDestroy(): void {
    // Unsubscribe to prevent memory leaks
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  getLeaveTypes() {
    this.service.getLeaveType()
      .subscribe(
        (res) => {
          this.leaveTypes = res;
          this.getAllApplications();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage('Error occurred while getting leave type');
        },
      );
  }

  getAllApplications(event?) {
    this.service.getLeaveApplication()
      .subscribe(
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
              status: x.status.charAt(0).toUpperCase() + x.status.slice(1),
              createdAt: x.createdAt,
            };
          });
          this.source.load(this.data);
        },
        (error) => {
          this.alertService.showSuccessAlertMessage('Error occurred while getting leave application');
        },
      );
  }
  downloadLeaveApplicationReport() {
    const title = `Leave application report`;

    this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_LEAVE_APPLICATION_REPORT).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading monthly report');
      },
    );

  }
  downloadFile(fileType: FileType, file, fileName) {
    if (file !== null) {
      let input: string;
      if (fileType === FileType.CSV) {
        input = 'data:application/csv;base64,';
        fileName = fileName + '.csv';
      } else if (fileType === FileType.PDF) {
        input = 'data:application/pdf;base64,';
        fileName = fileName + '.pdf';
      } else if (fileType === FileType.EXCEL) {
        input = 'data:application/excel;base64,';
        // fileName = fileName + '.xls';
        fileName = fileName + '.xls';
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = 'data:application/excel;base64,';
        // fileName = fileName + '.xls';
        fileName = fileName + '.xlsx';
      } else {
        return;
      }
      fetch(input + file)
        .then(function (resp) {
          return resp.blob();
        })
        .then(function (blob) {
          saveAs(blob, fileName);
        });
    }
  }
}
