import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {API_URLS} from '../../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {LocalDataSource} from 'ng2-smart-table';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';

interface EarnedLeaveYearWiseRow {
  employeeId: number;
  employeeName: string;
  department: string;
  designation: string;
  presentDays: number;
  elEarned: number;
  elCarryForward: number;
  totalElAvailable: number;
  elAvailed: number;
  closingElBalance: number;
  encashableAmount: number;
}

interface EarnedLeaveEncashmentRow {
  employeeId: number;
  employeeName: string;
  department: string;
  designation: string;
  joiningDate: string;
  presentDays: number;
  elEarned: number;
  elAvailed: number;
  encashableAmount: number;
}

@Component({
  selector: 'ngx-earned-leave-encashment',
  templateUrl: './earned-leave-encashment.component.html',
  styleUrls: ['./earned-leave-encashment.component.scss'],
})
export class EarnedLeaveEncashmentComponent implements OnInit {
  serviceUrl: string;
  isLoading = false;
  isDownloading = false;
  isCalculating = false;
  isProcessing = false;
  isVisible = false;
  encashmentVisible = false;
  hasReport = false;
  selectedEncashmentRows: EarnedLeaveEncashmentRow[] = [];
  selectedYear: number = 2025;
  yearOptions: number[] = [2025];

  private reportRows: EarnedLeaveYearWiseRow[] = [];

  source: LocalDataSource = new LocalDataSource();
  encashmentSource: LocalDataSource = new LocalDataSource();

  encashmentSettings = {
    actions: {add: false, edit: false, delete: false},
    selectMode: 'multi',
    pager: {display: false},
    attr: {class: 'smart-table text-justify text-center'},
    columns: {
      serial: {title: 'SL.', type: 'number', filter: false, sort: false},
      employeeId: {title: 'Emp. ID', type: 'number', filter: false},
      employeeName: {title: 'Name', type: 'string', filter: true},
      department: {title: 'Department', type: 'string', filter: false},
      designation: {title: 'Designation', type: 'string', filter: false},
      joiningDate: {title: 'Joining Date', type: 'string', filter: false, width: '140px'},
      lengthOfService: {title: 'Length of Service', type: 'string', filter: false},
      presentDays: {title: 'Present Days', type: 'number', filter: false, valuePrepareFunction: (v: number) => v ?? 0},
      elEarned: {title: 'EL Earned', type: 'number', filter: false, valuePrepareFunction: (v: number) => v ?? 0},
      elAvailed: {title: 'EL Availed', type: 'number', filter: false, valuePrepareFunction: (v: number) => v ?? 0},
      finalElAvailable: {title: 'Final EL Available', type: 'number', filter: false, valuePrepareFunction: (v: number) => v ?? 0},
      encashableAmount: {
        title: 'Encashable Leave Balance',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v: number) => v ?? 0,
      },
    },
  };

  settings = {
    actions: {add: false, edit: false, delete: false},
    pager: {perPage: 20},
    attr: {class: 'smart-table text-justify text-center'},
    columns: {
      serial: {
        title: 'SL.',
        type: 'number',
        filter: false,
        sort: false,
      },
      employeeId: {
        title: 'Emp. ID',
        type: 'number',
        filter: false,
      },
      employeeName: {
        title: 'Name',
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
      presentDays: {
        title: 'Present Days',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
      elEarned: {
        title: 'EL Earned',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
      elCarryForward: {
        title: 'EL Carry Forward',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
      totalElAvailable: {
        title: 'Total EL Available',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
      elAvailed: {
        title: 'EL Availed',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
      closingElBalance: {
        title: 'Closing EL Balance',
        type: 'number',
        filter: false,
        valuePrepareFunction: (v) => v ?? 0,
      },
    },
  };

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {}

  generateReport(): void {
    if (!this.selectedYear) {
      this.alertService.showErrorAlert('Error', 'Please select a year');
      return;
    }
    if (!this.serviceUrl) {
      this.alertService.showErrorAlert('Error', 'Service not ready. Please try again.');
      return;
    }
    this.isLoading = true;
    this.isVisible = false;
    this.encashmentVisible = false;

    const params = new HttpParams().set('year', this.selectedYear.toString());
    this.apiService
      .get(this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_YEAR_WISE_REPORT, params)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.reportRows = ((res.replyMessage || []) as EarnedLeaveYearWiseRow[])
            .sort((a: EarnedLeaveYearWiseRow, b: EarnedLeaveYearWiseRow) => a.employeeId - b.employeeId)
            .map((row: EarnedLeaveYearWiseRow, i: number) => ({...row, serial: i + 1}));
          this.source.load(this.reportRows);
          this.isVisible = true;
          this.hasReport = true;
        },
        error: () => {
          this.isLoading = false;
          this.alertService.showErrorAlert('Error', 'Failed to load earned leave report');
        },
      });
  }

  calculateEncashment(): void {
    if (!this.serviceUrl) {
      this.alertService.showErrorAlert('Error', 'Service not ready. Please try again.');
      return;
    }
    this.isVisible = false;
    this.encashmentVisible = false;
    this.isCalculating = true;

    this.encashmentSettings = {
      ...this.encashmentSettings,
      columns: {
        ...this.encashmentSettings.columns,
        encashableAmount: {
          ...this.encashmentSettings.columns.encashableAmount,
          title: 'Encashable Leave Balance',
        },
      },
    };

    const params = new HttpParams().set('year', this.selectedYear.toString());
    this.apiService
      .get(this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_ENCASHMENT_REPORT, params)
      .subscribe({
        next: (res) => {
          this.isCalculating = false;
          const rows = ((res.replyMessage || []) as EarnedLeaveEncashmentRow[])
            .sort((a, b) => a.employeeId - b.employeeId)
            .map((row, i) => ({...row, serial: i + 1, finalElAvailable: (row.elEarned ?? 0) - (row.elAvailed ?? 0)}));
          this.selectedEncashmentRows = [];
          this.encashmentSource.load(rows);
          this.encashmentVisible = true;
        },
        error: () => {
          this.isCalculating = false;
          this.alertService.showErrorAlert('Error', 'Failed to load encashment report');
        },
      });
  }

  reset(): void {
    this.selectedYear = 2025;
    this.isVisible = false;
    this.encashmentVisible = false;
    this.hasReport = false;
    this.reportRows = [];
    this.source.load([]);
    this.encashmentSource.load([]);
    this.selectedEncashmentRows = [];
  }

  onEncashmentRowSelect(event: any): void {
    this.selectedEncashmentRows = event.selected || [];
  }

  processEncashment(): void {
    if (!this.selectedEncashmentRows.length) return;
    if (!this.serviceUrl) {
      this.alertService.showErrorAlert('Error', 'Service not ready. Please try again.');
      return;
    }
    this.isProcessing = true;

    const payload = this.selectedEncashmentRows.map(row => ({
      employeeId: row.employeeId,
      encashBalance: row.encashableAmount,
      amount: row.encashableAmount,
      encashYear: this.selectedYear,
      leaveTypeId: null,
      remarks: null,
    }));

    this.apiService
      .post(this.serviceUrl + API_URLS.LEAVE.PROCESS_LEAVE_ENCASHMENT, payload)
      .subscribe({
        next: () => {
          this.isProcessing = false;
          this.alertService.showSuccessAlertMessage('Encashment processed successfully');
          this.selectedEncashmentRows = [];
          this.calculateEncashment();
        },
        error: (err) => {
          this.isProcessing = false;
          if (err?.status === 200) {
            this.alertService.showSuccessAlertMessage('Encashment processed successfully');
            this.selectedEncashmentRows = [];
            this.calculateEncashment();
          } else {
            this.alertService.showErrorAlert('Failed to process encashment');
          }
        },
      });
  }

  downloadExcel(): void {
    if (!this.selectedYear) {
      this.alertService.showErrorAlert('Error', 'Please select a year');
      return;
    }
    if (!this.serviceUrl) {
      this.alertService.showErrorAlert('Error', 'Service not ready. Please try again.');
      return;
    }
    this.isDownloading = true;
    const params = new HttpParams().set('year', this.selectedYear.toString());
    const url = this.encashmentVisible
      ? this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_ENCASHMENT_EXCEL_REPORT
      : this.serviceUrl + API_URLS.LEAVE.EARNED_LEAVE_YEAR_WISE_EXCEL_REPORT;
    const fileName = this.encashmentVisible
      ? `EL_Encashment_Summary_${this.selectedYear}`
      : `Earned_Leave_Encashment_Report_${this.selectedYear}`;
    this.apiService.get(url, params).subscribe({
      next: (res) => {
        this.isDownloading = false;
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, fileName);
        } else {
          this.alertService.showErrorAlert('Error', res.message || 'Failed to download report');
        }
      },
      error: () => {
        this.isDownloading = false;
        this.alertService.showErrorAlert('Error', 'Failed to download report');
      },
    });
  }

  private downloadFile(fileType: FileType, file: string, fileName: string): void {
    if (!file) return;
    let prefix: string;
    let extension: string;
    if (fileType === FileType.EXCEL) {
      prefix = 'data:application/excel;base64,';
      extension = '.xls';
    } else {
      return;
    }
    fetch(prefix + file)
      .then(resp => resp.blob())
      .then(blob => saveAs(blob, fileName + extension));
  }
}
