import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {API_URLS} from '../../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'ngx-daily-attendance-report',
  templateUrl: './daily-attendance-report.component.html',
  styleUrls: ['./daily-attendance-report.component.scss']
})
export class DailyAttendanceReportComponent implements OnInit {
  attendanceDate: Date = null;
  status: string = null;
  dailyAttendanceList = [];
  date: any;
  userRole = null;
  userId = null;
  serviceUrl: string;

  option: { value: string, viewValue: string }[] = [
    {value: 'homeOffice', viewValue: 'Home Office'},
    {value: 'Absent', viewValue: 'Absent'},
    {value: 'On Leave', viewValue: 'On Leave'},
  ];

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
      inTime: {
        title: 'In Time',
        type: 'string',
        filter: false,
        valuePrepareFunction: (cell, row) => {
          return this.getResponseTypeName(row.inTime);
        },
      },
      outTime: {
        title: 'Out Time',
        type: 'string',
        filter: false,
        valuePrepareFunction: (cell, row) => {
          return this.getResponseTypeName(row.outTime);
        },
      },
      status: {
        title: 'Status',
        type: 'string',
        filter: false,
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
      return value;
    }
  }

  constructor(
    private authService: AuthenticationService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private datePipe: DatePipe) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    this.getDailyAttendanceList();
  }

  isApplyDisabled() {
    if (this.attendanceDate === null && this.status === null) {
      return true;
    }

  }

  applySearchConfig() {
    this.getDailyAttendanceList();
  }


  onResetButtonClick() {
    this.attendanceDate = null;
    this.status = null;
    this.getDailyAttendanceList();
  }

  getDailyAttendanceList() {
    let params: HttpParams;
    if (this.attendanceDate !== null && this.status !== null) {
      params = new HttpParams()
        .set('attendanceDate', this.datePipe.transform(this.attendanceDate, 'yyyy-MM-dd'))
        .set('status', this.status);
    } else if (this.status !== null) {
      params = new HttpParams()
        .set('status', this.status);
    } else if (this.attendanceDate !== null) {
      params = new HttpParams()
        .set('attendanceDate', this.datePipe.transform(this.attendanceDate, 'yyyy-MM-dd'));
    }
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_ATTENDANCE_INFO_REPORT, params).subscribe(
        (res) => {
          // this.date = res.extraInfo;
          this.dailyAttendanceList = res.replyMessage;
        });
    }
    const todayFormatted = this.getDate();
    this.date = todayFormatted;
  }

  getDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + (today.getDate() - 1)).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;
    return todayFormatted;
  }

  downloadDailyPrevAttendanceReport() {
    let params: HttpParams;
    if (this.attendanceDate !== null && this.status !== null) {
      params = new HttpParams()
        .set('attendanceDate', this.datePipe.transform(this.attendanceDate, 'yyyy-MM-dd'))
        .set('status', this.status);
    } else if (this.status !== null) {
      params = new HttpParams()
        .set('status', this.status);
    } else if (this.attendanceDate !== null) {
      params = new HttpParams()
        .set('attendanceDate', this.datePipe.transform(this.attendanceDate, 'yyyy-MM-dd'));
    }
    const todayFormatted = this.getDate();
    const title = `Daily attendance report of ${this.attendanceDate == null ? todayFormatted : this.datePipe.transform(this.attendanceDate, 'yyyy-MM-dd')}`;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_DALY_EXCEL_REPORT, params).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading daily report');
      },
    );

  }

  downloadDailyAttendanceLeadReport() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + (today.getDate() - 1)).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;

    const title = `Daily attendance report of ${todayFormatted}`;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_DALY_FOR_LEAD_REPORT, params).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading daily report');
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
