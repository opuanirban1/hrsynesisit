import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {FormControl, FormGroup} from '@angular/forms';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {ApiService} from '../../services/shared-services/api.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {HttpParams} from '@angular/common/http';
import {LocalDataSource} from 'ng2-smart-table';
import {AttendanceStatusComponent} from './attendance-status/attendance-status.component';
import {ActivatedRoute, Router} from '@angular/router';
import {EmployeeNameWithId} from '../../dto/api-response-dto/employee-name-with-id';
import {NbDateService} from '@nebular/theme';
import {API_URLS} from '../../constants/api-urls';
import {FileService} from '../../services/shared-services/file.service';
import {AuthenticationService} from '../../authentication/authentication.service';
import Swal from 'sweetalert2';
import {FileType} from './attendance.model';
import {saveAs} from '@progress/kendo-file-saver';

@Component({
  selector: 'ngx-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss'],
})
export class AttendanceComponent implements OnInit {

  serviceUrl: string;
  hideUpload: boolean = true;
  hideMonthlyReport: boolean = true;
  disableMonthlyReportButton: boolean = true;
  hideMonthlyAllAttendanceReports: boolean = true;
  source: any = new LocalDataSource();
  file: File;
  headers: any;
  options: EmployeeNameWithId[];
  filteredOptions: Observable<EmployeeNameWithId[]>;

  selectedName: string = '';
  disableUserName = false;
  hideBackup: boolean = true;


  employeeName: string = '';
  employeeID: string = '';
  totalPresent = 0;
  employeeId: string = '';
  userRole: string = '';
  timeNow: any;
  hourNow: any;

  department: string = '';
  previousEmployeeName: string = '';
  previousEmployeeID: string = '';
  @ViewChild('inputFile') inputFile: ElementRef;
  @ViewChild('autoInput') input: ElementRef;

  attendanceForm = new FormGroup({
    dateFrom: new FormControl(''),
    dateTo: new FormControl(''),
    employeeName: new FormControl(''),
  });


  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private router: Router,
    private dateService: NbDateService<Date>,
    private fileService: FileService,
    private route: ActivatedRoute,
    private authService: AuthenticationService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
    if (this.route.snapshot.paramMap.get('id')) {
      this.employeeID = this.route.snapshot.paramMap.get('id');
      this.employeeName = this.route.snapshot.paramMap.get('name');
    }
  }

  ngOnInit(): void {
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Check for query parameters first
    this.route.queryParams.subscribe(params => {
        if (params['id'] && params['name']) {
            this.employeeID = params['id'];
            this.employeeName = params['name'];
            this.department = params['department'] || '';
            
            if (params['showJobCard']) {
                // Wait for next tick to ensure view is ready
                setTimeout(() => {
                    this.disableMonthlyReportButton = false; // Enable the button
                    this.onClickJobCard(); // Show job card
                }, 300); // Increased timeout to ensure data is loaded
            }
        }
    });

    if (this.authService.getRole() === 'EMPLOYEE') {
      this.employeeId = this.authService.userInfo.id;
      this.getEmployeeNamesForTeamLead(this.authService.userInfo.username);
      this.getDailyAttendanceData();
    } else {
      this.getEmployeeNames();
      this.getDailyAttendanceData();
    }
    this.timeNow = new Date();
    this.hourNow = this.timeNow.getHours();
  }

  handleFileInput(files: FileList) {
    this.file = files.item(0);
  }

  settings = {
    actions: false,
    hideSubHeader: false,
    selectedRowIndex: -1,
    search: true,
    add: {
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmSave: true,
    },
    delete: {
      deleteButtonContent: '<i class="nb-trash"></i>',
      confirmDelete: true,
    },
    columns: {
      employeeId: {
        title: 'ID',
        type: 'string',
        sort: false,
      },
      employeeName: {
        title: 'Employee Name',
        type: 'string',
        filter: true,
        sort: false,
      },
      designation: {
        title: 'Designation',
        type: 'string',
        filter: true,
        sort: false,
      },
      attendanceDate: {
        title: 'Date',
        type: 'string',
        filter: true,
        sort: false,
      },
      inTime: {
        title: 'In Time',
        type: 'string',
        filter: true,
        sort: false,
        defaultValue: '-',
      },
      outTime: {
        title: 'Out Time',
        type: 'string',
        filter: true,
        sort: false,
        defaultValue: '-',
      },
      status: {
        title: 'Status',
        type: 'custom',
        sort: false,
        renderComponent: AttendanceStatusComponent,
        filter: false,
      },
    },
    attr: {
      class: 'smart-table',
    },
    noDataMessage: 'No data found',
  };

  onFileSubmit() {
    const formData: FormData = new FormData();

    formData.append('file', this.file);
    this.headers = ({
      headers: this.generateHeaders(),
    });
    this.apiService.post(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_UPLOAD, formData, this.headers).subscribe(
      res => {
        if (res.success) {
          this.inputFile.nativeElement.value = '';
          this.alertService.showSuccessAlert('submitted', 'Attendance');
        } else {
          this.alertService.showErrorAlert('submit', 'Attendance');
        }
      }, error => {
        this.alertService.showGeneralErrorAlert();
      },
    );
  }

  getDailyAttendanceData() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_ATTENDANCE).subscribe(
      (res) => {
        if (res.success) {
          this.totalPresent = res.extraInfo;
          this.source = res.replyMessage;

          Swal.close();
        }
      }, (error) => {

      },
    );
  }

  onDateSelected() {
    if (!this.attendanceForm.value.dateFrom || !this.attendanceForm.value.dateTo) {
      this.alertService.showErrorAlert('Please select a date range');
    } else if (!this.employeeID) {
      this.alertService.showErrorAlert('Please select a name');
    } else if (new Date(this.attendanceForm.value.dateFrom) > new Date(this.attendanceForm.value.dateTo)) {
      this.alertService.showErrorAlert('Invalid date range');
    } else {
      const from = new Date(this.attendanceForm.value.dateFrom);
      const to = new Date(this.attendanceForm.value.dateTo);
      const dateFrom = this.attendanceForm.value.dateFrom ? from.getFullYear() + '-' +
        (from.getMonth() + 1) + '-' + from.getDate() : '';

      const dateTo = this.attendanceForm.value.dateTo ? to.getFullYear() + '-' +
        (to.getMonth() + 1) + '-' + to.getDate() : '';

      const params = new HttpParams()
        .set('from', dateFrom)
        .set('to', dateTo)
        .set('employeeID', this.employeeID);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.COMMON_URL, params).subscribe(
        (res) => {
          if (res.success) {
            this.source = res.replyMessage;
            this.source.load;
          }
          if (!res.success) {
            this.alertService.showErrorAlert('No data found within the selected date range');
          }
        }, (error) => {
          this.alertService.showErrorAlert('Error occurred while fetching employee list');
        },
      );
    }
  }


  generateHeaders(): Headers {
    const headers = new Headers();
    headers.append('Content-Type', 'multipart/form-data');
    return headers;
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

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === '') {
      this.disableMonthlyReportButton = true;
    }
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  onChange() {
    this.filteredOptions = this.getFilteredOptions(this.input.nativeElement.value);
    // this.input.nativeElement.blur();
  }

  onReset() {
    this.attendanceForm.reset();
    this.employeeID = null;
    this.employeeName = '';
    this.department = null;
    this.filteredOptions = null;
    this.hideMonthlyReport = true;
    this.disableMonthlyReportButton = true;
    this.getDailyAttendanceData();
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  onClick() {
    this.hideMonthlyAllAttendanceReports = true;
    this.hideMonthlyReport = true;
    this.hideUpload = !this.hideUpload;
  }

  onClickJobCard() {
    // Only proceed if we have an employee ID
    if (this.employeeID) {
        this.hideUpload = true;
        this.hideMonthlyAllAttendanceReports = true;
        this.hideMonthlyReport = false; // Changed from toggle to explicitly set false
        this.disableMonthlyReportButton = false;
    }
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.options = res.replyMessage;
          
          // Add new logic for single employee
          if (this.options && this.options.length === 1) {
            const singleEmployee = this.options[0];
            this.employeeName = singleEmployee.name;
            this.employeeID = singleEmployee.id;
            this.department = singleEmployee.department;
            this.disableMonthlyReportButton = false;
            this.disableUserName = true;
            // Automatically show monthly job card
            this.onClickJobCard();
          }
          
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
        if (res.success) {
          this.options = res.replyMessage;
          
          // Add new logic for single employee
          if (this.options && this.options.length === 1) {
            const singleEmployee = this.options[0];
            this.employeeName = singleEmployee.name;
            this.employeeID = singleEmployee.id;
            this.department = singleEmployee.department;
            this.disableMonthlyReportButton = false;
            this.disableUserName = true;
            // Automatically show monthly job card
            this.onClickJobCard();
          }
          
          this.filteredOptions = of(this.options);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  storeNameAndID(event: EmployeeNameWithId) {
    this.employeeName = event.name;
    this.employeeID = event.id;
    this.department = event.department;
    this.disableMonthlyReportButton = false;
  }

  onClickMonthlyReport() {
    this.hideUpload = true;
    this.hideMonthlyReport = true;
    this.hideMonthlyAllAttendanceReports = !this.hideMonthlyAllAttendanceReports;
  }

  downloadDailyReport() {

    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + today.getDate()).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;

    const title = `Attendance sheet of ${todayFormatted}`;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_ATTENDANCE_REPORT).subscribe(
      (res) => {
        if (res.success) {
          this.fileService.generateAndDownloadExcelFile(res.replyMessage, title);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading daily report');
      },
    );

  }

  downloadDailyPrevAttendanceReport() {

    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + (today.getDate() - 1)).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;

    const title = `Daily attendance sheet of ${todayFormatted}`;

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
      .set('employeeId', this.employeeId);
    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + (today.getDate() - 1)).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;

    const title = `Daily attendance sheet of ${todayFormatted}`;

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

  downloadPercentageReport() {

    const today = new Date();
    const year = today.getFullYear();
    const month = ('0' + (today.getMonth() + 1)).slice(-2);
    const day = ('0' + (today.getDate() - 1)).slice(-2);
    const todayFormatted = `${year}-${month}-${day}`;

    const title = `Attendance percentage sheet of ${todayFormatted}`;
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.DAILY_PERCENTAGE_REPORT).subscribe(
      (res) => {
        this.downloadFile(FileType.EXCEL, res.replyMessage, title);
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

  downloadWeeklyAttendanceReport() {
    const title = `Weekly attendance sheet of `;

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

  downloadMonthlyAttendanceReport() {
    const title = `Monthly attendance sheet of `;

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.MONTH_WISE_ATTENDANCE_REPORT).subscribe(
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
    const params = new HttpParams()
      .set('employeeId', this.employeeId);
    const title = `Monthly attendance sheet of `;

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

  downloadWeeklyAttendanceReportTeamLead() {
    const params = new HttpParams()
      .set('employeeId', this.employeeId);
    const title = `Weekly attendance sheet of `;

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

  onClickBackup(value: boolean) {
    this.hideBackup = value;
  }
}
