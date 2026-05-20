import {Component, OnInit} from '@angular/core';
import {PayrollService} from '../../../services/module-based-services/payroll.service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AttendanceStatusComponent} from '../../attendance/attendance-status/attendance-status.component';

@Component({
  selector: 'ngx-salary-head',
  templateUrl: './salary-head.component.html',
  styleUrls: ['./salary-head.component.scss'],
})
export class SalaryHeadComponent implements OnInit {
  salaryHeadForm: FormGroup;
  allowanceTypeList = [];
  salaryHead = [];
  salaryHeadList = [];
  allowanceDependencyList = [];

  settings = {
    actions: false,
    hideSubHeader: false,
    columns: {
      salary_head: {
        title: 'Salary Head',
        type: 'string',
        filter: false,
      },
      allowance_type: {
        title: 'Allowance Type',
        type: 'string',
        filter: false,
      },
      allowance_dependency: {
        title: 'Allowance Dependency',
        type: 'string',
        filter: false,
      }
    },
    attr: {
      class: 'smart-table',
    },
    noDataMessage: 'No data found',
  };


  constructor(
    private service: PayrollService,
    private formBuilder: FormBuilder,
    private alertService: AlertService,
  ) {
  }

  ngOnInit(): void {
    this.salaryHeadForm = this.formBuilder.group({
      salary_head: [0],
      allowance_type: [0],
      allowance_dependency: [0],
    });
    this.getSalaryListOnInit();
    this.getAllowanceType();
    this.getSalaryHeadList();
    this.getAllowanceDeoendency();
  }


  // only called in init for drop down
  getSalaryListOnInit(): void {
    this.service.getSalaryHeadList(0, 0, 0).subscribe(
      value => {
        console.log(value);
        this.salaryHead = value.extraInfo;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting salary head list');
      });
  }


  private getAllowanceType() {
    this.service.getAllowanceType().subscribe(value => {
        console.log(value);
        this.allowanceTypeList = value.replyMessage;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting allowance type');
      });
  }

  getSalaryHeadList() {
    this.service.getSalaryHeadList(this.salaryHeadForm.value.salary_head, this.salaryHeadForm.value.allowance_type, this.salaryHeadForm.value.allowance_dependency).subscribe(
      value => {
        console.log(value);
        this.salaryHeadList = value.extraInfo;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting salary head list');
      });
  }

  onReset() {
    this.salaryHeadForm.patchValue({
      salary_head: 0,
      allowance_type: 0,
      allowance_dependency: 0
    });
    this.getSalaryHeadList();
  }

  getAllowanceDeoendency() {
    this.service.getAllowanceDependency().subscribe(value => {

        this.allowanceDependencyList = value.replyMessage;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting allowance type');
      });
  }
}
