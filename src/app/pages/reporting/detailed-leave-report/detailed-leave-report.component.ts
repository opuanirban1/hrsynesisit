import {Component, OnInit} from '@angular/core';
import {HttpParams} from '@angular/common/http';
import * as XLSX from 'xlsx';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {API_URLS} from '../../../constants/api-urls';

interface DetailedLeaveRow {
  employeeId: number;
  employeeName: string;
  designation: string;
  department: string;
  elEntitled: number;
  elAvailed: number;
  elBalance: number;
  clEntitled: number;
  clAvailed: number;
  clBalance: number;
  slEntitled: number;
  slAvailed: number;
  slBalance: number;
}

@Component({
  selector: 'ngx-detailed-leave-report',
  templateUrl: './detailed-leave-report.component.html',
  styleUrls: ['./detailed-leave-report.component.scss'],
})
export class DetailedLeaveReportComponent implements OnInit {
  serviceUrl: string;
  isLoading = false;
  isVisible = false;
  selectedYear: number;
  yearOptions: number[] = [];
  rows: DetailedLeaveRow[] = [];

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    this.selectedYear = currentYear;
    for (let y = currentYear; y >= currentYear - 5; y--) {
      this.yearOptions.push(y);
    }
  }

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

    const params = new HttpParams().set('year', this.selectedYear.toString());
    this.apiService
      .get(this.serviceUrl + API_URLS.LEAVE.DETAILED_LEAVE_REPORT, params)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.rows = ((res.replyMessage || []) as DetailedLeaveRow[])
            .sort((a, b) => a.employeeId - b.employeeId);
          this.isVisible = true;
        },
        error: () => {
          this.isLoading = false;
          this.alertService.showErrorAlert('Error', 'Failed to load detailed leave report');
        },
      });
  }

  reset(): void {
    this.selectedYear = new Date().getFullYear();
    this.isVisible = false;
    this.rows = [];
  }

  exportExcel(): void {
    const headers = [
      ['SL.', 'Emp. ID', 'Name', 'Designation', 'Department',
       'EL Entitled', 'EL Availed', 'EL Balance',
       'CL Entitled', 'CL Availed', 'CL Balance',
       'SL Entitled', 'SL Availed', 'SL Balance'],
    ];
    const data = this.rows.map((r, i) => [
      i + 1, r.employeeId, r.employeeName, r.designation, r.department,
      r.elEntitled ?? 0, r.elAvailed ?? 0, r.elBalance ?? 0,
      r.clEntitled ?? 0, r.clAvailed ?? 0, r.clBalance ?? 0,
      r.slEntitled ?? 0, r.slAvailed ?? 0, r.slBalance ?? 0,
    ]);
    const ws = XLSX.utils.aoa_to_sheet([...headers, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leave Report');
    XLSX.writeFile(wb, `Detailed_Leave_Report_${this.selectedYear}.xlsx`);
  }
}
