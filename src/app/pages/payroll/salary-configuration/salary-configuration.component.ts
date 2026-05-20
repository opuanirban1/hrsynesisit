import {Component, OnInit} from '@angular/core';
import {PayrollService} from "../../../services/module-based-services/payroll.service";
import {FormBuilder, FormGroup} from "@angular/forms";
import {AlertService} from "../../../services/shared-services/alert.service";

@Component({
  selector: 'ngx-salary-configuration',
  templateUrl: './salary-configuration.component.html',
  styleUrls: ['./salary-configuration.component.scss']
})
export class SalaryConfigurationComponent implements OnInit {

  sbuList = [];
  salaryConfigForm: FormGroup;
  salaryConfigList = [];
  response = [];
  buttonTitle = 'Add Configuration';
  iconClass = 'plus-outline';
  hideList = false;
  hideConfig = true;


  constructor(private service: PayrollService,
              private formBuilder: FormBuilder,
              private alertService: AlertService) {
  }

  ngOnInit(): void {
    this.getAllSbu();
    this.getCategorizedConfig();
    this.salaryConfigForm = this.formBuilder.group({
      sbu: ['1'],
      config_name: [null],
    });
  }
  
  getCategorizedConfig() {
    this.service.getCategorizedSalaryConfig().subscribe(response => {
      console.log('response: ', response);
      this.response = response.replyMessage;
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting salary configuration list')
    });

  }

  receiveValueFromChild(value: any): void {
    console.log('value: ', value);
    value.forEach(item => {
      const salaryHead = {
        salary_head_id: item.salary_head_id,
        amount: item.amount ? item.amount : null,
        percentage: item.percentage ? item.percentage : null,
      };
      this.salaryConfigList.push(salaryHead);
    });

    console.log('Salary config list: ', this.salaryConfigList);
  }

  getAllSbu() {
    this.service.getAllSbu().subscribe(value => {
      this.sbuList = value.replyMessage;
      console.log(this.sbuList);

    }, err => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting SBU List');
    });
  }

  onSubmit() {

    if (this.salaryConfigForm.value.config_name === null || this.salaryConfigForm.value.config_name === '') {
      this.alertService.showSuccessAlertMessage(' Configuration name not provided');
      return;
    } else if (this.salaryConfigList.length === 0) {
      this.alertService.showSuccessAlertMessage('Configuration list is empty Make sure to save all the configuration');
      return;
    }


    const item = {
      configName: this.salaryConfigForm.value.config_name,
      sbu: this.salaryConfigForm.value.sbu,
      salaryConfigList: this.salaryConfigList,
    };

    console.log('final configuration: ', item);

    this.service.saveSalaryConfig(item).subscribe(value => {
        this.alertService.showSuccessAlertMessage('Saved Successfully');
        this.getCategorizedConfig();
        this.showList();

      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while saving configuration');
      });
  }

  showList() {
    this.hideList = !this.hideList;
    this.hideConfig = !this.hideConfig;

    if (this.hideConfig) {
      this.buttonTitle = 'Add Configuration';
      this.iconClass = 'plus-outline';
    } else {
      this.buttonTitle = 'Configuration List';
      this.iconClass = 'list-outline';
    }

  }
}
