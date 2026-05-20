import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {API_URLS} from '../../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {FormControl, FormGroup} from '@angular/forms';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {LocalDataSource} from 'ng2-smart-table';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';

interface EarnedLeaveData {
  employeeId: number;
  employeeName: string;
  year: number;
  fromDate: string;
  toDate: string;
  daysWorked: number;
  eligible: boolean;
  eligibilityMessage: string;
  accumulatedEarnedLeave: number;
  earnedLeaveTaken: number;
  carryForwardFromPreviousYear: number;
  netEarnedLeave: number;
  joiningDate: string;
}


interface EarnedLeaveReport {
  employeeId: number;
  employeeName: string;
  designation: string;
  department: string;
  joiningDate: string;
  eligibleForEarnedLeave: boolean;
  yearWiseDetails: EarnedLeaveData[];
  totalAccumulatedLeave: number;
  totalEarnedLeaveTaken: number;
  totalEarnedLeave: number;
  currentBalance: number;
  calculatedBalance: number;
  totalEligibleEncashableEarnedLeave: number;
}

@Component({
  selector: 'ngx-earned-leave-calculator',
  templateUrl: './earned-leave-calculator.component.html',
  styleUrls: ['./earned-leave-calculator.component.scss'],
})
export class EarnedLeaveCalculatorComponent implements OnInit {
  serviceUrl: string;
  isLoading: boolean = false;
  isVisible: boolean = false;

  leaveForm: FormGroup;
  fromDate: Date;
  toDate: Date = new Date();

  filteredOptions: Observable<EmployeeNameWithId[]>;
  options: EmployeeNameWithId[];
  employeeID: string = '';

  reportData: EarnedLeaveReport;
  yearWiseSource: LocalDataSource = new LocalDataSource();

  // Table settings - cached to prevent infinite change detection
  private _settingsCache: any = null;
  private _lastDateCondition: string = '';

  get settings() {
    // Create a condition string to check if settings need to be recalculated
    const dateCondition = `${this.fromDate ? 'from' : 'no-from'}-${this.toDate ? 'to' : 'no-to'}`;

    // Return cached settings if condition hasn't changed
    if (this._settingsCache && this._lastDateCondition === dateCondition) {
      return this._settingsCache;
    }

    // Update condition and create new settings
    this._lastDateCondition = dateCondition;

    const baseColumns: any = {
      earnedYear: {
        title: 'Year',
        type: 'number',
        filter: false,
        valuePrepareFunction: (value) => value == null || value === 0 ? '-' : value,
      },
      totalDaysWorkedInYear: {
        title: 'Present Days*',
        type: 'html',
        filter: false,
        valuePrepareFunction: (value) => {
          return value === 0 || value == null ? '-' : value;
        },
      },

      // Carry Forward column - only shown when just to date is selected (not a date range)

      netEarnedLeave: {
        title: 'EL Earned',
        type: 'html',
        filter: false,
        valuePrepareFunction: (value, row) => {
          const earnedYear = row.earnedYear ?? row.year ?? '';
          return `<b>${value == null || value === 0 ? '-' : value}</b>`;
        },
      },
      ...(this.toDate && !this.fromDate && {
        carryForwardFromPreviousYear: {
          title: 'EL Carry Forward',
          type: 'number',
          filter: false,
          valuePrepareFunction: (value) => value == null || value === 0 ? '-' : value,
        },
      }),
      earnedLeaveTaken: {
        title: 'EL Availed',
        type: 'number',
        filter: false,
        valuePrepareFunction: (value) => value ?? 0,
      },
      accumulatedEarnedLeave: {
        title: 'Total EL Balance at Year End',
        type: 'number',
        filter: false,
        valuePrepareFunction: (value) => value == null || value === 0 ? '-' : value,
      },
    };

    this._settingsCache = {
      actions: {
        add: false,
        edit: false,
        delete: false,
      },
      columns: baseColumns,
      pager: {
        perPage: 10,
      },
      attr: {
        class: 'smart-table text-justify text-center',
      },
    };

    return this._settingsCache;
  }

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.leaveForm = new FormGroup({
      employeeName: new FormControl(''),
    });
    this.getEmployeeNames();
  }

  onChange() {
    this.filteredOptions = this.getFilteredOptions(
      this.leaveForm.get('employeeName')?.value);
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    return of(value).pipe(map((filterString) => this.filter(filterString)));
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.options) {
      this.options.forEach((option) => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }

  getEmployeeNames() {
    this.apiService
      .get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID)
      .subscribe(
        (res) => {
          if (res.success) {
            this.options = res.replyMessage;
            this.filteredOptions = of(this.options);
          }
        },
        (error) => {
          this.alertService.showErrorAlert(
            'Get employee name with ID',
            'Unable to fetch data');
        });
  }

  storeNameAndID(option: EmployeeNameWithId) {
    this.employeeID = option.id.toString();
  }

  isCalculateDisabled(): boolean {
    return !this.employeeID || this.employeeID.trim() === '' || this.isLoading;
  }

  calculateReport() {
    if (!this.employeeID) {
      this.alertService.showErrorAlert('Error', 'Please select an employee');
      return;
    }

    this.isLoading = true;
    this.isVisible = false;

    const params = new HttpParams().set('employeeId', this.employeeID);
    this.apiService
      .get(this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_CALCULATE_REPORT, params)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.reportData = res.body.replyMessage;
          this.yearWiseSource.load(this.reportData.yearWiseDetails || []);
          this.isVisible = true;

        },
        error: (error) => {
          this.isLoading = false;
          console.error('API Error:', error);
          let errorMessage = 'Failed to calculate report';
          if (error?.error?.message) {
            errorMessage = error.error.message;
          } else if (error?.message) {
            errorMessage = error.message;
          }
          this.alertService.showErrorAlert('Error', errorMessage);
        }});
  }

  formatDateForApi(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    } catch (error) {
      return '-';
    }
  }

  onResetButtonClick() {
    this.leaveForm.get('employeeName').setValue('');
    this.employeeID = '';
    this.fromDate = null;
    this.toDate = new Date();
    this.isVisible = false;
    this.reportData = null;
    this.yearWiseSource.load([]);
    // Clear settings cache to force recalculation
    this._settingsCache = null;
    this._lastDateCondition = '';
  }

  exportToExcel() {
    if (!this.employeeID) {
      this.alertService.showErrorAlert('Error', 'Please select an employee first');
      return;
    }

    this.isLoading = true;
    const params = new HttpParams().set('employeeId', this.employeeID);

    this.apiService
      .get(this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_EXCEL_REPORT, params)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success) {
            const fileName = `Earned_Leave_Report_${this.leaveForm.get('employeeName').value}_${new Date().getTime()}`;
            this.downloadFile(FileType.EXCEL, res.replyMessage, fileName);
          } else {
            this.alertService.showErrorAlert('Error', res.message || 'Failed to download report');
          }
        },
        error: (error) => {
          this.isLoading = false;
          console.error('API Error:', error);
          this.alertService.showErrorAlert('Error', 'Failed to download report');
        },
      });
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

}

