import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {PayrollService} from '../../../services/module-based-services/payroll.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {Router} from '@angular/router';
import {DatePipe} from '@angular/common';
import {FileService} from '../../../services/shared-services/file.service';

@Component({
  selector: 'ngx-bonus',
  templateUrl: './bonus.component.html',
  styleUrls: ['./bonus.component.scss']
})
export class BonusComponent implements OnInit {
  bonusList = null;
  bonusForm: FormGroup;

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employeeID: {
        title: 'ID',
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
        title: 'Department',
        valuePrepareFunction: (cell, row) => {
          return row.employee.department.longName;
        }
      },
      permanentDate: {
        title: 'Permanent Date',
        valuePrepareFunction: (cell, row) => {
          return row.permanentDate;
        }
      },
      amount: {
        title: 'Amount',
        valuePrepareFunction: (cell, row) => {
          return row.amount;
        }
      },
      bonusPercentage: {
        title: 'Bonus Percentage',
        valuePrepareFunction: (cell, row) => {
          return row.bonusPercentage;
        }
      },

    },
    pager: {
      perPage: 20,
    },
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
    this.bonusForm = this.formBuilder.group({
      festival: ['Eid-ul-Fitr'],
      cutOffDate: [null],
    });
  }

  processBonus() {
    console.log(this.bonusForm.value);
    if (!this.bonusForm.value.cutOffDate) {
      this.alertService.showSuccessAlertMessage('Please select a date');
      return;
    } else {
      this.service.processBonus(this.bonusForm.value).subscribe(bonus => {
          console.log(bonus);
          this.bonusList = bonus.replyMessage;
        },
        error => {
          this.bonusList = null;
          this.alertService.showSuccessAlertMessage('Error occurred while processing bonus');
        });
    }
  }

  onClickDownload() {

    if (!this.bonusList) {
      this.alertService.showSuccessAlertMessage('No information found');
      return;
    }

    const title = `Bonus sheet of ${this.bonusForm.value.festival}, ${new Date(this.bonusForm.value.cutOffDate).getFullYear()}`;
    const columnsToInclude = [
      {field: 'id', header: 'ID'},
      {field: 'employeeName', header: 'Employee Name'},
      {field: 'designation', header: 'Designation'},
      {field: 'department', header: 'Department'},
      {field: 'permanentDate', header: 'Permanent Date'},
      {field: 'amount', header: 'Amount'},
      {field: 'bonusPercentage', header: 'Bonus Percentage'},
    ];

    // Map the column headers and data for the selected columns
    const columnHeader = columnsToInclude.map((column) => column.header);
    const specificRow = this.bonusList.map((row) =>
      columnsToInclude.map((column) => row[column.field]),
    );

    this.fileService.generateAndDownloadExcelFile(this.bonusList, title, columnHeader, specificRow);
  }
}
