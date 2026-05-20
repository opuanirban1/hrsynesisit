import {Component, OnInit} from '@angular/core';
import {DatePipe} from '@angular/common';
import {Router} from '@angular/router';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators} from '@angular/forms';
import {ApiService} from '../../../services/shared-services/api.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {HolidayService} from '../../../services/module-based-services/holiday.service';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {HttpClient} from '@angular/common/http';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-dashboard-new',
  templateUrl: './dashboard-new.component.html',
  styleUrls: ['./dashboard-new.component.scss']
})
export class DashboardNewComponent implements OnInit {
  saveLeaveRequestFrom: FormGroup | any;
  attendanceForm: FormGroup | any;
  date: Date = new Date();
  liveDate: string;
  selectedTabIndex: number = 0; // Initialize with the index of the tab to show initially
  userRole: any;
  user: any;
  countAbsent: number;
  absentDate: any[];
  holidayInformation: any[];
  leaveInformation: any;
  personalLeave: number;
  leaveTypes: any[] = [];
  leaveTypesAndBalance: any[] = [];
  serviceUrl: String;
  noOfDay: number = 0;
  selectedLeaveType: string;
  timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
  employeeId: any;
  duration: any = '00:00:00';
  attendanceInfo: any;
  isLate: boolean = false;
  workingTime: any;
  inTime: string = '09:00:9';
  invisibleModalRigthDiv: boolean = false;
  isDropdownOpen = false;
  isModalOpenForLeave = false;
  isModalOpenWorkFromHome = false;
  isModalOpenForAttendanceRequest = false;
  isModalOpenClientMeeting = false;
  isModalOpenForgotPunch = false;
  othetLeveHiddenDiv: boolean = true;
  visible: boolean = false;
  visibleLeveDurationDiv: boolean = false;
  visibleCheck1: boolean = false;
  requestMessegeWorkDiv: boolean = false;
  isSelectAll: boolean = false;
  IsDepartmentHodOrSupervisor: boolean;

  constructor(private apiService: ApiService,
              private leaveService: LeaveService,
              private holidayService: HolidayService,
              private attendanceService: AttendanceService,
              private employeeService: EmployeeService,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private apiUrlService: ApiUrlService,
              private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private authService: AuthenticationService,
              private alertService: AlertService,
              private router: Router) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.user = authService.getUser();
    this.getIsDepartmentHodOrSupervisor();

    if(this.userRole == 'MOBILE_APP') {
      this.router.navigate(['/logout']);
    }
  }

  redirect() {
    this.router.navigate(['/pages/new/personal']);
  }

  tabs = [
    {
      title: 'Personal Dashboard',
      route: '/pages/dashboard/home',
      responsive: true,
    },
  ];

  formatDate(date: Date) {
    return this.datePipe.transform(date, 'MMMM dd,yyyy');
  }

  ngOnInit(): void {
    this.liveDate = this.formatDate(this.date);
    this.getAbsentCount();
    this.getLeaveBalanceByEmployeeId();
    this.getLeaveTypeBalanceByEmployeeId();
    this.prepareForm();
    this.getLeaveType();
    this.prepareAttendanceRequestForm();

    this.gitWorkHourCount();
  }

  isModalOpen = false;
  selectedOption: string = '';

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  onclick() {
    this.othetLeveHiddenDiv = !this.othetLeveHiddenDiv; //not equal to condition
    this.visible = !this.visible;
  }

  getIsDepartmentHodOrSupervisor() {
    this.dashboardNewService.getIsDepartmentHodOrSupervisor(this.user.id).subscribe(values => {
      this.IsDepartmentHodOrSupervisor = values.replyMessage;
      if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN' || this.IsDepartmentHodOrSupervisor) {
        this.tabs = [
          // {
          //   title: 'Personal Dashboard',
          //   route: '/pages/dashboard/personal',
          //   responsive: true,
          // },
          {
            title: 'Personal Dashboard',
            route: '/pages/dashboard/home',
            responsive: false,
          },
          {
            title: ' Managerial Dashboard',
            route: '/pages/dashboard/managerial',
            responsive: false,
          },
        ];
      } else {
        this.tabs = [
          {
            title: 'Personal Dashboard',
            route: '/pages/dashboard/home',
            responsive: false,
          }];
      }
    }, error => {
      this.alertService.showSuccessAlertMessage(error.error.replyMessage);
    });
  }

  openModal(option: string) {
    this.isModalOpen = true;
    this.selectedOption = option; // Set the selected option
    this.isDropdownOpen = false; // Close the dropdown after selection
  }

  selectedDates: any[] = []; // To keep track of selected dates

  // selectAll() {
  //   this.isSelectAll = !this.isSelectAll;
  // }
  selectAll() {
    this.isSelectAll = !this.isSelectAll;

    if (this.isSelectAll) {
      // Select all dates
      this.selectedDates = [...this.absentDate];
      this.saveLeaveRequestFrom.patchValue({
        applicableDates: this.selectedDates,
        noOfDays: this.selectedDates.length,
      });
    } else {
      // Clear selection
      this.selectedDates = [null];
    }
  }

  toggleDateSelection(option: any) {
    if (this.selectedDates.includes(option)) {
      // Deselect the currently selected checkbox
      this.selectedDates = [];
    } else {
      // Clear any previous selection and select the new one
      this.selectedDates = [option];
    }

    // Update the "Select All" state
    this.isSelectAll = this.selectedDates.length === this.absentDate.length;
  }

  openModalLeave(option: string, attendanceDate: any) {
    this.isModalOpen = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForLeave = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForAttendanceRequest = false;
    this.saveLeaveRequestFrom.patchValue({
      applicableFrom: attendanceDate,
      applicableTo: attendanceDate,
    });
    this.updateDays();
  }

  openModalLeaveAll(option: string, attendanceDateFrom: any[]) {
    this.isModalOpen = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForLeave = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForAttendanceRequest = false;
    this.saveLeaveRequestFrom.patchValue({
      applicableDates: attendanceDateFrom,
      noOfDays: attendanceDateFrom.length,
    });
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedLeaveType = null;
    this.visibleLeveDurationDiv = false;
    this.othetLeveHiddenDiv = false;
    this.visible = false;
    this.noOfDay = 0;
    this.isModalOpenForLeave = false;
    this.isModalOpenForAttendanceRequest = false;
    this.saveLeaveRequestFrom.reset();// Close the modal
  }

  showMore() {
    this.router.navigate(['/pages/attendance']);
  }

  openModalWorkFromHome(option: string, attendanceDate: any) {
    this.onHomeOfficeClick();
    this.requestMessegeWorkDiv = true;
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenWorkFromHome = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForLeave = false;
    this.isModalOpenClientMeeting = false;
    this.isModalOpenForgotPunch = false;
    this.attendanceForm.patchValue({
      attendanceDateFrom: attendanceDate,
      attendanceDateTo: attendanceDate,
    });
  }

  openModalWorkFromHomeAll(option: string, attendanceDates: any[]) {
    this.onHomeOfficeClick();
    this.requestMessegeWorkDiv = true;
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenWorkFromHome = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForLeave = false;
    this.isModalOpenClientMeeting = false;
    this.isModalOpenForgotPunch = false;
    this.attendanceForm.patchValue({
      attendanceDates: attendanceDates,
    });
  }

  closeModalAttendanceRequest() {
    this.isModalOpenForAttendanceRequest = false; // Close the modal
    this.isModalOpenClientMeeting = false;
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenForgotPunch = false;
    this.getAttendanceByEmployeeId();
    this.closeModal();
    this.attendanceForm.reset();
  }


  openModalClientMeeting(option: string, attendanceDate: any) {
    this.onClientMeetingClick();
    this.selectedOption = option; // Set the selected option
    this.isModalOpenClientMeeting = true; // Show the modal
    this.isModalOpenForAttendanceRequest = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForLeave = false;
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenForgotPunch = false;
    this.attendanceForm.patchValue({
      attendanceDateFrom: attendanceDate,
      attendanceDateTo: attendanceDate,
    });
  }


  openModalClientMeetingAll(option: string, attendanceDates: any[]) {
    this.onClientMeetingClick();
    this.selectedOption = option; // Set the selected option
    this.isModalOpenClientMeeting = true; // Show the modal
    this.isModalOpenForAttendanceRequest = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenForLeave = false;
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenForgotPunch = false;
    this.attendanceForm.patchValue({
      attendanceDates: attendanceDates,
    });
  }


  openModalForgotPunch(option: string, attendanceDate: any) {
    this.onForgotPunchClick();
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForgotPunch = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenClientMeeting = false;
    this.attendanceForm.patchValue({
      attendanceDateFrom: attendanceDate,
      attendanceDateTo: attendanceDate,
    });
  }


  openModalForgotPunchAll(option: string, attendanceDates: any[]) {
    this.onForgotPunchClick();
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForgotPunch = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenClientMeeting = false;
    this.attendanceForm.patchValue({
      attendanceDates: attendanceDates,
    });
  }


  getAbsentCount() {
    this.dashboardNewService.getAbsentCount(this.user.id).subscribe(data => {
      this.countAbsent = data.replyMessage;
      this.absentDate = data.extraInfo;
    });
  }

  getLeaveBalanceByEmployeeId() {
    this.leaveService.getLeaveBalanceByEmployeeId(this.user.id).subscribe(values => {
      this.leaveInformation = values;
      this.personalLeave = this.leaveInformation?.casualLeave + this.leaveInformation?.sickLeave;
    }, error => {
      this.alertService.showSuccessAlertMessage(error.error.replyMessage);
    });
  }

  getLeaveTypeBalanceByEmployeeId() {
    this.leaveService.getLeaveTypeBalanceByEmployeeId(this.user.id).subscribe(values => {
      this.leaveTypesAndBalance = values;
    }, error => {
      this.alertService.showSuccessAlertMessage(error.error.replyMessage);
    });
  }

  prepareForm() {
    this.saveLeaveRequestFrom = this.formBuilder.group({
      employeeId: [''],
      employeeName: [''],
      leaveType: ['', Validators.required],
      applicableFrom: [''],
      noOfDays: [0],
      applicableTo: [''],
      casualLeaveType: ['full'],
      casualLeaveHalfTime: [''],
      casualLeaveDate: [''],
      applicableDates: [''],
      remarks: ['', Validators.required],
      file: ['', this.conditionalFileValidator()],
      fileType: [''],
      folderName: [''],
    });
    this.saveLeaveRequestFrom.get('leaveType').valueChanges.subscribe(value => {
      this.saveLeaveRequestFrom.get('file').updateValueAndValidity();
    });
  }
  conditionalFileValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (this.saveLeaveRequestFrom && this.saveLeaveRequestFrom.get('leaveType')?.value === 2
        && this.saveLeaveRequestFrom.get('noOfDays')?.value >= 4 && !control.value) {
        return {required: true};
      }
      return null;
    };
  }
  showAttachment(): boolean {
    const leaveType = this.saveLeaveRequestFrom.get('leaveType').value;
    const noOfDay = this.noOfDay;
    return (leaveType === 2 && noOfDay > 0) || leaveType === 3 || leaveType === 4;
  }
  prepareAttendanceRequestForm() {
    this.attendanceForm = this.formBuilder.group({
      id: [''],
      employeeId: ['', Validators.required],
      attendanceDateFrom: [''],
      attendanceDateTo: [''],
      inTime: ['', Validators.required],
      outTime: ['', Validators.required],
      duration: [''],
      status: [''],
      remarks: ['', Validators.required],
      onLeave: [''],
      homeOffice: [''],
      isClientMeeting: [''],
      clientName: [''],
      taskList: [''],
      attendanceDates: [null],
    });
  }

  checkInvalidType(leaveType: number, days: number) {
    // (this.leaveApplicationForm.value.casualLeaveType && this.leaveApplicationForm.value.casualLeave === 0)
    // &&
    switch (leaveType) {
      case 1:
        if (days > this.leaveInformation.casualLeave) {
          return false;
        }
        break;

      case 2:
        if (days > this.leaveInformation.sickLeave) {
          return false;
        }
        break;

      case 3:
        if (days > this.leaveInformation.maternalLeave) {
          return false;
        }
        break;

      case 4:
        if (days > this.leaveInformation.paternalLeave) {
          return false;
        }
        break;

      case 6:
        if (days > this.leaveInformation.earnedLeave) {
          return false;
        }
        break;

      case 7:
        if (days > this.leaveInformation.alternativeLeave) {
          return false;
        }
        break;
    }

    return true;
  }

  onSubmit() {
    Swal.showLoading();
    const form: FormGroup = this.saveLeaveRequestFrom;

    if (!form.value.leaveType || form.value.leaveType === '') {
      Swal.close();
      this.alertService.showErrorAlert('Please select leave type');
      return;
    }

    if (!this.checkInvalidType(form.value.leaveType, form.value.noOfDays)) {
      Swal.close();
      this.alertService.showErrorAlert('Doesn\'t have enough leave balance');
      return;
    }

    if (form.value.noOfDays < 0) {
      Swal.close();
      this.alertService.showErrorAlert('End date is before start date');
      return;
    }

    if (this.isSelectAll) {
      this.leaveService.submitAllLeaveApplication(form.value).subscribe(value => {
        Swal.close();
        this.alertService.showSuccessAlertMessage(value.replyMessage);
        this.closeModal();
        // if (this.authService.getRole() === 'EMPLOYEE') {
        //   this.router.navigate(['/pages/leave/application-history']);
        // } else {
        //   this.router.navigate(['/pages/leave/application-grid']);
        // }
      }, error => {
        Swal.close();
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    } else {
      this.leaveService.submitLeaveApplication(form.value).subscribe(value => {
        Swal.close();
        this.alertService.showSuccessAlertMessage(value.replyMessage);
        this.closeModal();
        // if (this.authService.getRole() === 'EMPLOYEE') {
        //   this.router.navigate(['/pages/leave/application-history']);
        // } else {
        //   this.router.navigate(['/pages/leave/application-grid']);
        // }
      }, error => {
        Swal.close();
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    }
  }

  updateDays() {
    const date1 = this.saveLeaveRequestFrom.get('applicableFrom').value;
    const date2 = this.saveLeaveRequestFrom.get('applicableTo').value;
    const start = new Date(date1);
    const end = new Date(date2);
    if (date1 !== null && date1 !== '' && date2 !== null && date2 !== '') {
      const diffTime = Math.abs(end.getTime() - start.getTime());
      // const differenceInMilliseconds = date2.getTime() - date1.getTime();
      const daysBetween = Math.ceil((diffTime / (1000 * 60 * 60 * 24)) + 1);
      this.noOfDay = daysBetween;
      this.saveLeaveRequestFrom.patchValue({
        noOfDays: daysBetween,
      });
    } else {
      this.noOfDay = 0;
      this.saveLeaveRequestFrom.patchValue({
        noOfDays: 0,
      });
    }
    // const days =
    //   ev.getDate() - this.leaveApplicationForm.value.applicableFrom.getDate();
    // this.leaveApplicationForm.patchValue({
    //   noOfDays: days + 1,
    // });
  }

  updateTime() {
    this.duration = this.calculateDuration(this.attendanceForm.get('inTime').value, this.attendanceForm.get('outTime').value);
  }

  calculateDuration(start: string, end: string): string {
    // Split time strings into hours, minutes, seconds
    const [startHours, startMinutes, startSeconds] = start?.split(':').map(Number);
    const [endHours, endMinutes, endSeconds] = end?.split(':').map(Number);

    // Create Date objects
    const startDate = new Date();
    startDate.setHours(startHours, startMinutes, startSeconds);

    const endDate = new Date();
    endDate.setHours(endHours, endMinutes, endSeconds);

    // Calculate difference in milliseconds
    const durationMs = endDate.getTime() - startDate.getTime();

    // Convert milliseconds to hours, minutes, seconds
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((durationMs % (1000 * 60)) / 1000);

    // Format as HH:mm:ss
    return `${this.padNumber(hours)}:${this.padNumber(minutes)}:${this.padNumber(seconds)}`;
  }

  // Helper to pad numbers to 2 digits
  padNumber(num: number): string {
    return num.toString().padStart(2, '0');
  }

  gitWorkHourCount() {
    // const [startHours, startMinutes, startSeconds] = this.attendanceInfo?.inTime
    //   ?.split(':')
    //   .map(Number);
    // const startDate = new Date();
    // startDate.setHours(startHours, startMinutes, startSeconds);
    // if (this.attendanceInfo.inTime !== null && this.attendanceInfo.outTime === null) {
    //   this.intervalId = setInterval(() => {
    //     this.workingTime = new Date().getTime() - startDate.getTime();
    //   }, 1000);
    // }
  }

  selectLeaveType(type: any) {
    this.selectedLeaveType = type.leaveType;
    this.visibleLeveDurationDiv = true;
    this.saveLeaveRequestFrom.patchValue({
      leaveType: type.id,
      employeeName: type.employeeName,
      employeeId: this.user.id,
    });
  }

  getLeaveType() {
    this.apiService.get(this.serviceUrl + '/leave-type').subscribe(
      (res) => {
        this.leaveTypes = res;
      },
      (error) => {
      },
    );
  }

  onHomeOfficeClick() {
    this.attendanceForm.patchValue({
      remarks: 'Home Office',
      inTime: '09:00:00',
      outTime: '18:00:00',
      homeOffice: true,
      isClientMeeting: false,
      employeeId: this.user.id,
    });
    this.duration = '09:00:00';
  }

  onForgotPunchClick() {
    this.attendanceForm.patchValue({
      attendanceDateFrom: this.attendanceInfo?.attendanceDate,
      attendanceDateTo: this.attendanceInfo?.attendanceDate,
      homeOffice: false,
      isClientMeeting: false,
      remarks: null,
      employeeId: this.user.id,
    });
  }

  onClientMeetingClick() {
    this.attendanceForm.patchValue({
      remarks: 'Client Meeting',
      inTime: '09:00:00',
      outTime: '18:00:00',
      homeOffice: false,
      isClientMeeting: true,
      employeeId: this.user.id,
    });
    this.duration = '09:00:00';
  }

  onSubmitAttendanceRequest() {
    if (this.isSelectAll === false && this.attendanceForm.value.attendanceDateFrom === '') {
      this.alertService.showErrorAlert('Please enter attendance form date.');
      return;
    }
    if (this.isSelectAll !== true && this.attendanceForm.value.attendanceDateTo === '') {
      this.alertService.showErrorAlert('Please enter attendance to date.');
      return;
    }

    if (this.isModalOpenClientMeeting && this.attendanceForm.value.clientName === '') {
      this.alertService.showErrorAlert('Please enter client name.');
      return;
    }
    if (this.isModalOpenWorkFromHome && this.attendanceForm.value.taskList === '') {
      this.alertService.showErrorAlert('Please enter task list.');
      return;
    }
    // console.log('on submit: ', this.attendanceForm.value);
    const item = {
      id: this.attendanceForm.value.employeeId,
      name: this.attendanceForm.value.employeeName,
    };
    this.employeeId = this.user.id;
    if (this.checkTimeValidity(this.attendanceForm.value.inTime, this.attendanceForm.value.outTime)) {

      // console.log('Form value: ', this.attendanceForm.value);
      this.attendanceService.attendanceRequest(this.attendanceForm.value).subscribe(value => {
        this.alertService.showSuccessAlertMessage(value.replyMessage);
        this.closeModalAttendanceRequest();
      }, error => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });

    }
  }

  checkTimeValidity(inTime, outTime) {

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
        if (new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + outTime) > new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + inTime)) {
          return true;
        } else if (new Date(this.attendanceForm.value?.attendanceDates[0] + 'T' + outTime) > new Date(this.attendanceForm.value?.attendanceDates[0] + 'T' + inTime)) {
          return true;
        } else {
          this.alertService.showErrorAlert('In time is after out time');
          return false;
        }
      }

    }
    return true;
  }

  checkInTimeValidity(inTime) {
    if (new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + inTime) > new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + '09:30:00')) {
      this.isLate = true;
    } else {
      this.isLate = false;
    }
  }

  onclickworkfromHom() {
    // this.requestMessegeWorkDiv = !this.requestMessegeWorkDiv;
  }

  getAttendanceByEmployeeId() {
    this.attendanceService.getAttendanceByEmployeeId(this.user.id).subscribe(data => {
      this.attendanceInfo = data.replyMessage;
      this.attendanceForm.patchValue({
        attendanceDateFrom: this.attendanceInfo.attendanceDate,
        attendanceDateTo: this.attendanceInfo.attendanceDate,
        remarks: this.attendanceInfo.remarks,
        inTime: this.attendanceInfo.inTime,
        outTime: this.attendanceInfo.outTime,
        homeOffice: this.attendanceInfo.homeOffice,
        isClientMeeting: this.attendanceInfo.isClientMeeting,
        employeeId: this.user.id,
        duration: this.attendanceInfo.duration,
      });
      this.checkInTimeValidity(this.attendanceInfo.inTime);
    });
  }
}
