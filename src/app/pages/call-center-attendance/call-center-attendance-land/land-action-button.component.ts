import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';

@Component({
  selector: 'ngx-land-action-buttons',
  template: `
    <button nbButton size="tiny" status="info" (click)="onDetailsClick()">Details</button>
  `
})
export class LandActionButtonComponent implements ViewCell {
  @Input() value: any;
  @Input() rowData: any;
  @Output() details = new EventEmitter<any>();

  onDetailsClick(): void {
    this.details.emit(this.rowData);
  }
}


