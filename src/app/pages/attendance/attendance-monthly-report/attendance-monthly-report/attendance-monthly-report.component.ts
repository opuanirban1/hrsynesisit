import {Component, Input, OnChanges, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import * as XLSX from 'xlsx';
import {FileService} from '../../../../services/shared-services/file.service';
import {HttpParams} from '@angular/common/http';
import {ApiService} from '../../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../../authentication/authentication.service';


@Component({
  selector: 'ngx-attendance-monthly-report',
  templateUrl: './attendance-monthly-report.component.html',
  styleUrls: ['./attendance-monthly-report.component.scss'],
})
export class AttendanceMonthlyReportComponent implements OnInit, OnChanges {
  @Input() employeeID: string;
  @Input() employeeName: string;

  @Input() department: string;

  month: string;
  year: string;
  employeeInformation: any;
  isEmployee = false;

  serviceUrl: string;

  reportForm: FormGroup;

  currentDate = new Date();
  currentYear = this.currentDate.getFullYear();
  currentMonth = this.currentDate.getMonth();

  constructor(private formBuilder: FormBuilder,
              private fileService: FileService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private authService: AuthenticationService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

    if (this.authService.getRole() === 'EMPLOYEE') {
      this.isEmployee = true;
    }
  }

  ngOnInit(): void {
    const date = new Date();
    this.year = date.getFullYear().toString();
    this.month = date.toLocaleString('default', {month: 'long'}).toLowerCase();

    //console.log('Department: ', this.department);


    this.reportForm = this.formBuilder.group({
      name: [''],
      id: [''],
      year: [date.getFullYear()],
      month: [date.toLocaleString('default', {month: 'long'}).toLowerCase()],
    });

  }

  ngOnChanges() {
    if (this.reportForm) {
      this.reportForm.get('name').setValue(this.employeeName);
      this.reportForm.get('id').setValue(this.employeeID);
      this.year = this.reportForm.get('year').value;
      this.month = this.reportForm.get('month').value;
    }

  }

  storeMonth(month: string) {
    if (this.reportForm) {
      this.reportForm.get('month').setValue(month);
    }
  }

  getMonthNumber(monthName: string): number {
    const month = new Date(`${monthName} 1, 2000`).getMonth();
    return month + 1; // add 1 because getMonth() returns a zero-based index
  }

  onDownloadClick(id: any): void {
    const monthName = this.reportForm.get('month').value;
    const month = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    const monthNumber = this.getMonthNumber(month);

    const filename = `${this.employeeName}'s attendance report of ${month}-${this.reportForm.get('year').value}`;

    this.fileService.downloadPDF(id, filename);
  }

  containsOnlyNumbers(str: string): boolean {
    return /^[0-9]+$/.test(str);
  }

  onMonthChange(value: string) {
    this.month = value;
  }

  onYearChange(value: any) {
    if (value.length === 4 && this.containsOnlyNumbers(value))
      this.year = value;
  }

  isMonthDisabled(monthName: string): boolean {
    const selectedYear = parseInt(this.year, 10);
    const monthIndex = new Date(`${monthName} 1, 2000`).getMonth();
    
    if (selectedYear > this.currentYear) {
      return true;
    } else if (selectedYear === this.currentYear) {
      return monthIndex > this.currentMonth;
    }
    return false;
  }
}



