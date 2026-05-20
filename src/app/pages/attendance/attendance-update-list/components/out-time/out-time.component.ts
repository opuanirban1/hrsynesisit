import {ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ViewCell} from 'ng2-smart-table';
import {AttendanceService} from '../../../../../services/module-based-services/attendance.service';
import {AlertService} from '../../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-out-time',
  templateUrl: './out-time.component.html',
  styleUrls: ['./out-time.component.scss'],
})
export class OutTimeComponent implements OnInit, ViewCell {

  @Input() value: string | number;
  @Input() rowData: any;
  valueChange: boolean = null;
  previousValue = null;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();

  constructor(private service: AttendanceService, private alert: AlertService, private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.previousValue = this.rowData.outTimeAttendance;
    this.valueChange = this.previousValue !== this.value;
    this.cdRef.detectChanges();


  }

}
