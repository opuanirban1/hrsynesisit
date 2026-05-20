import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ApiService } from '../../../services/shared-services/api.service';
import { ApiUrlService } from '../../../services/shared-services/api-url.service';
import { HttpParams } from '@angular/common/http';
import { saveAs } from '@progress/kendo-file-saver';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { API_URLS } from '../../../constants/api-urls';
import { FileType } from '../../attendance/attendance.model';
import Swal from 'sweetalert2';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-month-attendance-call-center-dip',
  templateUrl: './month-attendance-call-center-dip.component.html',
  styleUrls: ['./month-attendance-call-center-dip.component.scss']
})
export class MonthAttendanceCallCenterDipComponent implements OnInit {
  attendanceData: any[] = [];
  serviceUrl: string;
  loading = false;
  currentMonth = new Date().getMonth() + 1;
  userId: any;
  selectedValue: string = null;
  getMonth: any;
  options: { value: number, viewValue: string }[] = [
    {value: 0, viewValue: 'DECEMBER 16 - JANUARY 15 (previous year to current year)' },
    {value: 1, viewValue: 'JANUARY 16 - FEB 15'},
    {value: 2, viewValue: 'FEBRUARY 16 - MAR 15'},
    {value: 3, viewValue: 'MARCH 16 - APR 15'},
    {value: 4, viewValue: 'APRIL 16 - MAY 15'},
    {value: 5, viewValue: 'MAY 16 - JUN 15'},
    {value: 6, viewValue: 'JUNE 16 - JUL 15'},
    {value: 7, viewValue: 'JULY 16 - AUG 15'},
    {value: 8, viewValue: 'AUGUST 16 - SEP 15'},
    {value: 9, viewValue: 'SEPTEMBER 16 - OCT 15'},
    {value: 10, viewValue: 'OCTOBER 16 - NOV 15'},
    {value: 11, viewValue: 'NOVEMBER 16 - DEC 15'},
    {value: 12, viewValue: 'DECEMBER 16 - JAN 15'},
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
      userId: {
        title: 'Call Center ID',
        type: 'number',
        filter: true,
      },
      userUniqueId: {
        title: 'User ID',
        type: 'string',
        filter: true,
      },
      userName: {
        title: 'Name',
        type: 'string',
        filter: true,
      },
      tag: {
        title: 'Tag',
        type: 'string',
        filter: true,
      },
      center: {
        title: 'Center',
        type: 'string',
        filter: true,
      },
      morning: {
        title: 'Morning Shift',
        type: 'number',
        filter: true,
      },
      evening: {
        title: 'Evening Shift',
        type: 'number',
        filter: true,
      },
      night: {
        title: 'Night Shift',
        type: 'number',
        filter: true,
      },
      workingHours: {
        title: 'Working Hours',
        type: 'number',
        valuePrepareFunction: (value, row, cell) => {
          const morningHours = (row.morning || 0) * 7;
          const eveningHours = (row.evening || 0) * 6;
          const nightHours = (row.night || 0) * 11;
          return morningHours + eveningHours + nightHours;
        }
      },
      duration: {
        title: 'Total Duration',
        type: 'string',
        filter: false,
        valuePrepareFunction: (value) => {
          if (!value) return '00:00';
          let hours = Math.floor(value / 3600);
          let minutes = Math.floor((value % 3600) / 60);
          const seconds = value % 60;
          
          // Add 1 minute if there are any seconds
          if (seconds > 0) {
            minutes += 1;
            // Handle case where minutes becomes 60
            if (minutes === 60) {
              hours += 1;
              minutes = 0;
            }
          }
          
          return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
      },
    },
    pager: {
      perPage: 200,
    },
  };

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private authenticationService: AuthenticationService,
    private alertService: AlertService,
  ) {
    this.apiUrlService.getUrl().subscribe((url) => {
      this.serviceUrl = url.url;
    });
    this.userId = this.authenticationService.getUser();
  }

  ngOnInit(): void {
    this.getMonth = this.getCurrentPeriodValue();
    this.selectedValue = this.getMonth;
    this.onSearch();
  }

  getCurrentPeriodValue(): number {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth(); // JavaScript months are 0-based

    return currentMonth;
  }

  applySearchConfig() {
    this.onSearch();
  }

  onSearch(): void {
    this.loading = true;
    Swal.showLoading();
    const params = new HttpParams()
      .set('month', this.selectedValue?.toString() || this.getMonth.toString())
      .set('center', 'DIP');

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_DATA, params)
      .subscribe(
        (response) => {
          this.loading = false;
          Swal.close();
          this.attendanceData = response.replyMessage || [];
        },
        (error) => {
          this.loading = false;
          Swal.close();
          this.alertService.showErrorAlert('Error occurred while getting attendance data');
        }
      );
  }

  downloadExcel(): void {
    Swal.showLoading();
    const params = new HttpParams()
      .set('month', this.selectedValue?.toString() || this.getMonth.toString())
      .set('center', 'DIP');

    const monthNames = [
     'December 16 - January 15', 'January 16 - February 15', 'February 16 - March 15', 'March 16 - April 15', 'April 16 - May 15', 'May 16 - June 15',
      'June 16 - July 15', 'July 16 - August 15', 'August 16 - September 15', 'September 16 - October 15', 'October 16 - November 15',
      'November 16 - December 15', 'December 16 - January 15'
    ];
    const monthNumber = parseInt(this.selectedValue?.toString() || this.getMonth.toString());
    const monthName = monthNames[monthNumber];

    const title = `call_center_dip_attendance_${monthName}`;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_REPORT, params)
      .subscribe(
        (res) => {
          Swal.close();
          if (res.success) {
            this.downloadFile(FileType.EXCEL, res.replyMessage, title);
          }
        },
        (error) => {
          Swal.close();
          this.alertService.showErrorAlert('Error occurred while downloading report');
        }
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
        fileName = fileName + '.xls';
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = 'data:application/excel;base64,';       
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

  isValidInput(month: number, year: number): boolean {
    if (!month || !year) {
      return false;
    }
    const currentDate = new Date();
    const inputDate = new Date(year, month - 1);
    return inputDate <= currentDate;
  }

  onResetButtonClick() {
    this.selectedValue = null;
    this.onSearch();
  }

  isApplyDisabled() {
    if (this.selectedValue === null) {
      return false; // Allow search with current month when no selection
    }
    return false;
  }
} 