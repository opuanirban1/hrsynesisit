import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {PayrollService} from "../../../../services/module-based-services/payroll.service";

@Component({
  selector: 'ngx-update-salary-process',
  templateUrl: './update-salary-process.component.html',
  styleUrls: ['./update-salary-process.component.scss']
})
export class UpdateSalaryProcessComponent implements OnInit {
  salaryProcessForm: FormGroup;
  initalValue: any;
  month = null;
  loanInfo = null;

  constructor(private route: ActivatedRoute,
              private formBuilder: FormBuilder,
              private datePipe: DatePipe,
              private alertService: AlertService,
              private router: Router,
              private service: PayrollService) {

    console.log(this.initalValue);
  }

  ngOnInit(): void {
    this.salaryProcessForm = this.formBuilder.group({
      id: [this.route.snapshot.paramMap.get('id')],
      employeeId: [this.route.snapshot.paramMap.get('employeeId')],
      employeeName: [this.route.snapshot.paramMap.get('employeeName')],
      salaryConfig: [this.route.snapshot.paramMap.get('salaryConfig')],
      tax: [this.route.snapshot.paramMap.get('tax')],
      department: [this.route.snapshot.paramMap.get('department')],
      designation: [this.route.snapshot.paramMap.get('designation')],
      basicSalary: [this.route.snapshot.paramMap.get('basicSalary')],
      grossSalary: [this.route.snapshot.paramMap.get('grossSalary')],
      allowance: [this.route.snapshot.paramMap.get('allowance')],
      payableAmount: [this.route.snapshot.paramMap.get('payableAmount')],
      adjust: [this.route.snapshot.paramMap.get('adjust')],
      advanceSalary: [this.route.snapshot.paramMap.get('advanceSalary')],
      attendanceBonus: [this.route.snapshot.paramMap.get('attendanceBonus')],
      convence: [this.route.snapshot.paramMap.get('convence')],
      houseRent: [this.route.snapshot.paramMap.get('houseRent')],
      penalty: [this.route.snapshot.paramMap.get('penalty')],
      medicalAllowance: [this.route.snapshot.paramMap.get('medicalAllowance')],
      otherAllowance: [this.route.snapshot.paramMap.get('otherAllowance')],
      month: [this.route.snapshot.paramMap.get('month')],
      year: [this.route.snapshot.paramMap.get('year')],
      monthName: [this.route.snapshot.paramMap.get('monthName')],
      loanEndMonth: [null],
      loanStartMonth: [null],
      loanAmount: [0],
      loanInstallments: [0],
    });

    this.initalValue = this.salaryProcessForm.value;
    this.getLoanBySalaryID(this.route.snapshot.paramMap.get('id'));
  }

  onReset() {
    this.ngOnInit();
  }

  getLoanBySalaryID(id: string) {
    this.service.getLoanBySalaryId(Number(id)).subscribe(
      value => {
        console.log('loan ----> ', value);
        if (value.success) {
          this.loanInfo = value.replyMessage;
          this.salaryProcessForm.get('loanAmount').setValue(this.loanInfo.amount);
          this.salaryProcessForm.get('loanStartMonth').setValue(`${new Date(Date.UTC(2022, this.loanInfo.startMonth - 1, 1)).toLocaleString('default', {month: 'long'})}, ${this.loanInfo.startYear}`);
          this.salaryProcessForm.get('loanEndMonth').setValue(`${new Date(Date.UTC(2022, this.loanInfo.endMonth - 1, 1)).toLocaleString('default', {month: 'long'})}, ${this.loanInfo.endYear}`);
          this.salaryProcessForm.get('loanInstallments').setValue(Number(this.loanInfo.amount) / Number(this.loanInfo.noOfInstallments));
        }
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting loan info');
      }
    )
  }

  adjustPayableAmount(value) {
    this.salaryProcessForm.get('payableAmount').setValue(Number(this.initalValue.payableAmount) + Number(value));
  }

  onSubmit() {
    console.log(this.salaryProcessForm.value);
    this.service.updateSalaryRecord(this.salaryProcessForm.value).subscribe(
      value => {
        this.alertService.showSuccessAlertMessage('Updated Successfully');
        this.router.navigate(['/pages/payroll/salary-process']);
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while updating salary record');
      }
    );
  }


}
