import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-custom-editor',
  templateUrl: './custom-editor.component.html',
  styleUrls: ['./custom-editor.component.scss'],
})
export class CustomEditorComponent implements OnInit {

  public columnValue: string;
  public id: number;

  constructor() { }

  @Input()
  public value: any;

  @Input()
  rowData: any;

  ngOnInit() {
    this.columnValue = this.value.longName;
    this.id = this.rowData.id;
  }

}
