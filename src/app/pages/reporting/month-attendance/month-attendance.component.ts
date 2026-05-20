import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {API_URLS} from '../../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';
import {AlertService} from '../../../services/shared-services/alert.service';
import {
  CustomRendererComponent,
} from '../../attendance/attendance-update-list/components/custom-renderer/custom-renderer.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-month-attendance',
  templateUrl: './month-attendance.component.html',
  styleUrls: ['./month-attendance.component.scss'],
})
export class MonthAttendanceComponent implements OnInit {
  selectedValue: string = null;
  getMonth: any;
  options: { value: number, viewValue: string }[] = [
    {value: 1, viewValue: 'JANUARY'},
    {value: 2, viewValue: 'FEBRUARY'},
    {value: 3, viewValue: 'MARCH'},
    {value: 4, viewValue: 'APRIL'},
    {value: 5, viewValue: 'MAY'},
    {value: 6, viewValue: 'JUNE'},
    {value: 7, viewValue: 'JULY'},
    {value: 8, viewValue: 'AUGUST'},
    {value: 9, viewValue: 'SEPTEMBER'},
    {value: 10, viewValue: 'OCTOBER'},
    {value: 11, viewValue: 'NOVEMBER'},
    {value: 12, viewValue: 'DECEMBER'},
  ];
  monthlyAttendanceList = [];
  date: any;
  fromDate: any;
  toDate: any;
  userRole = null;
  userId = null;
  serviceUrl: string;
  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return cell.row.index + 1;
        },
        filter: false,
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
      department: {
        title: 'Department',
        type: 'string',
        filter: false,
      },
      designation: {
        title: 'Designation',
        type: 'string',
        filter: false,
      },
      officeHour: {
        title: 'Office Hour',
        type: 'string',
        filter: false,
        valuePrepareFunction: (cell, row) => {
          return this.getResponseTypeName(row.officeHour);
        },
      },
      workingDuration: {
        title: 'Working Hour',
        type: 'string',
        filter: false,
      },
      deviation: {
        title: 'Deviation',
        type: 'custom',
        filter: false,
        renderComponent: CustomRendererComponent,
      },
    },
    pager: {
      perPage: 200,
    },
  };

  getResponseTypeName(value: any) {
    if (value === null) {
      return '-';
    } else {
      return value + ':00';
    }
  }

  constructor(
    private authService: AuthenticationService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    this.getMonthlyAttendanceList();
    this.getMonth = new Date().getMonth() + 1;
  }

  parseDate(dateString: string): Date {
    const cleanedDateString = dateString.replace(/[^\d-]/g, '');
    return new Date(cleanedDateString);
  }

  isApplyDisabled() {
    if (this.selectedValue === null) {
      return true;
    }

  }

  onResetButtonClick() {
    this.selectedValue = null;
    this.getMonthlyAttendanceList();
  }

  applySearchConfig() {
    this.getMonthlyAttendanceList();
  }

  getMonthlyAttendanceList() {
    Swal.showLoading();
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      let params: HttpParams;
      if (this.selectedValue !== null) {
        params = new HttpParams()
          .set('month', this.selectedValue);
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.MONTHLY_ATTENDANCE_LIST, params).subscribe(
        (res) => {
          Swal.close();
          this.date = res.extraInfo;
          this.monthlyAttendanceList = res.replyMessage;
          const splitted = this.date?.split(' to ');
          this.fromDate = this.parseDate(splitted[0]);
          this.toDate = this.parseDate(splitted[1]);
        }, error => {
          Swal.close();
          this.alertService.showSuccessAlertMessage('Error occurred while getting Monthly Attendance Report');
        });
    } else if (this.userRole === 'EMPLOYEE') {
      let params: HttpParams;
      if (this.selectedValue !== null) {
        params = new HttpParams()
          .set('employeeId', this.userId.id)
          .set('month', this.selectedValue);
      } else {
        params = new HttpParams()
          .set('employeeId', this.userId.id);
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.MONTHLY_ATTENDANCE_LIST, params).subscribe(
        (res) => {
          Swal.close();
          this.date = res.extraInfo;
          this.monthlyAttendanceList = res.replyMessage;
          const splitted = this.date?.split(' to ');
          this.fromDate = this.parseDate(splitted[0]);
          this.toDate = this.parseDate(splitted[1]);
        }, error => {
          Swal.close();
          this.alertService.showSuccessAlertMessage('Error occurred while getting Monthly Attendance Report');
        });
    }
  }


  downloadMonthlyAttendanceReport() {
    const title = `Monthly attendance report of `;
    let params: HttpParams;
    if (this.selectedValue !== null) {
      params = new HttpParams()
        .set('month', this.selectedValue);
    }
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.MONTH_WISE_ATTENDANCE_REPORT, params).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title + res.extraInfo);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading monthly report');
      },
    );

  }

  downloadMonthlyAttendanceEmployeeWiseReport() {
    let params: HttpParams;
    if (this.selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', this.userId.id)
        .set('month', this.selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', this.userId.id);
    }
    const title = `Monthly attendance report of `;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.MONTHLY_ATTENDANCE_REPORT_EMPLOYEE, params).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title + res.extraInfo);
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
