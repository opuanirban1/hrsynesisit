import { Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { formatDate } from "@angular/common";
import { Observable, of } from "rxjs";
import { EmployeeNameWithId } from "../../../dto/api-response-dto/employee-name-with-id";
import { ApiService } from "../../../services/shared-services/api.service";
import { ApiUrlService } from "../../../services/shared-services/api-url.service";
import { API_URLS } from "../../../constants/api-urls";
import { AlertService } from "../../../services/shared-services/alert.service";
import { LocalDataSource } from "ng2-smart-table";
import { LeaveService } from "../../../services/module-based-services/leave.service";
import { CustomDateRenderComponent } from "../custom-date/custom-date-render.component";
import { ButtonViewComponent } from "../leave-application-grid/components/button-view/button-view.component";
import { map } from "rxjs/operators";
import { FileType } from "../../attendance/attendance.model";
import { saveAs } from "@progress/kendo-file-saver";

@Component({
  selector: "ngx-leave-history-employees",
  templateUrl: "./leave-history-employees.component.html",
  styleUrls: ["./leave-history-employees.component.scss"],
})
export class LeaveHistoryEmployeesComponent implements OnInit {
  dateForm: FormGroup;
  leaveForm: FormGroup;
  leaveType: FormGroup;
  statusForm: FormGroup;

  date: any;
  fromDate: any;
  toDate: any;
  currentYearDate = new Date().getFullYear();
  showDnBtn: boolean = false;
  leaveTypesIds: any;

  source: LocalDataSource = new LocalDataSource();

  options: EmployeeNameWithId[];
  filteredOptions: Observable<EmployeeNameWithId[]>;
  disableUserName = false;
  selectedValue: string = "";

  selectedLeaveType: string = "";

  serviceUrl: string;

  data: any[] = [];
  leaveTypes: any[] = [];
  userRole: string = null;
  user: any = null;
  status: boolean;

  employeeID: string;
  employeeName: string;

  minDate: Date = new Date();
  maxDate: Date = new Date(new Date().getFullYear(), 11, 31);

  @ViewChild("autoInput") input: ElementRef;

  leaveStatus = [
    // { label: 'All', value: 0 },
    { label: 'Approved', value: 1 },
    { label: 'Rejected', value: 2 },
    // { label: 'Pending', value: 3 },
  ];

  settings: any = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employeeId: {
        title: "Employee ID",
        type: "number",
      },
      employeeName: {
        title: "Employee Name",
        type: "string",
      },
      applicableFrom: {
        title: "Applicable From",
        type: "string",
      },
      applicableTo: {
        title: "Applicable To",
        type: "string",
      },
      noOfDays: {
        title: "No of Days",
        type: "string",
      },
      leaveTypeId: {
        title: "Leave Type",
        type: "string",
      },
      status: {
        title: "Status",
        type: "string",
      },
      createdAt: {
        title: "Applying Date",
        filter: false,
        type: "custom",
        renderComponent: CustomDateRenderComponent,
      },
      // approval: {
      //   title: "Update",
      //   type: "custom",
      //   filter: false,
      //   renderComponent: ButtonViewComponent,
      // },
    },
    pager: {
      perPage: 10,
    },
  };

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private service: LeaveService,
    private fb: FormBuilder,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.leaveForm = this.fb.group({
      employeeName: [null, Validators.required],
    });

    this.leaveType = this.fb.group({
      leaveType: ["", Validators.required],
    });

    this.dateForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
    });

    this.statusForm = this.fb.group({
      leaveStatus: ["", Validators.required],
    });
  }

  ngOnInit(): void {
    this.getEmployeeNames();
    this.getLeaveTypes();
    this.addDateValidation();
  }

  onResetButtonClick() {
    this.dateForm.reset();
    this.leaveForm.reset();
    this.statusForm.reset();
    this.date = null;
    this.showDnBtn = false;
    this.filteredOptions = null;
    this.selectedValue = "";
    this.employeeID = null;
    this.employeeName = "";
    this.showDnBtn = false;

    this.leaveForm.get("employeeName")?.setValue("");
    this.leaveType.get("leaveType")?.setValue("");
    this.statusForm.get("leaveStatus")?.setValue("");

    this.minDate = new Date();
    this.maxDate = new Date(this.currentYearDate, 11, 31);
    this.getLeaveTypes();
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  selectedLeaveTypeID: number | null = null;

  onLeaveTypeSelectionChange(selectedLeaveType: string): void {
    const selectedLeave = this.leaveTypes.find(
      (leave) => leave.leaveType === selectedLeaveType
    );

    if (selectedLeave) {
      this.selectedLeaveTypeID = selectedLeave.id;
    }
    this.leaveType.get("leaveType")?.setValue(selectedLeaveType);
  }

  selectedLeaveStatus: number | null = null;

  onLeaveStatusSelectionChange(selectedValue: string): void {
    const selectedStatus = this.leaveStatus.find(
      (status) => status?.value?.toString() === selectedValue
    );

    if (selectedStatus) {
      this.selectedLeaveStatus = selectedStatus.value;
    }
    this.statusForm.get("leaveStatus")?.setValue(selectedValue);
  }


  search(): void {
    const { fromDate, toDate } = this.dateForm.value;
    this.showDnBtn = true;
    if (
      (fromDate && toDate) ||
      this.selectedValue ||
      this.selectedLeaveTypeID ||
      this.selectedLeaveStatus
    ) {
      const leaveTypeID = this.selectedLeaveTypeID
        ? this.selectedLeaveTypeID.toString()
        : "";
      const leaveStatusID = this.selectedLeaveStatus
        ? this.selectedLeaveStatus.toString()
        : "";
      const formattedFromDate = formatDate(fromDate, "yyyy-MM-dd", "en");
      const formattedToDate = formatDate(toDate, "yyyy-MM-dd", "en");

      this.getAllApplicationsByDateOrId(
        formattedFromDate,
        formattedToDate,
        this.selectedValue || "0",
        leaveTypeID || "0",
        leaveStatusID || "0"
      );
    } else {
      console.error("Date form or employee ID is not initialized");
    }
  }

  getLeaveTypes() {
    this.service.getLeaveType().subscribe(
      (res) => {
        this.leaveTypes = res;
        this.leaveTypes = res.filter((leaveType: any) => leaveType.id !== 5);

        // Add the new leave type with id: 0
        this.leaveTypes.unshift({
          id: "0",
          leaveType: "All",
        });
        this.getAllApplications();
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(
          "Error occurred while getting leave type"
        );
      }
    );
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
            "Get employee name with ID",
            "Unable to fetch data"
          );
        }
      );
  }

  getAllApplications(event?) {
    this.service.getAllLeaveApplications().subscribe(
      (res) => {
        this.data = res.map((x) => {
          let leaveType = "";
          this.leaveTypes.forEach((value) => {
            if (value.id === x.leaveTypeId) {
              leaveType = value.leaveType;
            }
          });
          return {
            id: x.id,
            employeeId: x.employeeId,
            employeeName: x.employeeName,
            applicableFrom: x.applicableFrom,
            applicableTo: x.applicableTo,
            noOfDays: x.noOfDays === 0 ? 0.5 : x.noOfDays,
            leaveTypeId: leaveType || null,
            status: x.status.charAt(0).toUpperCase() + x.status.slice(1),
            createdAt: x.createdAt,
          };
        });
        this.source.load(this.data);
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(
          "Error occurred while getting leave application"
        );
      }
    );
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : "";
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

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === "") {
    }
    return of(value).pipe(map((filterString) => this.filter(filterString)));
  }

  onChange() {
    this.filteredOptions = this.getFilteredOptions(
      this.input.nativeElement.value
    );
  }

  storeNameAndID(option: any): void {
    if (option) {
      this.selectedValue = option?.id;
      this.leaveForm.get("employeeName")?.setValue(option?.name);
    }
  }

  isApplyDisabled(): boolean {
    const employeeNameValid = this.leaveForm.get("employeeName")?.valid;
    const fromDateValid = this.dateForm.get("fromDate")?.valid;
    const toDateValid = this.dateForm.get("toDate")?.valid;
    const leaveTypeValid = this.leaveType.get("leaveType")?.valid;
    const leaveStatusValid = this.statusForm.get("leaveStatus")?.valid;

    if ((fromDateValid && toDateValid) || employeeNameValid || leaveTypeValid || leaveStatusValid ) {
      return false;
    }
    return true;
  }

  getAllApplicationsByDateOrId(
    fromDate: string,
    toDate: string,
    employeeId: string,
    leaveTypesIds: string,
    leaveStatusId: string
  ): void {
    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().split("T")[0];
    const firstDayOfYear = `${currentYear}-01-01`;

    fromDate =
      fromDate && fromDate !== "1970-01-01" ? fromDate : firstDayOfYear;
    toDate = toDate && toDate !== "1970-01-01" ? toDate : today;
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      employeeId: employeeId,
      leaveType: leaveTypesIds,
      leaveStatusId: leaveStatusId
    };

    this.service.getAllLeaveApplicationsByParam(params).subscribe(
      (res) => {
        this.data = res.map((x) => {
          let leaveType = "";
          this.leaveTypes.forEach((value) => {
            if (value.id === x.leaveTypeId) {
              leaveType = value.leaveType;
            }
          });
          return {
            id: x.id,
            employeeId: x.employeeId,
            employeeName: x.employeeName,
            applicableFrom: x.applicableFrom,
            applicableTo: x.applicableTo,
            noOfDays: x.noOfDays === 0 ? 0.5 : x.noOfDays,
            leaveTypeId: leaveType || null,
            status: x.status.charAt(0).toUpperCase() + x.status.slice(1),
            createdAt: x.createdAt,
          };
        });
        this.source.load(this.data);
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(
          "Error occurred while getting leave application"
        );
      }
    );
  }

  downloadReport(): void {
    const { fromDate, toDate } = this.dateForm.value;
      const leaveTypeID = this.selectedLeaveTypeID
        ? this.selectedLeaveTypeID.toString()
        : "";
      const leaveStatusID = this.selectedLeaveStatus
        ? this.selectedLeaveStatus.toString()
        : "";
      const formattedFromDate = formatDate(fromDate, "yyyy-MM-dd", "en");
      const formattedToDate = formatDate(toDate, "yyyy-MM-dd", "en");

      this.downloadLeaveReport(
        formattedFromDate,
        formattedToDate,
        this.selectedValue || "0",
        leaveTypeID || "0",
        leaveStatusID || "0"
      );
  }

  downloadLeaveReport(
    fromDate: string,
    toDate: string,
    employeeId: string,
    leaveTypesIds: string,
    leaveStatusID: string,
  ): void {
    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().split("T")[0];
    const firstDayOfYear = `${currentYear}-01-01`;

    fromDate =
      fromDate && fromDate !== "1970-01-01" ? fromDate : firstDayOfYear;
    toDate = toDate && toDate !== "1970-01-01" ? toDate : today;
    const params = {
      fromDate: fromDate,
      toDate: toDate,
      employeeId: employeeId,
      leaveType: leaveTypesIds,
      leaveStatusId: leaveStatusID
    };

    const title = `Date Wise Attendance Report of `;

    this.service.getLeaveApplicationsReport(params)
          .subscribe(
            (res) => {
              if (res && res.success) {
                this.downloadFile(
                  FileType.EXCEL,
                  res.replyMessage,
                  title + res.extraInfo
                );
              }
            },
            (error) => {
              if (error.status === 204) {
                this.alertService.showErrorAlert("No data found to download.");
              } else {
                this.alertService.showErrorAlert(
                  "An error occurred while fetching the report. Please check your input and try again."
                );
              }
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
        // fileName = fileName + '.xls';
        fileName = fileName + ".xls";
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = "data:application/excel;base64,";
        // fileName = fileName + '.xls';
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

  private addDateValidations(): void {
    this.dateForm.get('fromDate')?.valueChanges.subscribe((fromDate: Date) => {
      const toDateControl = this.dateForm.get('toDate');
      if (fromDate) {
        const from = new Date(fromDate);
        const to = new Date(toDateControl?.value);

        if (to && from > to) {
          toDateControl?.setValue(null);
        }
      }
    });

    this.dateForm.get('toDate')?.valueChanges.subscribe((toDate: Date) => {
      const fromDateControl = this.dateForm.get('fromDate');
      if (toDate) {
        const from = new Date(fromDateControl?.value);
        const to = new Date(toDate);

        if (from && to < from) {
          fromDateControl?.setValue(null);
        }
      }
    });
  }
  minToDate: Date = new Date();
  maxToDate: Date = new Date();

  private addDateValidation(): void {
    this.dateForm.get('fromDate')?.valueChanges.subscribe((fromDate) => {
      this.validateDateRange();
      if (fromDate) {
        this.minDate = fromDate;
        this.minToDate = new Date(fromDate);
      }
    });

    this.dateForm.get('toDate')?.valueChanges.subscribe((toDate) => {
      this.validateDateRange();
      if (toDate) {
        this.maxDate = toDate;
        this.maxToDate = new Date(toDate);
      }
    });
  }

  validateDateRange(): void {
    const fromDate = this.dateForm.get('fromDate')?.value;
    const toDate = this.dateForm.get('toDate')?.value;

    if (fromDate && toDate && fromDate > toDate) {
      this.dateForm.get('toDate')?.setValue(fromDate);
    }else if (toDate && fromDate && toDate < fromDate) {
      this.dateForm.get('fromDate')?.setValue(toDate);
    }
  }
}
