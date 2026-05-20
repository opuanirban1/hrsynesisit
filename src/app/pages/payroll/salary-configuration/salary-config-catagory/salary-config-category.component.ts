import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {PayrollService} from '../../../../services/module-based-services/payroll.service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {AlertService} from '../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-salary-config-category',
  templateUrl: './salary-config-category.component.html',
  styleUrls: ['./salary-config-category.component.scss'],
})
export class SalaryConfigCategoryComponent implements OnInit {
  @Input() dependencyType: number;
  @Output() saveList: EventEmitter<any> = new EventEmitter<any>();
  @Input() sbu: number;

  salaryHeadList = [];
  removedSalaryHead = [];
  salaryConfigForm: FormGroup;

  totalParcentage: number = 0;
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
      percentage: [null],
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
    let percentage = 0;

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
    if (this.salaryConfigForm.value.percentage == null || this.salaryConfigForm.value.percentage === '') {
      this.alertService.showSuccessAlertMessage('Percentage cannot be empty');
      return;
    } else {
      percentage = parseFloat(this.salaryConfigForm.value.percentage);
    }

    // to check whether the percentage is number
    if (isNaN(percentage)) {
      this.alertService.showSuccessAlertMessage('Invalid percentage');
      return;
    } else {
      this.totalParcentage = this.totalParcentage + percentage;
    }

    // to check whether the percentage is within limits
    if (this.totalParcentage > 100) {
      this.totalParcentage = this.totalParcentage - percentage;
      this.alertService.showSuccessAlertMessage('Percentage limit exceeded');
      return;
    }

    this.addValueToArray();
  }

  private addValueToArray() {
    const salary_head_name = this.salaryHeadList[this.salaryConfigForm.value.salary_head].salary_head;
    const percentage = this.salaryConfigForm.value.percentage;


    const item = {
      index: this.salaryConfigForm.value.salary_head,
      salary_head_name: salary_head_name,
      salary_head_id: this.salaryHeadList[this.salaryConfigForm.value.salary_head].id,
      percentage: percentage,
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
    this.totalParcentage = this.totalParcentage - percentage;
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
