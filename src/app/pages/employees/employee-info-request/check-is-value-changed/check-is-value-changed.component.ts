import {Component, Input, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {ViewCell} from 'ng2-smart-table';

@Component({
  selector: 'ngx-check-is-value-changed',
  templateUrl: './check-is-value-changed.component.html',
  styleUrls: ['./check-is-value-changed.component.scss'],
})
export class CheckIsValueChangedComponent implements OnInit, ViewCell {
  renderValue: string;
  serviceUrl: string;
  @Input() value: any; // The cell value
  @Input() rowData: any; // The entire row
  @Input() column: any; // The column object
  splitArray: string[] = [];
  userRole: string = '';
  cellValue: any;

  constructor(private authService: AuthenticationService) {

  }

  ngOnInit(): void {
    if (this.value?.cellValue === true) {
      this.cellValue = 'Yes';
    } else if (this.value?.cellValue === false) {
      this.cellValue = 'No';
    } else {
      this.cellValue = this.value?.cellValue;
    }

    this.column = this.value?.column;
    this.rowData = this.value?.rowData;

    this.userRole = this.authService.getRole();
    this.splitArray = this.rowData?.changesColumns?.split(',');
  }

  isThisChange(controlName: string): boolean {
    if (this.splitArray?.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

}
