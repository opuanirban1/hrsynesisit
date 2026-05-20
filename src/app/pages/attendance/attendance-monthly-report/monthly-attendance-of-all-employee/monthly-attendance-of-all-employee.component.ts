import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from "@angular/forms";
import {FileService} from "../../../../services/shared-services/file.service";
import {ApiService} from "../../../../services/shared-services/api.service";
import {ApiUrlService} from "../../../../services/shared-services/api-url.service";
import {AlertService} from "../../../../services/shared-services/alert.service";
import {AttendanceService} from "../../../../services/module-based-services/attendance.service";

@Component({
  selector: 'ngx-monthly-attendance-of-all-employee',
  templateUrl: './monthly-attendance-of-all-employee.component.html',
  styleUrls: ['./monthly-attendance-of-all-employee.component.scss']
})
export class MonthlyAttendanceOfAllEmployeeComponent implements OnInit {
  reportForm: FormGroup;
  reportData: any;
  hideReport: boolean = true;
  reportList: any[] = [];
  daysInMonth: number[];
  monthInNumb: number = 0;

  month: string;
  year: string;
  employeeInformation: any;

  serviceUrl: string;
  loading = false;

  constructor(private formBuilder: FormBuilder,
              private fileService: FileService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private attendanceService: AttendanceService) {
  }

  ngOnInit(): void {
    const date = new Date();
    // date.setMonth(date.getMonth() - 1);

    this.year = date.getFullYear().toString();
    this.month = date.toLocaleString('default', {month: 'long'}).toLowerCase();
    this.daysInMonth = this.getDaysInMonth(this.year, this.getMonthNumber(this.month));

    this.reportForm = this.formBuilder.group({
      name: [''],
      id: [''],
      year: [date.getFullYear()],
      month: [date.toLocaleString('default', {month: 'long'}).toLowerCase()],
    });
    this.monthInNumb = this.getMonthNumber(this.reportForm.value.month);
    // this.getMonthlyReport();

  }

  containsOnlyNumbers(str: string): boolean {
    return /^[0-9]+$/.test(str);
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


  onMonthChange(value: string, monthNum: number) {
    this.month = value;
    this.monthInNumb = monthNum;
    this.daysInMonth = this.getDaysInMonth(this.year, this.monthInNumb);
    // this.getMonthlyReport();
  }

  onYearChange(value: any) {
    if (value.length === 4 && this.containsOnlyNumbers(value))
      this.year = value;
    this.daysInMonth = this.getDaysInMonth(this.year, this.getMonthNumber(this.month));
    this.getMonthlyReport();
  }

  getDaysInMonth(year: string, month: number): number[] {
    const daysInMonth = new Date(Number(year), month, 0).getDate();
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }

  getMonthlyReport() {
    this.loading = true;
    this.attendanceService.getMonthlyReport(this.year, this.monthInNumb).subscribe(
      value => {
        if (!value.success) {
          this.alertService.showErrorAlert('Error occurred while getting the report');
        }
        if (value.replyMessage) {
          this.reportList = value.replyMessage;
          if (this.reportList) {
            const monthName = this.reportForm.get('month').value;
            const month = monthName.charAt(0).toUpperCase() + monthName.slice(1);

            const filename = `Attendance report of ${month}-${this.reportForm.get('year').value}`;
            this.fileService.generateAndDownloadExcelFile(this.reportList, filename);
          }

          if (value.replyMessage.length === 0) {
            this.hideReport = true;
          } else {
            this.hideReport = false;
          }

        } else {
          this.hideReport = true;
        }
        this.loading = false;
      },
      error => {
        this.alertService.showErrorAlert('Error occurred while getting the report');
        this.hideReport = true;
        this.loading = false;
      });
  }


  onDownloadClick(id: string) {
    this.getMonthlyReport();

    // this.fileService.downloadPDF(id, filename);
  }
}
