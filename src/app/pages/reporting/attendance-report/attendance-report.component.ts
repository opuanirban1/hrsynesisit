import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {
  CustomRendererComponent,
} from '../../attendance/attendance-update-list/components/custom-renderer/custom-renderer.component';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import Swal from 'sweetalert2';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'ngx-attendance-report',
  templateUrl: './attendance-report.component.html',
  styleUrls: ['./attendance-report.component.scss'],
})
export class AttendanceReportComponent implements OnInit {
  @ViewChild('autoInput') input: ElementRef;
  selectedValue: string = null;
  getMonth: any;
  filteredOptions: Observable<EmployeeNameWithId[]>;
  disableMonthlyReportButton: boolean = true;
  employeeName: string = '';
  disableUserName = false;
  options: EmployeeNameWithId[];
  department: string = '';
  employeeID: string = '';
  joiningDate: string = '';
  dateTo: string = '';
  option: { value: number, viewValue: string }[] = [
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
  fromDate: Date  = null;
  toDate: Date  = null;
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
        title: 'department',
        type: 'string',
        filter: false,
      },
      designation: {
        title: 'designation',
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
    private datePipe: DatePipe,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    // this.getMonthlyAttendanceList();
    this.getMonth = new Date().getMonth() + 1;
    if (this.authService.getRole() === 'EMPLOYEE') {
      this.getEmployeeNamesForTeamLead(this.authService.userInfo.username);
    } else {
      this.getEmployeeNames();
    }
  }

  parseDate(dateString: string): Date {
    const cleanedDateString = dateString.replace(/[^\d-]/g, '');
    return new Date(cleanedDateString);
  }

  isApplyDisabled() {
    if (this.fromDate === null && this.toDate === null) {
      return true;
    }

  }

  onResetButtonClick() {
    this.fromDate = null;
    this.toDate = null;
    this.employeeID = null;
    this.getEmployeeNames();
  }

  applySearchConfig() {
    this.getMonthlyAttendanceList();
  }

  getMonthlyAttendanceList() {
    Swal.showLoading();
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      let params: HttpParams;
      if (this.fromDate !== null && this.toDate !== null) {
        params = new HttpParams()
          .set('employeeId', this.employeeID)
          .set('fromDate', this.datePipe.transform(this.fromDate, 'yyyy-MM-dd'))
          .set('toDate', this.datePipe.transform(this.toDate, 'yyyy-MM-dd'));
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_LIST, params).subscribe(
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
      if (this.fromDate !== null && this.toDate !== null) {
        params = new HttpParams()
          .set('fromDate', this.datePipe.transform(this.fromDate, 'yyyy-MM-dd'))
          .set('toDate', this.datePipe.transform(this.toDate, 'yyyy-MM-dd'))
          .set('employeeId', this.employeeID);
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_LIST, params).subscribe(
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

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === '') {
      this.disableMonthlyReportButton = true;
    }
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.options = res.replyMessage;
          // console.log(this.options);
          this.filteredOptions = of(this.options);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  getEmployeeNamesForTeamLead(userName: any) {
    const params = new HttpParams()
      .set('userName', userName);
    this.apiService.get(this.serviceUrl + '/' + API_URLS.TEAMLEAD.EMPLOYEE_NAME_WITH_ID, params).subscribe(
      (res) => {
        // console.log(res);
        if (res.success) {
          this.options = res.replyMessage;
          this.filteredOptions = of(this.options);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.options) {
      this.options.forEach(option => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }

  storeNameAndID(event: EmployeeNameWithId) {
    this.employeeName = event.name;
    this.employeeID = event.id;
    this.department = event.department;
    this.disableMonthlyReportButton = false;
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  onChange() {
    this.filteredOptions = this.getFilteredOptions(this.input.nativeElement.value);
    // this.input.nativeElement.blur();
  }
}
