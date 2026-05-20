import {Component, OnInit} from '@angular/core';
import {InTimeComponent} from '../../attendance/attendance-update-list/components/in-time/in-time.component';
import {OutTimeComponent} from '../../attendance/attendance-update-list/components/out-time/out-time.component';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {API_URLS} from '../../../constants/api-urls';
import Swal from 'sweetalert2';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {HttpParams} from '@angular/common/http';
import {FileType} from '../../attendance/attendance.model';
import {AlertService} from '../../../services/shared-services/alert.service';
import {saveAs} from '@progress/kendo-file-saver';

@Component({
  selector: 'ngx-daily-attendance',
  templateUrl: './daily-attendance.component.html',
  styleUrls: ['./daily-attendance.component.scss'],
})
export class DailyAttendanceComponent implements OnInit {
  dailyAttendanceList = [];
  date: any;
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
      duration: {
        title: 'Duration',
        type: 'string',
        filter: false,
        valuePrepareFunction: (cell, row) => {
          return this.getResponseTypeName(row.duration);
        },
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
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    this.getDailyAttendanceList();
  }


  getDailyAttendanceList() {
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_ATTENDANCE_LIST).subscribe(
        (res) => {
          // this.date = res.extraInfo;
          this.dailyAttendanceList = res.replyMessage;
        });
    } else if (this.userRole === 'EMPLOYEE') {
      const params = new HttpParams()
        .set('employeeId', this.userId.id);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_ATTENDANCE_LIST, params).subscribe(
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

    const todayFormatted = this.getDate();
    const title = `Daily attendance report of ${todayFormatted}`;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_DALY_REPORT).subscribe(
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
