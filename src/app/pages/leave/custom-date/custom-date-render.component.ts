import {Component, Input, OnInit} from '@angular/core';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'ngx-custom-date-render',
  template: `{{ renderValue }}`,
  providers: [DatePipe],
})
export class CustomDateRenderComponent implements OnInit {
  renderValue: string;

  @Input() value: string | Date;

  constructor(private datePipe: DatePipe) { }


  ngOnInit(): void {
    this.renderValue = this.datePipe.transform(this.value, 'dd/MM/yyyy h:mm:ss a');
  }

}
