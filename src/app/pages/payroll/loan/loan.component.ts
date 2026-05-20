import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {AlertService} from '../../../services/shared-services/alert.service';
import {PayrollService} from '../../../services/module-based-services/payroll.service';
import {EmployeeService} from '../../../services/module-based-services/employee.service';

@Component({
  selector: 'ngx-loan',
  templateUrl: './loan.component.html',
  styleUrls: ['./loan.component.scss'],
})
export class LoanComponent implements OnInit {
  loanProcessForm: FormGroup;
  month = null;
  loanList = null;
  showLoanRequestForm = false;

  constructor(private route: ActivatedRoute,
              private formBuilder: FormBuilder,
              private datePipe: DatePipe,
              private alertService: AlertService,
              private router: Router,
              private service: PayrollService,
              private employeeService: EmployeeService) {

  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employeeID: {
        title: 'Employee ID',
        valuePrepareFunction: (cell, row) => {
          return row.employee.id;
        }
      },
      employeeName: {
        title: 'Employee Name',
        valuePrepareFunction: (cell, row) => {
          return row.employee.fullName;
        }
      },
      designation: {
        title: 'Designation',
        valuePrepareFunction: (cell, row) => {
          return row.employee.designation.longName;
        }
      },
      department: {
        title: 'Designation',
        valuePrepareFunction: (cell, row) => {
          return row.employee.department.longName;
        }
      },
      amount: {
        title: 'Amount',
        valuePrepareFunction: (cell, row) => {
          return row.amount;
        }
      },
      startMonth: {
        title: 'Start From',
        valuePrepareFunction: (cell, row) => {
          const month = new Date(Date.UTC(2022, row.startMonth - 1, 1)).toLocaleString('default', {month: 'long'});
          return `${month}, ${row.startYear}`;
        }
      },
      noOfInstallments: {
        title: 'Total Installments',
        valuePrepareFunction: (cell, row) => {
          return row.noOfInstallments;
        },
      },
    },
    pager: {
      perPage: 10,
    },
  };


  ngOnInit(): void {
    this.getAllLoans();
    this.showLoanRequestForm = false;
    this.loanProcessForm = this.formBuilder.group({
      employeeId: [null],
      employeeName: [null],
      department: [null],
      designation: [null],
      amount: [0],
      noOfInstallments: [1],
      adjustMonth: [(new Date().getMonth() + 2).toString()],
      monthlyIns: [0],
      year: [new Date().getFullYear()],
    });
  }

  getAllLoans() {
    this.service.getAllLoanList().subscribe(
      value => {
        this.loanList = value.replyMessage;
        console.log(this.loanList);
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while fetching loan list');
      },
    );
  }

  getEmployeeById(value: any) {
    if (value.length === 5) {
      this.employeeService.getEmployeeById(value).subscribe(value => {
          console.log(value);
          if (value.replyMessage) {
            this.loanProcessForm.get('employeeName').setValue(value.replyMessage.fullName);
            this.loanProcessForm.get('department').setValue(value.replyMessage.department.longName);
            this.loanProcessForm.get('designation').setValue(value.replyMessage.designation.longName);
          }
        },
        error => {
          this.alertService.showSuccessAlertMessage('Error occurred while retrieving employee');
        });
    }
  }

  adjustInstallments() {
    const ins = Number(this.loanProcessForm.value.amount) / Number(this.loanProcessForm.value.noOfInstallments);
    this.loanProcessForm.get('monthlyIns').setValue(ins);
  }

  onPressLoanRequest() {
    this.showLoanRequestForm = !this.showLoanRequestForm;
    if (!this.showLoanRequestForm) {
      this.ngOnInit();
    }
  }

  onSubmit() {
    console.log(this.loanProcessForm.value);
    if (this.loanProcessForm.value.amount === 0) {
      this.alertService.showSuccessAlertMessage('Amount Required');
      return;
    }
    if ((this.loanProcessForm.value.year.toString()).length !== 4) {
      this.alertService.showSuccessAlertMessage('Invalid Year');
      return;
    } else if (!this.loanProcessForm.value.employeeId) {
      this.alertService.showSuccessAlertMessage('Employee Information is required');
      return;

    } else {
      this.service.submitLoanRequest(this.loanProcessForm.value).subscribe(
        value => {
          // this.loanList = value.replyMessage;
          this.ngOnInit();
        },
        error => {
          this.alertService.showSuccessAlertMessage('Error occurred while submitting loan request');
        },
      );
    }
  }


}
