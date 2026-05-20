import {ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {AttendanceService} from '../../../../../services/module-based-services/attendance.service';
import {AlertService} from '../../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-home-office',
  templateUrl: './home-office.component.html',
  styleUrls: ['./home-office.component.scss'],
})
export class HomeOfficeComponent implements OnInit {

  @Input() value: string | number;
  @Input() rowData: any;
  valueChange: boolean = null;
  previousValue = null;

  @Output() clickOne: EventEmitter<any> = new EventEmitter();
  @Output() clickTwo: EventEmitter<any> = new EventEmitter();

  constructor(private service: AttendanceService, private alert: AlertService, private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.previousValue = this.rowData.homeOfficeAttendance;
    if (this.previousValue != null) {
      this.valueChange = this.previousValue !== this.value;
      this.cdRef.detectChanges();
    }

  }

}
