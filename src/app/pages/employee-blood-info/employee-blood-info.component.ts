import {Component, OnInit} from '@angular/core';
import {LinkComponent} from '../employees/link/link.component';
import {CustomEditorComponent} from '../employees/custom-editor/custom-editor.component';
import {EmployeeStatusComponent} from '../employees/employee-status/employee-status.component';
import {ActionsComponent} from '../employees/actions/actions.component';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiService} from '../../services/shared-services/api.service';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {EmployeeService} from '../../services/module-based-services/employee.service';

@Component({
  selector: 'ngx-employee-blood-info',
  templateUrl: './employee-blood-info.component.html',
  styleUrls: ['./employee-blood-info.component.scss']
})
export class EmployeeBloodInfoComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private employeeService: EmployeeService) {
  }

  ngOnInit(): void {
    this.getAllEmployeeBloodInfo();
  }

  getAllEmployeeBloodInfo() {
    this.employeeService.getAllEmployeeBloodInfo().subscribe(
      (response) => {
        this.source.load(response.replyMessage);
        this.source.setPaging(1, 10, true);
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employeeId: {
        title: 'Emp.ID',
        type: 'string',
        filter: false,
        sort: false,
      },
      employeeName: {
        title: 'Employee Name',
        type: 'string',
        filter: true,
        sort: false,
      },
      department: {
        title: 'Department',
        type: 'string',
        filter: false,
        sort: false,
      },
      bloodGroup: {
        title: 'Type',
        type: 'string',
        filter: true,
        sort: false,
      },
      phoneNumber: {
        title: 'Contact Number',
        type: 'string',
        filter: false,
        sort: false,
      },
    },
    pager: {
      perPage: 10,
    },
  };
}
