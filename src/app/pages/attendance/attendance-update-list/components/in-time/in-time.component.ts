import {ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {AttendanceService} from '../../../../../services/module-based-services/attendance.service';
import {AlertService} from '../../../../../services/shared-services/alert.service';
import {ViewCell} from 'ng2-smart-table';

@Component({
  selector: 'ngx-in-time',
  templateUrl: './in-time.component.html',
  styleUrls: ['./in-time.component.scss'],
})
export class InTimeComponent implements OnInit, ViewCell {
  @Input() value: string | number;
  @Input() rowData: any;
  valueChange: boolean = null;
  previousValue = null;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();

  constructor(private service: AttendanceService, private alert: AlertService, private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.previousValue = this.rowData.inTimeAttendance;
    this.valueChange = this.previousValue !== this.value;
    this.cdRef.detectChanges();

  }
}
