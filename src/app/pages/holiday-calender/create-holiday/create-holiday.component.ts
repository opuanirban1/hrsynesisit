import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Router} from "@angular/router";
import {ApiService} from "../../../services/shared-services/api.service";
import {ApiUrlService} from "../../../services/shared-services/api-url.service";
import {AlertService} from "../../../services/shared-services/alert.service";
import {AuthenticationService} from "../../../authentication/authentication.service";
import {HolidayService} from "../../../services/module-based-services/holiday.service";
import {NbDateService} from "@nebular/theme";

@Component({
  selector: 'ngx-create-holiday',
  templateUrl: './create-holiday.component.html',
  styleUrls: ['./create-holiday.component.scss']
})
export class CreateHolidayComponent implements OnInit {
  @ViewChild('content') contentElement!: ElementRef;

  holidayForm: FormGroup;
  holidayList = [];
  finalList = [];
  previousDay: Date;
  today: Date;
  disableToDate = true;
  policyList = [];

  constructor(private fb: FormBuilder,
              private router: Router,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private holidayService: HolidayService, private dateService: NbDateService<Date>) {
  }

  ngOnInit(): void {
    this.today = this.dateService.today();
    this.previousDay = new Date(this.today);
    this.previousDay.setDate(this.today.getDate() - 1);

    this.holidayForm = this.fb.group({
      occasion: ['', Validators.required],
      from: [null, Validators.required],
      to: [null, Validators.required],
      duration: [0],
    });
  }


  onAdd() {
    const daysBetween = this.getDaysBetweenDates(this.holidayForm.value.from, this.holidayForm.value.to) + 1;
    if (daysBetween > 0) {
      this.holidayForm.get('duration').setValue(daysBetween);
    } else {
      this.alertService.showErrorAlert('Invalid Date Range');
      return;
    }
    if (this.holidayForm.value.occasion === ' ' || this.holidayForm.value.occasion === '') {
      this.alertService.showErrorAlert('Invalid Occasion');
      return;
    }
    if (this.holidayForm.invalid) {
      this.alertService.showSuccessAlertMessage('All fields are required');
      return;
    }

    let dateExists = false;

    this.holidayList.forEach(item => {
      if (
        (item.from.toString() === this.holidayForm.value.from.toString() ||
          item.from.toString() === this.holidayForm.value.to.toString()) ||
        (item.to.toString() === this.holidayForm.value.to.toString() ||
          item.to.toString() === this.holidayForm.value.from.toString())
      ) {
        dateExists = true;
        return;
      }
    });

    if (dateExists) {
      this.alertService.showSuccessAlertMessage('Date already exists');
      return;
    } else {
      this.holidayList.push(this.holidayForm.value);
      this.ngOnInit();
    }
  }


  delete(i: number) {
    this.holidayList.splice(i, 1);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options = {weekday: 'long', day: 'numeric', month: 'short'};
    const day = this.getMonthName(dateString);
    const ordinalSuffix = this.getOrdinalSuffix(date.getDate());
    const year = date.getFullYear();
    return `${ordinalSuffix} ${day}, ${year}`;
  }

  getOrdinalSuffix(day: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const relevantDigits = (day < 30) ? day % 20 : day % 30;
    const suffix = (relevantDigits <= 3) ? suffixes[relevantDigits] : suffixes[0];
    return `${day}`;
  }

  getMonthName(dateString: string): string {
    const date = new Date(dateString);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthIndex = date.getMonth();
    return months[monthIndex];
  }

  getDaysBetweenDates(startDate: Date, endDate: Date): number {
    const timeDifference = endDate?.getTime() - startDate?.getTime();
    const daysDifference = timeDifference / (1000 * 3600 * 24); // Convert milliseconds to days
    // return Math.floor(daysDifference);
    return Math.floor((Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
      - Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())) / (1000 * 60 * 60 * 24));

  }


  onConfirm() {
    this.holidayService.saveHoliday(this.holidayList).subscribe(item => {
      this.alertService.showSuccessAlertMessage('Holidays added successfully');
      this.router.navigate(['pages/holiday-calendar']);
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while saving');
      return;
    });
  }

}
