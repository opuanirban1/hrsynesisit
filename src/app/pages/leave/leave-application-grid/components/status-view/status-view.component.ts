import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-status-view',
  templateUrl: './status-view.component.html',
  styleUrls: ['./status-view.component.scss']
})
export class StatusViewComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;

  constructor() {
  }

  ngOnInit(): void {
    if (this.rowData.isCancelled) {
      this.renderValue = 'Cancelled';
    } else {
      this.renderValue = this.rowData.status;
    }
  }

}
