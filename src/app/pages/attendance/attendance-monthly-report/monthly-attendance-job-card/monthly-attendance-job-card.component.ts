import {ChangeDetectorRef, Component, ElementRef, Input, OnChanges, OnInit, ViewChild} from '@angular/core';

import {HttpParams} from '@angular/common/http';
import {FormBuilder} from '@angular/forms';
import {FileService} from '../../../../services/shared-services/file.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import {API_URLS} from '../../../../constants/api-urls';
import {Router} from '@angular/router';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {HolidayService} from '../../../../services/module-based-services/holiday.service';
import {Observable} from 'rxjs';
import {map} from 'rxjs/operators';
import {EmployeeService} from '../../../../services/module-based-services/employee.service';
import * as moment from 'moment';


pdfMake.vfs = pdfFonts.pdfMake.vfs;


@Component({
  selector: 'ngx-monthly-attendance-job-card',
  templateUrl: './monthly-attendance-job-card.component.html',
  styleUrls: ['./monthly-attendance-job-card.component.scss'],
})
export class MonthlyAttendanceJobCardComponent implements OnInit, OnChanges {

  @Input() formValue: any;
  @Input() name: any;
  @Input() employeeID: any;
  @Input() year: any;
  @Input() month: any;
  @Input() department: any;

  @Input() years: number;
  @Input() months: number;

  private totalHoliday: number = 0;

  @ViewChild('content', {static: false}) content: ElementRef;

  serviceUrl: string;
  reportData: any;
  extraInfo: any = null;
  designation: any;
  isWeekDay: boolean = false;

  hideJobCard: boolean = true;
  showBackgroung: boolean = false;
  userRole: string = null;
  tpt = null;

  firstDayOfMonth: Date;
  lastDayOfMonth: Date;
  daysOfMonth = null;

  attendanceRequest: any;

  constructor(private formBuilder: FormBuilder,
              private fileService: FileService,
              private employeeService: EmployeeService,
              private holidayService: HolidayService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private auth: AuthenticationService,
              private cdr: ChangeDetectorRef,
              private router: Router) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    // console.log(this.employeeID);
    if (this.auth.getRole() === 'EMPLOYEE') {
      this.getEmployee(this.auth.getUser()?.id);
    }
    // this.getHolidays();
    // this.fetchReportData();
  }

  private getEmployee(id: any) {
    this.employeeService.getEmployeeById(id).subscribe(value => {
      // console.log(value);
      this.department = value?.replyMessage?.department?.longName;
    }, error => {
      this.alertService.showErrorAlert('Error occurred while getting employee');
    });
  }

  ngOnChanges(): void {
    // console.log('year: ', this.year);
    // console.log('id: ', this.employeeID);
    this.getHolidays();


  }

  getMonthNumber(monthName: string): number {
    const month = new Date(`${monthName} 1, 2000`).getMonth();
    return month + 1; // add 1 because getMonth() returns a zero-based index
  }

  
  getExpectedTotalHours(): number | null {
    return this.extraInfo?.expectedTotalHours ?? null;
  }

  getStyle(totalduration: string) {
    if (totalduration !== null) {
      const timeArray = totalduration?.split(':');
      const totalTime = this.getExpectedTotalHours();
      if (timeArray !== undefined && totalTime != null && totalTime > +timeArray[0]) {
        return 'text-red';
      } else if (timeArray !== undefined && totalTime != null && totalTime <= +timeArray[0]) {
        return 'text-green';
      }
    }
  }
  fetchReportData() {

    const monthNumber = this.getMonthNumber(this.month);
    if (this.employeeID) {
      const params = new HttpParams()
        .set('employeeID', this.employeeID)
        .set('month', monthNumber)
        .set('year', this.year);

      // console.log(params);
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.JOB_CARD, params).subscribe(
        (res) => {
          if (res.success) {
            // this.fileService.generateAndDownloadExcelFile(res.replyMessage, filename, heading);
            this.reportData = res.replyMessage;
            this.extraInfo = res.extraInfo;
            this.employeeID = this.reportData[0].employeeId;
            this.employeeService.getEmployeeInfoById(this.reportData[0].employeeId).subscribe(value => {
              // console.log(value);
              this.department = value?.replyMessage?.department?.longName;
              this.designation = value?.replyMessage?.designation?.longName;
              this.name = value?.replyMessage?.fullName;
            });
            this.hideJobCard = false;
            this.cdr.detectChanges();
          } else {
            this.alertService.showErrorAlert('No Data found');
            this.reportData = null;
            this.extraInfo = null;
            this.hideJobCard = true;
          }
        },
        error => {
          // this.alertService.showErrorAlert('unable to fetch data');
          // console.log('No data found');
        },
      );
    }

  }


  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options = {weekday: 'long', day: 'numeric', month: 'short'};
    const day = this.getWeekday(dateString);
    const ordinalSuffix = this.getOrdinalSuffix(date.getDate());
    return `${ordinalSuffix}, ${day}`;
  }

  formateTime(dataSting: string): string {
    let time = '';
    if (dataSting) {
      const timeArray = dataSting.split(':');
      time = `${timeArray[0]}:${timeArray[1]}`;
    }
    return time;
  }

  getOrdinalSuffix(day: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const relevantDigits = (day < 30) ? day % 20 : day % 30;
    const suffix = (relevantDigits <= 3) ? suffixes[relevantDigits] : suffixes[0];
    return `${day}${suffix}`;
  }

  getWeekday(dateString: string): string {
    const date = new Date(dateString);
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekdayIndex = date.getDay();
    return weekdays[weekdayIndex];
  }

  updateAttendance(item: any) {
    // console.log(item);
    // const navigationExtras: NavigationExtras = {
    //   queryParams: item,
    // };
    this.attendanceRequest = JSON.stringify(item);
    if (this.auth.getRole() === 'EMPLOYEE') {
      if (item.employeeId === this.auth.getUser().id) {
        sessionStorage.setItem('updateAttendanceResponse', this.attendanceRequest);
        this.router.navigate(['/pages/attendance/update-attendance']);
      }
    } else {
      sessionStorage.setItem('updateAttendanceResponse', this.attendanceRequest);
      this.router.navigate(['/pages/attendance/update-attendance']);
    }
  }

  hasRemarks(item: any) {
    if (item.remarks?.contains('weekend')) {
      return true;
    } else {
      return false;
    }
  }


  // private calculateTotalPresentHour() {
  //   const first = moment(`${this.year}-${this.month}-01`, 'YYYY-MMMM-DD');
  //   this.daysOfMonth = moment(`${this.month} ${this.year}`, 'MMMM YYYY').daysInMonth();
  //   const last = moment(`${this.year}-${this.month}-01`, 'YYYY-MMMM-DD').add(this.daysOfMonth - 1, 'days');
  //
  //   while (first.isBefore(last) || first.isSame(last)) {
  //     if (first.day() === 5 || first.day() === 6) {
  //       this.daysOfMonth--;
  //     }
  //     // Increment the first date to the next day
  //     first.add(1, 'day');
  //   }
  //   this.tpt = this.daysOfMonth * 8;
  // }

  private calculateTotalPresentHour() {
    if (!this.year || !this.month) {
      this.tpt = null;
      this.daysOfMonth = null;
      return;
    }
    const first = moment(`${this.year}-${this.getMonthNumber(this.month)}-01`, 'YYYY-MMMM-DD');
    this.daysOfMonth = moment(`${this.getMonthNumber(this.month)} ${this.year}`, 'MM YYYY').daysInMonth();
    const last = moment(`${this.year}-${this.getMonthNumber(this.month)}-01`, 'YYYY-MMMM-DD').add(this.daysOfMonth - 1, 'days');

    // Subscribe to getHolidays() and handle the result
    // this.getHolidays().subscribe(totalHoliday => {

    // Continue with the rest of the logic
    while (first.isBefore(last) || first.isSame(last)) {
      if (first.day() === 5 || first.day() === 6) {
        this.daysOfMonth--;
      }
      // Increment the first date to the next day
      first.add(1, 'day');
    }

    // this.daysOfMonth -= this.extraInfo?.totalHoliday;
  }

  getHolidays() {
    const startDate = moment(`${this.year}-${this.month}-01`, 'YYYY-MMMM-DD');
    const endDate = moment(startDate).endOf('month');
    this.holidayService.getHolidaysBetween(startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD'))
      .subscribe(data => {
        this.totalHoliday = data;
        this.calculateTotalPresentHour();
        this.fetchReportData();
      });
    this.calculateTotalPresentHour();
    // Return an Observable of the total number of holidays
    // .pipe(
    //   map((holidays: any[]) => holidays.length),
    // );
  }

}
