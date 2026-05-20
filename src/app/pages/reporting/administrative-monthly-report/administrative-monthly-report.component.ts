import {Component, ElementRef, OnInit, ViewChild, AfterViewInit} from '@angular/core';
import {Observable, of} from 'rxjs';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {
  CustomRendererComponent
} from '../../attendance/attendance-update-list/components/custom-renderer/custom-renderer.component';
import {LeaveDetailsRendererComponent} from './leave-breakdown/leave-details-renderer.component';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {DatePipe} from '@angular/common';
import Swal from 'sweetalert2';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';
import {map} from 'rxjs/operators';

@Component({
  selector: 'ngx-administrative-monthly-report',
  templateUrl: './administrative-monthly-report.component.html',
  styleUrls: ['./administrative-monthly-report.component.scss']
})
export class AdministrativeMonthlyReportComponent implements OnInit, AfterViewInit {
  @ViewChild('autoInput') input: ElementRef;
  @ViewChild('topScrollbar') topScrollbar: ElementRef;
  @ViewChild('tableContainer') tableContainer: ElementRef;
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
  monthlyAttendanceList = [];
  date: any;
  fromDate: Date = null;
  toDate: Date = null;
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
      officeDay: {
        title: 'Calendar Working Days',
        type: 'number',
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
        type: 'number',
        filter: false,
      },
      deviation: {
        title: 'Deviation',
        type: 'custom',
        filter: false,
        renderComponent: CustomRendererComponent,
      }, homeOffice: {
        title: 'Home Office',
        type: 'number',
        filter: false,
      }, onLeave: {
        title: 'On Leave',
        type: 'custom',
        filter: false,
        renderComponent: LeaveDetailsRendererComponent,
      }, onTimePresent: {
        title: 'On Time',
        type: 'number',
        filter: false,
      }, latePresent: {
        title: 'Late',
        type: 'number',
        filter: false,
      }, earlyLeave: {
        title: 'Early',
        type: 'number',
        filter: false,
      }, lateAndEarly: {
        title: 'Late & Early',
        type: 'number',
        filter: false,
      },
      actualPresentDays: {
        title: 'Actual Working Days',
        type: 'number',
        filter: false,
        valuePrepareFunction: (value, row, cell) => {
          return value != null ? value : 0;
        },
      },
      absent: {
        title: 'Absent',
        type: 'number',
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
    this.getMonthlyAttendanceList();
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
    this.employeeID = '';
    this.employeeName = '';
    this.department = '';
    this.filteredOptions = null;
    this.getEmployeeNames();
    this.getMonthlyAttendanceList();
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
          .set('fromDate', this.datePipe.transform(this.fromDate, 'yyyy-MM-dd'))
          .set('toDate', this.datePipe.transform(this.toDate, 'yyyy-MM-dd'));
        // Only add employeeId if it's provided (not null, not undefined, not empty string)
        if (this.employeeID) {
          params = params.set('employeeId', this.employeeID);
        }
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_DETAILS_REPORT, params).subscribe(
        (res) => {
          Swal.close();
          this.date = res.extraInfo;
          // Add fromDate, toDate, and hasNameFilter to each row for the custom renderer
          // Only show dots when both date range AND employee name are selected
          const hasNameFilter = this.fromDate !== null && this.toDate !== null && this.employeeID !== null && this.employeeID !== '';
          this.monthlyAttendanceList = res.replyMessage.map(item => ({
            ...item,
            fromDate: this.fromDate,
            toDate: this.toDate,
            hasNameFilter: hasNameFilter
          }));
          // const splitted = this.date?.split(' to ');
          // this.fromDate = this.parseDate(splitted[0]);
          // this.toDate = this.parseDate(splitted[1]);
          setTimeout(() => this.updateTopScrollbarContent(), 100);
        }, error => {
          Swal.close();
          this.alertService.showSuccessAlertMessage('Error occurred while getting Monthly Attendance Report');
        });
    } else if (this.userRole === 'EMPLOYEE') {
      let params: HttpParams;
      if (this.fromDate !== null && this.toDate !== null) {
        params = new HttpParams()
          .set('fromDate', this.datePipe.transform(this.fromDate, 'yyyy-MM-dd'))
          .set('toDate', this.datePipe.transform(this.toDate, 'yyyy-MM-dd'));
        // Only add employeeId if it's provided (not null, not undefined, not empty string)
        if (this.employeeID) {
          params = params.set('employeeId', this.employeeID);
        }
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_LIST, params).subscribe(
        (res) => {
          Swal.close();
          this.date = res.extraInfo;
          this.monthlyAttendanceList = res.replyMessage;
          const splitted = this.date?.split(' to ');
          this.fromDate = this.parseDate(splitted[0]);
          this.toDate = this.parseDate(splitted[1]);
          setTimeout(() => this.updateTopScrollbarContent(), 100);
        }, error => {
          Swal.close();
          this.alertService.showSuccessAlertMessage('Error occurred while getting Monthly Attendance Report');
        });
    }
  }


  downloadMonthlyAttendanceReport() {
    const title = `Attendance details report of `;
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      let params: HttpParams;
      if (this.fromDate !== null && this.toDate !== null) {
        params = new HttpParams()
          .set('fromDate', this.datePipe.transform(this.fromDate, 'yyyy-MM-dd'))
          .set('toDate', this.datePipe.transform(this.toDate, 'yyyy-MM-dd'));
        // Only add employeeId if it's provided (not null, not undefined, not empty string)
        if (this.employeeID) {
          params = params.set('employeeId', this.employeeID);
        }
      }
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_EXEL_REPORT, params).subscribe(
        (res) => {
          if (res.success) {
            this.downloadFile(FileType.EXCEL, res.replyMessage, title + res.extraInfo);
          }
        }, (error) => {
          this.alertService.showErrorAlert('Error occurred while downloading monthly report');
        },
      );
    }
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
    this.filteredOptions = this.getFilteredOptions(this.input?.nativeElement?.value);
    // this.input.nativeElement.blur();
  }

  onTopScroll(event: any): void {
    const tableContainer = this.tableContainer?.nativeElement;
    if (tableContainer && tableContainer.scrollLeft !== event.target.scrollLeft) {
      tableContainer.scrollLeft = event.target.scrollLeft;
    }
  }

  onTableScroll(event: any): void {
    const topScrollbar = this.topScrollbar?.nativeElement;
    if (topScrollbar && topScrollbar.scrollLeft !== event.target.scrollLeft) {
      topScrollbar.scrollLeft = event.target.scrollLeft;
    }
  }

  updateTopScrollbarContent(): void {
    const tableContainer = this.tableContainer?.nativeElement;
    const topScrollbar = this.topScrollbar?.nativeElement;
    
    if (!tableContainer || !topScrollbar) {
      return;
    }

    const topScrollbarContent = topScrollbar.querySelector('.top-scrollbar-content');
    const smartTable = tableContainer.querySelector('ng2-smart-table');
    const scrollableElement = smartTable?.querySelector('.ng2-smart-table') || 
                              smartTable?.querySelector('table') ||
                              tableContainer;
    
    if (topScrollbarContent && scrollableElement) {
      const scrollWidth = scrollableElement.scrollWidth || scrollableElement.offsetWidth;
      topScrollbarContent.style.width = `${scrollWidth}px`;
      topScrollbar.style.width = `${tableContainer.clientWidth}px`;
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.updateTopScrollbarContent(), 100);
  }
}
