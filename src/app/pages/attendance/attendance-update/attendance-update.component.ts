import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup} from '@angular/forms';
import {DatePipe} from '@angular/common';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {API_URLS} from '../../../constants/api-urls';
import {AuthenticationService} from '../../../authentication/authentication.service';


@Component({
  selector: 'ngx-attendance-update',
  templateUrl: './attendance-update.component.html',
  styleUrls: ['./attendance-update.component.scss'],
})
export class AttendanceUpdateComponent implements OnInit {

  attendanceForm: FormGroup;
  inTime = '';
  outTime: string = '';
  onLeave: boolean = false;
  homeOffice: boolean = false;
  remarks = '';
  timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

  backupData = {
    id: '',
    employeeId: '',
    employeeName: '',
    designation: '',
    attendanceDate: '',
    inTime: '',
    outTime: '',
    duration: '',
    status: '',
    remarks: '',
    onLeave: false,
    homeOffice: false,
  };
  time: '13:30:00';
  selectedTime: { hour: 12, minute: 30 };
  employeeId: string = '';
  userRole: string = '';
  updateAttendanceResponse: any;

  constructor(private route: ActivatedRoute,
              private formBuilder: FormBuilder,
              private datePipe: DatePipe,
              private alertService: AlertService,
              private router: Router,
              private attendanceService: AttendanceService,
              private authService: AuthenticationService) {
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
    this.updateAttendanceResponse = JSON.parse(sessionStorage.getItem('updateAttendanceResponse'));
    this.inTime = this.updateAttendanceResponse.inTime !== null ? this.updateAttendanceResponse.inTime : '';
    this.outTime = this.updateAttendanceResponse.outTime !== null ? this.updateAttendanceResponse.outTime : '';
    this.remarks = this.updateAttendanceResponse.remarks !== null ? this.updateAttendanceResponse.remarks : '';
    this.onLeave = this.updateAttendanceResponse.onLeave;
    this.homeOffice = this.updateAttendanceResponse.homeOffice;

    this.attendanceForm = this.formBuilder.group({
      id: [this.updateAttendanceResponse.id],
      employeeId: [this.updateAttendanceResponse.employeeId],
      employeeName: [this.updateAttendanceResponse.employeeName],
      designation: [this.updateAttendanceResponse.designation],
      attendanceDate: [this.updateAttendanceResponse.attendanceDate],
      inTime: [this.inTime.toString()],
      outTime: [this.outTime.toString()],
      duration: [this.updateAttendanceResponse.duration],
      status: [this.updateAttendanceResponse.status],
      remarks: [this.remarks],
      onLeave: [this.onLeave],
      homeOffice: [this.homeOffice],
    });
    this.backupData = this.attendanceForm?.value;
  }

  onHomeOfficeClick(value) {
    console.log('Home office clicked: ', value);
    if (!this.attendanceForm.value.homeOffice) {
      this.attendanceForm.patchValue({
        remarks: 'Home Office',
        inTime: '09:00:00',
        outTime: '18:00:00',
      });
    } else {
      this.attendanceForm.patchValue({
        remarks: this.remarks,
        inTime: this.inTime,
        outTime: this.outTime,
      });
    }
  }


  formatDate(attendanceDate: any) {
    return this.datePipe.transform(attendanceDate, 'd MMMM, y');
  }

  checkTimeValidity(inTime, outTime) {

    console.log('in Time: ' + this.attendanceForm.value.attendanceDate + 'T' + inTime + ' out time: ' + this.attendanceForm.value.attendanceDate + 'T' + outTime);
    if (inTime !== '') {
      if (!this.timeRegex.test(inTime)) {
        this.alertService.showErrorAlert('Invalid in time format');
        // inTimeOk = false;
        return false;
      }
    }

    if (outTime !== '') {
      if (!this.timeRegex.test(outTime)) {
        this.alertService.showErrorAlert('Invalid out time format');
        // outTimeOk = false;
        return false;
      }
    }

    if (inTime !== '' && outTime !== '') {
      if (this.timeRegex.test(inTime) && this.timeRegex.test(outTime)) {
        if (new Date(this.attendanceForm.value.attendanceDate + 'T' + outTime) > new Date(this.attendanceForm.value.attendanceDate + 'T' + inTime)) {
          return true;
        } else {
          this.alertService.showErrorAlert('In time is after out time');
          return false;
        }
      }

    }
    return true;
  }

  onReset() {
    this.attendanceForm.patchValue({
      id: this.backupData.id,
      employeeId: this.backupData.employeeId,
      employeeName: this.backupData.employeeName,
      designation: this.backupData.designation,
      attendanceDate: this.backupData.attendanceDate,
      inTime: this.backupData.inTime,
      outTime: this.backupData.outTime,
      duration: this.backupData.duration,
      status: this.backupData.status,
      remarks: this.backupData.remarks,
      onLeave: this.backupData.onLeave,
      homeOffice: this.homeOffice,

    });
  }

  onSubmit() {
    const item = {
        id: this.attendanceForm.value.employeeId,
        name: this.attendanceForm.value.employeeName,
        department: this.attendanceForm.value.designation
    };
    this.employeeId = this.authService.userInfo.id.toString();
    if (this.checkTimeValidity(this.attendanceForm.value.inTime, this.attendanceForm.value.outTime)) {
        if ((this.authService.getRole() === 'ADMIN' || this.authService.getRole() === 'SUPER_ADMIN')
            && this.employeeId !== this.attendanceForm.value.employeeId.toString()) {
            this.attendanceService.updateAttendance(this.attendanceForm.value).subscribe(value => {
                if (value.success) {
                    this.alertService.showSuccessAlertMessage('Updated Successfully');
                    this.router.navigate(['/pages/attendance-leave/information']);
                } else {
                    this.alertService.showErrorAlert(value.replyMessage || 'Unable to update data');
                }
            }, error => {
                const errorMsg = error?.error?.replyMessage || 'Error occurred while updating data';
                this.alertService.showErrorAlert(errorMsg);
            });
        } else {
            this.attendanceService.updateAttendanceRequest(this.attendanceForm.value).subscribe(value => {
                if (value.success) {
                    this.alertService.showSuccessAlertMessage('Request Submitted Successfully');
                  this.router.navigate(['/pages/attendance-leave/information']);
                } else {
                    this.alertService.showErrorAlert(value.replyMessage || 'Unable to update data');
                }
            }, error => {
                const errorMsg = error?.error?.replyMessage || 'Error occurred while requesting for updates';
                this.alertService.showErrorAlert(errorMsg);
            });
        }
    }
  }


}
