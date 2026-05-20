import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-attendance-status',
  templateUrl: './attendance-status.component.html',
  styleUrls: ['./attendance-status.component.scss'],
})
export class AttendanceStatusComponent implements OnInit {

  statusValue: string;
  className: string;

  @Input()
  rowData: any;

  ngOnInit() {
    if (this.rowData.onLeave) {
      this.statusValue = this.rowData.status;
      this.className = 'on-leave';
    } else {
      this.statusValue = this.setAttendanceStatus(this.rowData?.inTime);
    }

  }

  setAttendanceStatus(time: string) {
    if (!time) {
      this.className = 'absent';
      return 'Absent';
    }
    const timeValues = Array.from(time.split(':'), Number);
    if (timeValues[0] >= 9) {
      if (timeValues[0] === 11) {
        this.className = 'late';
        return 'Late';
      } else if (timeValues[0] < 11) {
        this.className = 'on-time';
        return 'On Time';
      } else if (timeValues[0] > 11) {
        this.className = 'late';
        return 'Late';
      }

    } else {
      this.className = 'on-time';
      return 'On Time';
    }
  }

}
