import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-salary-config-list',
  templateUrl: './salary-config-list.component.html',
  styleUrls: ['./salary-config-list.component.scss']
})
export class SalaryConfigListComponent implements OnInit {
  @Input() configList = [];

  constructor() {
  }

  ngOnInit(): void {
  }

}
