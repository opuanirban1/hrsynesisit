import {Component, Input, OnInit} from '@angular/core';
import {EmployeeRequestService} from '../../../services/module-based-services/employee-request.service';

@Component({
  selector: 'ngx-employee-status',
  templateUrl: './employee-status.component.html',
  styleUrls: ['./employee-status.component.scss'],
})
export class EmployeeStatusComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: boolean;
  @Input() rowData: any;

  constructor() {

  }

  ngOnInit(): void {
  }
}
