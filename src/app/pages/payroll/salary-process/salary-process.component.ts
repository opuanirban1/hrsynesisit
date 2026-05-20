import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {PayrollService} from '../../../services/module-based-services/payroll.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {Router} from "@angular/router";
import {DatePipe} from '@angular/common';
import {FileService} from "../../../services/shared-services/file.service";

@Component({
  selector: 'ngx-salary-process',
  templateUrl: './salary-process.component.html',
  styleUrls: ['./salary-process.component.scss']
})
export class SalaryProcessComponent implements OnInit {
  salaryRecordList = null;
  salaryProcessForm: FormGroup;

  settings = {
    actions: false,
    hideSubHeader: false,
    selectedRowIndex: -1,
    search: true,
    columns: {
      employeeId: {
        title: 'ID',
        type: 'string',
        sort: true,
      },
      employeeName: {
        title: 'Employee Name',
        type: 'string',
        filter: true,
        sort: false,
      },
      designation: {
        title: 'Designation',
        type: 'string',
        filter: true,
        sort: false,
      },
      department: {
        title: 'Department',
        type: 'string',
        filter: true,
        sort: false,
      },
      basicSalary: {
        title: 'Basic Salary',
        type: 'string',
        filter: true,
        sort: false,
      },
      grossSalary: {
        title: 'Gross Salary',
        type: 'string',
        filter: true,
        sort: false,
      },
      payableAmount: {
        title: 'Payable Amount',
        type: 'string',
        filter: true,
        sort: false,
      },
    },
    attr: {
      class: 'smart-table',
    },
    noDataMessage: 'No data found',
  };

  constructor(private service: PayrollService,
              private formBuilder: FormBuilder,
              private alertService: AlertService,
              private router: Router,
              private datePipe: DatePipe,
              private fileService: FileService
  ) {
  }

  ngOnInit(): void {
    this.salaryProcessForm = this.formBuilder.group({
      month: [(new Date().getMonth() + 1).toString()],
      year: [new Date().getFullYear()],
      type: ['3'],
    });
    this.processSalary();
  }

  processSalary() {
    this.service.processSalary(this.salaryProcessForm.value.month,
      this.salaryProcessForm.value.year, this.salaryProcessForm.value.type).subscribe(
      value => {
        this.salaryRecordList = value.replyMessage;
        console.log(value);
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while processing salary');
      }
    )
    ;
  }

  onRowSelect(value) {
    console.log(value);
    const monthDate = new Date(2000, value.data.month - 1);
    const item = {
      id: value.data.id,
      employeeId: value.data.employeeId,
      employeeName: value.data.employeeName,
      designation: value.data.designation,
      department: value.data.department,
      grossSalary: value.data.grossSalary,
      basicSalary: value.data.basicSalary,
      tax: value.data.tax,
      allowance: value.data.allowance,
      adjust: value.data.adjust,
      advanceSalary: value.data.advanceSalary,
      attendanceBonus: value.data.attendanceBonus,
      convence: value.data.convence,
      houseRent: value.data.houseRent,
      medicalAllowance: value.data.medicalAllowance,
      otherAllowance: value.data.otherAllowance,
      payableAmount: value.data.payableAmount,
      penalty: value.data.penalty,
      salaryConfig: value.data.salaryConfig.configName,
      month: value.data.month,
      year: value.data.year,
      monthName: this.datePipe.transform(monthDate, 'MMMM'),
    };
    this.router.navigate(['/pages/payroll/salary-process/update-salary-record', item]);
  }

  onClickDownload() {
    console.log(this.salaryRecordList);
    if (!this.salaryRecordList) {
      this.alertService.showSuccessAlertMessage('No information found');
      return;
    }
    const total = {
      totalGrossSalary: 0,
      totalEmployee: 0,
      totalPayable: 0,
    };

    this.salaryRecordList.forEach(data => {
      total.totalEmployee = total.totalEmployee + 1;
      total.totalPayable = total.totalPayable + data.payableAmount;
      total.totalGrossSalary = total.totalGrossSalary + data.grossSalary;
    });

    const monthDate = new Date(2000, this.salaryProcessForm.value.month - 1);
    const title = `Salary Record of ${this.datePipe.transform(monthDate, 'MMMM')}, ${this.salaryProcessForm.value.year}`;
    const columnsToInclude = [
      {field: 'id', header: 'ID'},
      {field: 'employeeName', header: 'Employee Name'},
      {field: 'designation', header: 'Designation'},
      {field: 'department', header: 'Department'},
      {field: 'grossSalary', header: 'Gross Salary'},
      {field: 'basicSalary', header: 'Basic Salary'},
      {field: 'houseRent', header: 'House Rent'},
      {field: 'medicalAllowance', header: 'Medical Allowance'},
      {field: 'convence', header: 'Convince'},
      {field: 'allowance', header: 'Allowance'},
      {field: 'tax', header: 'Tax'},
      {field: 'advanceSalary', header: 'Advance Salary'},
      {field: 'attendanceBonus', header: 'Attendance Bonus'},
      {field: 'loanAmount', header: 'Loan Installment'},
      {field: 'adjust', header: 'Adjust'},
      {field: 'penalty', header: 'Penalty'},
      {field: 'otherAllowance', header: 'Other Allowance'},
      {field: 'payableAmount', header: 'Payable Amount'},
    ];

    const columnHeader = columnsToInclude.map((column) => column.header);

    const specificRow = this.salaryRecordList.map((row) =>
      columnsToInclude.map((column) => row[column.field]),
    );

    const customRow = [['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', `Total: ${total.totalEmployee}`, '', '', `Total: ${total.totalGrossSalary}`, '', '', '', '', '', '', '', '', '', '', '', '', `Total: ${total.totalPayable}`],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', 'Prepared By', '', '', '', 'Checked By', '', '', '', 'Head of Accounts', '', '', '', 'Approved By', '', '', ''],
    ];

    this.fileService.generateAndDownloadExcelFile(this.salaryRecordList, title, columnHeader, specificRow, customRow);
  }
}
