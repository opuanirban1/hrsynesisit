import {ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ViewCell} from 'ng2-smart-table';
import {AttendanceService} from '../../../../../services/module-based-services/attendance.service';
import {AlertService} from '../../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-remaks',
  templateUrl: './remaks.component.html',
  styleUrls: ['./remaks.component.scss'],
})
export class RemaksComponent implements OnInit, ViewCell {

  @Input() value: string | number;
  @Input() rowData: any;
  valueChange: boolean = null;
  previousValue = null;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();

  constructor(private service: AttendanceService, private alert: AlertService, private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.previousValue = this.rowData.remarksAttendance;
    if (this.previousValue != null) {
      const remarks = (this.previousValue).trim();
      if (this.value !== null) {
        const val = (this.value.toString()).trim();
        this.valueChange = remarks !== val;
      }
      this.cdRef.detectChanges();
    }

  }

}
