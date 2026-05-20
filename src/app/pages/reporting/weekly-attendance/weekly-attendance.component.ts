import {Component, OnInit} from '@angular/core';
import {InTimeComponent} from '../../attendance/attendance-update-list/components/in-time/in-time.component';
import {OutTimeComponent} from '../../attendance/attendance-update-list/components/out-time/out-time.component';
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

@Component({
  selector: 'ngx-weekly-attendance',
  templateUrl: './weekly-attendance.component.html',
  styleUrls: ['./weekly-attendance.component.scss'],
})
export class WeeklyAttendanceComponent implements OnInit {
  weeklyAttendanceList = [];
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
        valuePrepareFunction: (cell, row) => {
          return this.getResponseValue(row.deviation);
        },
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

  getResponseValue(value: any) {
    if (value === null) {
      return '+00:00';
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
    this.getWeeklyAttendanceList();
  }

    parseDate(dateString: string): Date {
        const cleanedDateString = dateString.replace(/[^\d-]/g, '');
        return new Date(cleanedDateString);
    }
  getWeeklyAttendanceList() {
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.WEEKLY_ATTENDANCE_LIST).subscribe(
        (res) => {
          this.date = res.extraInfo;
          this.weeklyAttendanceList = res.replyMessage;
          const splitted = this.date?.split(' to ');
          this.fromDate = this.parseDate(splitted[0]);
          this.toDate = this.parseDate(splitted[1]);
        });
    } else if (this.userRole === 'EMPLOYEE') {
      const params = new HttpParams()
        .set('employeeId', this.userId.id);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.WEEKLY_ATTENDANCE_LIST, params).subscribe(
        (res) => {
          this.date = res.extraInfo;
          this.weeklyAttendanceList = res.replyMessage;
          const splitted = this.date?.split(' to ');
          this.fromDate = this.parseDate(splitted[0]);
          this.toDate = this.parseDate(splitted[1]);
        });
    }
  }

  downloadWeeklyAttendanceReport() {
    const title = `Weekly attendance report of `;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.WEEK_WISE_ATTENDANCE_REPORT).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title + res.extraInfo);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading weekly report');
      },
    );

  }

  downloadWeeklyAttendanceReportTeamLead() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    const title = `Weekly attendance report `;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.WEEK_WISE_ATTENDANCE_REPORT_TEAM_LEAD, params).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title + res.extraInfo);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading weekly report');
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
