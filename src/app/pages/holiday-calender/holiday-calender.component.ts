import { Component, OnInit } from "@angular/core";
import { LocalDataSource } from "ng2-smart-table";
import { HolidayService } from "../../services/module-based-services/holiday.service";
import { AlertService } from "../../services/shared-services/alert.service";
import { Router } from "@angular/router";
import { AuthenticationService } from "../../authentication/authentication.service";
import { ShowDateComponent } from "./show-date/show-date.component";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { formatDate } from "@angular/common";
import { HttpParams } from "@angular/common/http";
import { ApiService } from "../../services/shared-services/api.service";
import { ApiUrlService } from "../../services/shared-services/api-url.service";
import { API_URLS } from "../../constants/api-urls";
import { FileType } from "../attendance/attendance.model";
import { saveAs } from "@progress/kendo-file-saver";
import { CalendarService } from "../../services/shared-services/calendar.service";

@Component({
  selector: "ngx-holiday-calender",
  templateUrl: "./holiday-calender.component.html",
  styleUrls: ["./holiday-calender.component.scss"],
})
export class HolidayCalenderComponent implements OnInit {
  userRole = null;
  source: any = new LocalDataSource();
  settings = {
    actions: false,
    hideSubHeader: false,
    columns: {
      occasion: {
        title: "Occasion",
        type: "string",
        filter: true,
        sort: false,
      },
      from: {
        title: "From",
        type: "custom",
        filter: false,
        sort: false,
        renderComponent: ShowDateComponent,
      },
      to: {
        title: "To",
        type: "custom",
        filter: false,
        sort: false,
        renderComponent: ShowDateComponent,
      },
      duration: {
        title: "Duration (Days)",
        type: "string",
        filter: false,
        sort: false,
      },
    },
    attr: {
      class: "smart-table",
    },
    noDataMessage: "No data found",
  };

  dateForm: FormGroup;
  minDate: Date | null = null;
  maxDate: Date | null = null;
  date: any;
  showDnBtn: boolean = false;

  serviceUrl: string;

  holidays = [];

  constructor(
    private holidayService: HolidayService,
    private alertService: AlertService,
    private router: Router,
    private authService: AuthenticationService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private fb: FormBuilder,
    private calendarService: CalendarService
  ) {
    this.userRole = authService.getRole();
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.dateForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.setDateRange();
    this.getHolidayList();
    this.dateOnClickChange();
  }

  private setDateRange(): void {
    const today = new Date();
    this.minDate = new Date(today.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    this.maxDate = new Date(today.getFullYear() + 1, 11, 31, 23, 59, 59, 999);
  }

  private getHolidayList() {
    this.holidayService.getAllHolidays().subscribe(
      (values) => {
        this.source = values.replyMessage;

        this.holidays = values.replyMessage.flatMap((holiday: any) => {
          const fromDate = new Date(holiday.from);
          const duration = holiday.duration || 1;
          const toDate = new Date(fromDate);
          toDate.setDate(fromDate.getDate() + duration - 1);

          const allDates = this.getDatesBetween(fromDate, toDate);

          return allDates.map((date) => ({
            date: date.toISOString().split('T')[0],
            description: holiday.occasion.trim()
          }));
        });
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(
          "Error occurred while getting holiday list"
        );
      }
    );
  }

  private getDatesBetween(startDate: Date, endDate: Date): Date[] {
    const dates: Date[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  }


  onCreatePress() {
    this.router.navigate(["pages/holiday-calendar/create"]);
  }

  isSearchDisabled(): boolean {
    const { fromDate, toDate } = this.dateForm.value;
    return !fromDate || !toDate;
  }

  onResetButtonClick() {
    this.dateForm.reset();
    this.getHolidayList();

    this.setDateRange();
    this.date = null;
    this.showDnBtn = false;
  }

  dateOnClickChange() {
    this.dateForm.get("fromDate")?.valueChanges.subscribe((fromDate) => {
      this.validateDateRange();
      if (fromDate && this.dateForm.get("toDate")?.value && fromDate > this.dateForm.get("toDate")?.value) {
        this.dateForm.get("toDate")?.setValue(fromDate);
      }
    });

    this.dateForm.get("toDate")?.valueChanges.subscribe((toDate) => {
      this.validateDateRange();
      if (toDate && this.dateForm.get("fromDate")?.value && toDate < this.dateForm.get("fromDate")?.value) {
        this.dateForm.get("fromDate")?.setValue(toDate);
      }
    });
  }

  validateDateRange(): void {
    const fromDate = this.dateForm.get("fromDate")?.value;
    const toDate = this.dateForm.get("toDate")?.value;

    if (fromDate && toDate && fromDate > toDate) {
      this.dateForm.get("toDate")?.setValue(fromDate);
    }
  }

  search(): void {
    const { fromDate, toDate } = this.dateForm.value;
    if (fromDate && toDate) {
      const formattedFromDate = formatDate(fromDate, "yyyy-MM-dd", "en");
      const formattedToDate = formatDate(toDate, "yyyy-MM-dd", "en");

      this.getDateWiseHolidayList(formattedFromDate, formattedToDate);
      this.calendarService.updateDateRange({ from: formattedFromDate, to: formattedToDate });
    } else {
      console.error("Date form or date values are not initialized");
    }
  }

  private getDateWiseHolidayList(fromDate: string, toDate: string): void {
    let params = new HttpParams()
      .set("fromDate", fromDate)
      .set("toDate", toDate);

    this.holidayService.getHolidayBydatewise(params).subscribe(
      (values: any) => {
        if (values?.replyMessage) {
          this.source = values.replyMessage;
          if (this.source != null) {
            this.showDnBtn = true;
          }else{
            this.showDnBtn = false;
          }

        } else {
          this.alertService.showSuccessAlertMessage("No holiday data found");
          this.showDnBtn = false;
        }
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(
          "Error occurred while getting holiday list"
        );
      }
    );
  }

  downloadReport(): void {
    const { fromDate, toDate } = this.dateForm.value;
    if (fromDate && toDate) {
      const formattedFromDate = formatDate(fromDate, "yyyy-MM-dd", "en");
      const formattedToDate = formatDate(toDate, "yyyy-MM-dd", "en");
      this.downloadHolidaysReport(formattedFromDate, formattedToDate);
    } else {
      console.error("Date form or date values are not initialized");
    }
  }

  downloadHolidaysReport(fromDate: string, toDate: string): void {
    let params = new HttpParams()
      .set("fromDate", fromDate)
      .set("toDate", toDate);
    const title = `Date Wise Attendance Report of `;

    this.apiService
      .get(this.serviceUrl + API_URLS.HOLIDAY.DATE_WISE_HOLIDAYS_REPORT, params)
      .subscribe(
        (res) => {
          if (res.success) {
            this.downloadFile(
              FileType.EXCEL,
              res.replyMessage,
              title + res.extraInfo
            );
          }
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(
            "No Data Found!!!"
          );
        }
      );
  }

  downloadFile(fileType: FileType, file, fileName) {
    if (file !== null) {
      let input: string;
      if (fileType === FileType.CSV) {
        input = "data:application/csv;base64,";
        fileName = fileName + ".csv";
      } else if (fileType === FileType.PDF) {
        input = "data:application/pdf;base64,";
        fileName = fileName + ".pdf";
      } else if (fileType === FileType.EXCEL) {
        input = "data:application/excel;base64,";
        fileName = fileName + ".xls";
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = "data:application/excel;base64,";
        fileName = fileName + ".xlsx";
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
