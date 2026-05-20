import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {PayrollService} from '../../../../services/module-based-services/payroll.service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {AlertService} from '../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-salary-config-fixed',
  templateUrl: './salary-config-fixed.component.html',
  styleUrls: ['./salary-config-fixed.component.scss']
})
export class SalaryConfigFixedComponent implements OnInit {
  @Input() dependencyType: number;
  @Output() saveList: EventEmitter<any> = new EventEmitter<any>();
  @Input() sbu: number;


  salaryHeadList = [];
  removedSalaryHead = [];
  salaryConfigForm: FormGroup;

  totalAmount: number = 0;
  configList = [];
  foundItem: any;

  constructor(private service: PayrollService,
              private formBuilder: FormBuilder,
              private alertService: AlertService) {
  }

  ngOnInit(): void {
    this.getSalaryHead();
    this.salaryConfigForm = this.formBuilder.group({
      salary_head: [null],
      amount: [null],
    });
  }

  getSalaryHead() {
    this.service.getSalaryHeadList(0, 0, this.dependencyType).subscribe(
      value => {
        this.salaryHeadList = value.extraInfo;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting salary head');
      });
  }

  onAddClick() {
    const salary_head = this.salaryConfigForm.value.salary_head;
    let amount = 0;

    // to check whether the salary-head is empty
    if (salary_head == null || salary_head === '') {
      this.alertService.showSuccessAlertMessage('Salary head cannot be empty');
      return;
    } else if (this.configList.find(value => value.index === salary_head)) {
      this.alertService.showSuccessAlertMessage('Selected salary head already exists');
      this.salaryConfigForm.reset();
      return;
    }


    // to check whether the percentage is empyt
    if (this.salaryConfigForm.value.amount == null || this.salaryConfigForm.value.amount === '') {
      this.alertService.showSuccessAlertMessage('Amount cannot be empty');
      return;
    } else {
      amount = parseFloat(this.salaryConfigForm.value.amount);
    }

    // to check whether the percentage is number
    if (isNaN(amount)) {
      this.alertService.showSuccessAlertMessage('Invalid amount');
      return;
    } else {
      this.totalAmount = this.totalAmount + amount;
    }

    this.addValueToArray();
  }

  private addValueToArray() {
    const salary_head_name = this.salaryHeadList[this.salaryConfigForm.value.salary_head].salary_head;
    const amount = this.salaryConfigForm.value.amount;


    const item = {
      index: this.salaryConfigForm.value.salary_head,
      salary_head_name: salary_head_name,
      salary_head_id: this.salaryHeadList[this.salaryConfigForm.value.salary_head].id,
      amount: amount,
      dependency_type: this.dependencyType,
      sbu: this.sbu,
      hideRemove: false,
    };

    console.log('item: ', item);
    this.configList.push(item);
    this.salaryConfigForm.reset();

  }


  onRemoveClick(i: number, percentage: any) {
    this.configList = this.configList.filter(item => item.salary_head_id !== i);
    this.totalAmount = this.totalAmount - percentage;
  }

  save() {
    this.saveList.emit(this.configList);
    const newArray = [];
    this.configList.forEach(item => {
      item.hideRemove = true;
      newArray.push(item);
    });
    this.configList = newArray;
  }

}
