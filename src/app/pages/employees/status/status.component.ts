import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-status',
  templateUrl: './status.component.html',
  styleUrls: ['./status.component.scss']
})
export class StatusComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string;
  @Input() rowData: any;
  employeeId: number;

  constructor() { }

  ngOnInit(): void {
    if (this.value === 'REJECT') {
      this.renderValue = 'Rejected by ' + this.rowData.rejectedBy;
    } else if (this.value === 'APPROVE') {
      this.renderValue = 'Approved';
    } else if (this.value === 'VERIFY') {
      this.renderValue = 'Verified';
    } else {
      this.renderValue = this.value ;
    }
  }

}
