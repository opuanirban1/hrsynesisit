import {Component, Input, OnInit} from '@angular/core';
import {ViewCell} from 'ng2-smart-table';

@Component({
  selector: 'ngx-custom-renderer',
  templateUrl: './custom-renderer.component.html',
  styleUrls: ['./custom-renderer.component.scss'],
})
export class CustomRendererComponent implements ViewCell, OnInit {

  @Input() value: string | number;  // This holds the cell value
  @Input() rowData: any;  // This holds the entire row object
  startsWithPlus: boolean = false;
  startsWithMinus: boolean = false;

  constructor() {
  }

  ngOnInit() {
  }

  getColor(): string {
    // const num = Number(this.value);
    // Implement your logic here to determine the background color based on the value
    if (typeof this.value !== 'number') {
      this.startsWithPlus = this.value?.startsWith('+');
      this.startsWithMinus = this.value?.startsWith('-');
    }
    if (this.startsWithPlus) {
      return 'green';
    } else if (this.startsWithMinus) {
      return 'red';
    } else {
      return 'green';
    }
  }
}
