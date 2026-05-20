import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-custom-editor',
  templateUrl: './custom-value.component.html',
  styleUrls: ['./custom-value.component.scss'],
})
export class CustomValueComponent implements OnInit {

  public columnValue: string;
  public id: number;

  constructor() { }

  @Input()
  public value: any;

  @Input()
  rowData: any;

  ngOnInit() {
    this.columnValue = this.value;
    this.id = this.rowData.id;
  }

}
