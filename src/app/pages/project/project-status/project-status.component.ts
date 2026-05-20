import {Component,  Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-project-status',
  templateUrl: './project-status.component.html',
  styleUrls: ['./project-status.component.scss'],
})
export class ProjectStatusComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: boolean;
  @Input() rowData: any;


  constructor() {
  }

  ngOnInit(): void {
  }


}
