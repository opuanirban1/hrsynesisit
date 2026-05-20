import {Component, OnInit} from "@angular/core";
import {LocalDataSource} from "ng2-smart-table";
import {ApiUrlService} from "../../../services/shared-services/api-url.service";
import {ApiService} from "../../../services/shared-services/api.service";
import {FormGroup, FormControl} from "@angular/forms";
import {HttpParams} from "@angular/common/http";
import {API_URLS} from "../../../constants/api-urls";
import {FileType} from "../../attendance/attendance.model";
import {AlertService} from "../../../services/shared-services/alert.service";
import {saveAs} from "@progress/kendo-file-saver";
import {EmployeeNameWithId} from "../../../dto/api-response-dto/employee-name-with-id";
import {Observable, of} from "rxjs";
import {map} from "rxjs/operators";

@Component({
  selector: "ngx-leave-balance",
  templateUrl: "./leave-balance.component.html",
  styleUrls: ["./leave-balance.component.scss"],
})
export class LeaveBalanceComponent implements OnInit {
  serviceUrl: string;
  source: LocalDataSource = new LocalDataSource();
  dateForm: FormGroup;

  disableUserName = false;
  disableSearchButton: boolean = true;
  options: EmployeeNameWithId[];
  filteredOptions: Observable<EmployeeNameWithId[]>;

  leaveForm: FormGroup;
  selectedValue: string = "";

  employeeName: string = "";
  employeeID: string = "";
  department: string = "";

  statusPlaceholder = 'Select Status';
  statusOptions = [
    {value: true, label: 'Active'},
    {value: false, label: 'Inactive'}
  ];

  storeNameAndID(event: EmployeeNameWithId) {
    this.employeeName = event.name;
    this.employeeID = event.id;
    this.department = event.department;
    this.disableSearchButton = false;
    //this.applySearchConfig();
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employee_id: {
        title: "Employee ID",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      full_name: {
        title: "Name",
        type: "string",
      },
      casual_leave: {
        title: "Casual Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      sick_leave: {
        title: "Sick Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      earned_leave: {
        title: "Earned Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      maternal_leave: {
        title: "Maternal Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      paternal_leave: {
        title: "Paternal Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      matrimonial_leave: {
        title: "Matrimonial Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      alternative_leave: {
        title: "Alternative Leave",
        type: "number",
        valuePrepareFunction: (value) => value ?? 0,
      },
      // leave_without_pay: {
      //   title: 'Leave Without Pay',
      //   type: 'number',
      // },
    },
    pager: {
      perPage: 10,
    },
  };

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.leaveForm = new FormGroup({
      employeeName: new FormControl(""),
      status: new FormControl(""),
    });
    this.getEmployeeNames();
    this.getLeaveBalances();
  }

  getLeaveBalances() {
    const status = this.leaveForm.get('status')?.value;

    console.log('Selected Status:', status);
    console.log(this.employeeID);

    let params = new HttpParams();

    if (status !== null && status !== undefined) {
      params = params.set('isActive', status.toString());
      if (this.employeeID) {
        params = params.set('employeeId', Number(this.employeeID));
      }
    }

    this.apiService.get(this.serviceUrl + "/leave-balance", params).subscribe(
      (res) => {
        this.source.load(res);
      },
      (error) => {
        console.log(error);
      }
    );
  }


  downloadReport(): void {
    this.downloadLeaveReport(this.employeeID);
  }

  downloadLeaveReport(employeeID: string): void {
    const params = new HttpParams().set('employeeId', employeeID || '0');

    const title = `Date Wise Attendance Report of `;

    this.apiService.get(this.serviceUrl + "/get-leave-balance-report", params)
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
          this.alertService.showSuccessAlertMessage("No Data Found!!!");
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

  isApplyDisabled() {
    if (
      this.selectedValue === null ||
      this.selectedValue === undefined ||
      this.selectedValue.trim() === ""
    ) {
      return true;
    }
    return false;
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

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === "") {
      this.disableSearchButton = true;
    }
    return of(value).pipe(map((filterString) => this.filter(filterString)));
    return null;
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

  onChange() {
    this.filteredOptions = this.getFilteredOptions(
      this.leaveForm.get("employeeName")?.value
    );
  }

  applySearchConfig() {
    if (this.employeeID) {
      this.getLeaveBalanceByEmployeeId(this.employeeID);
    }
  }

  getLeaveBalanceByEmployeeId(employeeID: string): void {
    const params = new HttpParams().set("employeeId", employeeID);

    this.apiService
      .get(this.serviceUrl + "/leave-balance-by-employee-id", params)
      .subscribe(
        (res) => {
          this.source.load(res);
        },
        (error) => {
          console.log(error);
        }
      );
  }

  onResetButtonClick() {
    this.leaveForm.get('employeeName')?.reset();
    this.selectedValue = "";
    this.employeeID = "";
    this.disableSearchButton = true;
    this.leaveForm.get('status')?.reset();
    this.getLeaveBalances();
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }
}
