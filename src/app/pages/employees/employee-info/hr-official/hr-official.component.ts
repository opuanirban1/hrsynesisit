import {Component, Input, OnInit} from '@angular/core';
import {FormControl, FormGroup} from '@angular/forms';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {PayrollService} from "../../../../services/module-based-services/payroll.service";

@Component({
  selector: 'ngx-hr-official',
  templateUrl: './hr-official.component.html',
  styleUrls: ['./hr-official.component.scss']
})
export class HrOfficialComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  isActive: boolean = true;
  @Input('employeeId') employeeId: number;
  sbuList = [];
  configLIst = [];
  timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;


  hrOfficialForm = new FormGroup({
    employeeId: new FormControl(''),
    // salaryUnit: new FormControl(''),
    salaryConfiguration: new FormControl(''),
    basicSalary: new FormControl(),
    grossSalary: new FormControl(),
    sbu: new FormControl(),
    permanentDate: new FormControl(''),
    departureDate: new FormControl({value: '', disabled: true}),
    serviceStatus: new FormControl(''),
    // jobLocation: new FormControl(''),
    inTime: new FormControl(''),
    outTime: new FormControl(''),
  });

  settings = {
    actions: {
      edit: false,
      delete: false,
      add: false
    },
    columns: {
      // salaryUnit: {
      //   title: "Salary Unit",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      // salaryConfiguration: {
      //   title: "Salary Configuration",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      basicSalary: {
        title: "Basic Salary",
        type: "string",
        filter: false,
        sort: false
      },
      grossSalary: {
        title: "Gross Salary",
        type: "string",
        filter: false,
        sort: false
      },
      permanentDate: {
        title: "Permanent Date",
        type: "string",
        filter: false,
        sort: false
      },
      departureDate: {
        title: "Departure Date",
        type: "string",
        filter: false,
        sort: false
      },
      serviceStatus: {
        title: "Service Status",
        type: "string",
        filter: false,
        sort: false
      },
      // jobLocation: {
      //   title: "Job Location",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      // inTime: {
      //   title: "In Time",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      // outTime: {
      //   title: "Out Time",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
    },
    attr: {
      class: 'smart-table'
    }

  };


  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private payrollService: PayrollService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getSbuList();
    this.getSalaryConfigList();
    this.hrOfficialForm.patchValue({
      employeeId: this.employeeId,
    });
    this.getHRInfo(this.employeeId);
  }

  getSbuList() {
    this.payrollService.getAllSbu().subscribe(value => {
      console.log(value);
      this.sbuList = value.replyMessage;

    }, error => {
    });
  }

  getSalaryConfigList() {
    this.payrollService.getSalaryConfig().subscribe(value => {
      console.log(value);
      this.configLIst = value.replyMessage;
    });
  }

  checkTimeValidity(inTime, outTime) {
    if (inTime !== '') {
      if (!this.timeRegex.test(inTime)) {
        this.alertService.showErrorAlert('Invalid in time format');
        // inTimeOk = false;
        return false;
      }
    }
    if (outTime !== '') {
      if (!this.timeRegex.test(outTime)) {
        this.alertService.showErrorAlert('Invalid out time format');
        // outTimeOk = false;
        return false;
      }
    }
    return true;
  }


  onSubmit() {
    console.log(this.hrOfficialForm.value);
    if (this.checkTimeValidity(this.hrOfficialForm.value.inTime, this.hrOfficialForm.value.outTime)) {
      this.apiService.post(this.serviceUrl + "/hr-info", this.hrOfficialForm.value).subscribe(
        (res) => {
          if (res.success) {
            this.alertService.showSuccessAlert("saved", "HR")
            this.ngOnInit();
          } else {
            this.alertService.showSuccessAlert("save", "HR")
          }
        },
        (error) => {
          this.alertService.showGeneralErrorAlert();
        }
      );
    }
  }

  getHRInfo(employeeId: number): void {
    this.apiService.get(this.serviceUrl + "/hr-info/" + employeeId).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        this.alertService.showGeneralErrorAlert()
      }
    );
  }

  onEditConfirm(event): void {
    this.apiService.put(this.serviceUrl + "/hr-info", event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("updated", "HR")
        } else {
          this.alertService.showErrorAlert("update", "HR")
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert()
      }
    );
    event.confirm.resolve();
  }

  onDeleteConfirm(event): void {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + "/hr-info/" + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              event.confirm.resolve();
              this.alertService.showSuccessAlert("deleted", "HR")
            } else {
              this.alertService.showErrorAlert("delete", "HR")
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert()
          }
        );

      }
    })
  }

  onGrossSalaryChange(event) {
    this.hrOfficialForm.controls.basicSalary.patchValue(this.hrOfficialForm.value.grossSalary * 0.6);
  }

  onStatusSelect(event) {
    if (this.hrOfficialForm.value.serviceStatus === 'Inactive') {
      this.hrOfficialForm.controls.departureDate.enable();
    } else {
      this.hrOfficialForm.controls.departureDate.disable();
    }
  }
}
