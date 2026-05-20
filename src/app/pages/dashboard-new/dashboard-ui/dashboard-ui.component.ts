import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {HolidayService} from '../../../services/module-based-services/holiday.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {HttpClient} from '@angular/common/http';
import {FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';
import {Router} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {UserInfo} from '../../../authentication/profile/profile.model';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {parse} from 'jasmine-spec-reporter/built/configuration-parser';
import {Configuration} from 'jasmine-spec-reporter/built/configuration';
import {DatePipe} from '@angular/common';
import Swal from 'sweetalert2';

declare var bootstrap: any; // To access Bootstrap's modal JavaScript

@Component({
  selector: 'ngx-dashboard-ui, nb-context-menu-showcase',
  templateUrl: './dashboard-ui.component.html',
  styleUrls: ['./dashboard-ui.component.scss']
})


export class DashboardUiComponent implements OnInit {
  isDisabled: boolean = false;
  base64String: any;
  selectedFile: any;
  liveDate: string;
  date: Date = new Date();
  saveLeaveRequestFrom: FormGroup | any;
  attendanceForm: FormGroup | any;
  selectedOption: string = '';
  user = null;
  userInfo: UserInfo = new UserInfo();
  employeeProfilePicture: any;
  imgPath: string;
  holidayInformation: any[];
  leaveInformation: any;
  personalLeave: number;
  leaveTypes: any[] = [];
  leaveTypesAndBalance: any[] = [];
  filteredLeaveTypesAndBalance: any[] = [];
  gender: string | null = null;
  maritalStatus: string | null = null;
  joiningDate: string | null = null;
  serviceUrl: String;
  noOfDay: number = 0;
  selectedLeaveType: string;
  timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;
  employeeId: any;
  duration: any = '00:00:00';
  attendanceInfo: any;
  isLate: boolean = false;
  isAbsent: boolean = false;
  workingTime: any = '00:00:00';
  inTime: string = '09:00:9';
  allowedFileTypes = ['application/pdf', 'image/jpeg', 'image/png']; // Allowed file types
  month: number = new Date().getMonth() + 1;
  inTimeMonth: number = new Date().getMonth() + 1;
  options: { value: number, viewValue: string }[] = [
    {value: 1, viewValue: 'JANUARY'},
    {value: 2, viewValue: 'FEBRUARY'},
    {value: 3, viewValue: 'MARCH'},
    {value: 4, viewValue: 'APRIL'},
    {value: 5, viewValue: 'MAY'},
    {value: 6, viewValue: 'JUNE'},
    {value: 7, viewValue: 'JULY'},
    {value: 8, viewValue: 'AUGUST'},
    {value: 9, viewValue: 'SEPTEMBER'},
    {value: 10, viewValue: 'OCTOBER'},
    {value: 11, viewValue: 'NOVEMBER'},
    {value: 12, viewValue: 'DECEMBER'},
  ];
  getMonth: any;

  constructor(private apiService: ApiService,
              private leaveService: LeaveService,
              private holidayService: HolidayService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private attendanceService: AttendanceService,
              private employeeService: EmployeeService,
              private http: HttpClient,
              private formBuilder: FormBuilder,
              private router: Router,
              private datePipe: DatePipe,
              private apiUrlService: ApiUrlService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = this.authService.getUser();
    this.getAttendanceByEmployeeId();
    // this.userRole = this.authService.getRole();
  }

  time = new Date();
  intervalId;

  formatDate(date: Date) {
    return this.datePipe.transform(date, 'MMMM dd,yyyy');
  }

  ngOnInit(): void {
    this.liveDate = this.formatDate(this.date);
    this.getEmployeeInfo();
    this.getHolidayList();
    this.getLeaveBalanceByEmployeeId();
    this.getLeaveTypeBalanceByEmployeeId();
    this.prepareForm();
    this.getLeaveType();
    this.prepareAttendanceRequestForm();
    this.getMonth = new Date().getMonth() + 1;
    this.gitWorkHourCount();
    this.intervalId = setInterval(() => {
      if (this.attendanceInfo?.inTime !== null)
        this.workingTime = this.calculateDuration(this.attendanceInfo?.inTime, this.datePipe.transform(new Date(), 'HH:mm:ss'));
    }, 1000);

    Swal.close();
  }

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


  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  openModal(option: string) {
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForLeave = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
  }

  holidayCalenderRedirect() {
    this.router.navigate(['/pages/holiday-calendar']);
  }

  closeModal() {
    this.selectedLeaveType = null;
    this.visibleLeveDurationDiv = false;
    this.othetLeveHiddenDiv = false;
    this.visible = false;
    this.noOfDay = 0;
    this.isModalOpenForLeave = false;
    this.saveLeaveRequestFrom.reset();// Close the modal
  }

  openModalWorkFromHome(option: string) {
    this.onHomeOfficeClick();
    this.requestMessegeWorkDiv = true;
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenWorkFromHome = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
  }

  closeModalAttendanceRequest() {
    this.isModalOpenForAttendanceRequest = false; // Close the modal
    this.isModalOpenClientMeeting = false;
    this.isModalOpenWorkFromHome = false;
    this.isModalOpenForgotPunch = false;
    this.getAttendanceByEmployeeId();
  }


  openModalClientMeeting(option: string) {
    this.onClientMeetingClick();
    this.selectedOption = option; // Set the selected option
    this.isModalOpenClientMeeting = true; // Show the modal
    this.isModalOpenForAttendanceRequest = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
  }


  openModalForgotPunch(option: string) {
    this.onForgotPunchClick();
    this.isModalOpenForAttendanceRequest = true;
    this.selectedOption = option; // Set the selected option
    this.isModalOpenForgotPunch = true; // Show the modal
    this.isDropdownOpen = false; // Close the dropdown after selection
  }


  //onclick toggling both
  onclick() {
    this.othetLeveHiddenDiv = !this.othetLeveHiddenDiv; //not equal to condition
    this.visible = !this.visible;
  }


  onclickworkfromHom() {
    // this.requestMessegeWorkDiv = !this.requestMessegeWorkDiv;
  }

  getEmployeeInfo() {
    const employeeId = +this.user.id;
    this.employeeService.getEmployeeById(employeeId).subscribe(
      (res) => {
        if (res.replyMessage === null) {
          this.router.navigate(['/pages/dashboard/home']);
        }
        this.userInfo = res.replyMessage;
        this.gender = this.userInfo?.gender ?? null;
        this.maritalStatus = this.userInfo?.maritalStatus ?? null;
        this.joiningDate = this.userInfo?.joiningDate ?? null;
        this.getEmployeeProfilePicture();
        this.applyLeaveEligibilityFilter();
      }, error => {
        this.router.navigate(['/pages/dashboard/home']);
      });
  }

  getEmployeeProfilePicture() {
    const employeeId = +this.user.id;
    if (employeeId) {
      this.employeeService.getProfilePictureForProfile(employeeId, 'profile_picture').subscribe(value => {
        if (value.replyMessage.profilePicture) {
          this.employeeProfilePicture = value.replyMessage.profilePicture;
        } else {
          if (this.userInfo.gender?.toLowerCase() === 'male') {
            this.imgPath = 'assets/images/avatar.png';
          } else {
            this.imgPath = 'assets/images/avatar-female.png';
          }
          this.employeeProfilePicture = this.imgPath;
        }
      }, error => {
        this.alertService.showErrorAlert('Error occurred while getting image');
      });
    }
  }

  getHolidayList() {
    this.holidayService.getHolidaysListNextThreeMonth().subscribe(values => {
      this.holidayInformation = values.replyMessage;
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  getLeaveBalanceByEmployeeId() {
    this.leaveService.getLeaveBalanceByEmployeeId(this.user.id).subscribe(values => {
      this.leaveInformation = values;
      this.personalLeave = this.leaveInformation?.casualLeave + this.leaveInformation?.sickLeave;
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  getLeaveTypeBalanceByEmployeeId() {
    this.leaveService.getLeaveTypeBalanceByEmployeeId(this.user.id).subscribe(values => {
      this.leaveTypesAndBalance = values;
      // Backend handles filtering, just apply sorting
      this.applyLeaveEligibilityFilter();
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  prepareForm() {
    this.saveLeaveRequestFrom = this.formBuilder.group({
      employeeId: [''],
      employeeName: [''],
      leaveType: ['', Validators.required],
      applicableFrom: ['', Validators.required],
      noOfDays: [0],
      applicableTo: ['', Validators.required],
      casualLeaveType: ['full'],
      casualLeaveHalfTime: [''],
      casualLeaveDate: [''],
      remarks: ['', Validators.required],
      file: ['', this.conditionalFileValidator()],
      fileType: [''],
      folderName: [''],
    });

    // Add value change subscription for leaveType
    this.saveLeaveRequestFrom.get('leaveType').valueChanges.subscribe(value => {
      this.saveLeaveRequestFrom.get('file').updateValueAndValidity();
    });
  }

  prepareAttendanceRequestForm() {
    this.attendanceForm = this.formBuilder.group({
      id: [''],
      employeeId: ['', Validators.required],
      attendanceDateFrom: ['', Validators.required],
      attendanceDateTo: ['', Validators.required],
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
    this.isDisabled = true;
    if (form.invalid) {
      if (!form.value.leaveType || form.value.leaveType === '') {
        Swal.close();
        this.alertService.showErrorAlert('Please select leave type');
        return;
      }
      if (!form.value.applicableFrom || !form.value.applicableTo) {
        Swal.close();
        this.alertService.showErrorAlert('Please select date range');
        return;
      }
      if (form.value.leaveType === 2 && !form.value.file) {
        Swal.close();
        this.alertService.showErrorAlert('Please attach a document for sick leave');
        return;
      }
      if (!form.value.remarks) {
        Swal.close();
        this.alertService.showErrorAlert('Please enter remarks');
        return;
      }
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

    this.leaveService.submitLeaveApplication(form.value).subscribe(value => {
      this.isDisabled = false;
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

  updateDays(ev) {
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
    const [startHours, startMinutes, startSeconds] = start?.split(':')?.map(Number);
    const [endHours, endMinutes, endSeconds] = end?.split(':')?.map(Number);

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
      attendanceDateFrom: this.attendanceInfo.attendanceDate,
      attendanceDateTo: this.attendanceInfo.attendanceDate,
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
    Swal.showLoading();
    if (this.isModalOpenClientMeeting && this.attendanceForm.value.clientName === '') {
      Swal.close();
      this.alertService.showErrorAlert('Please enter client name.');
      return;
    }
    if (this.isModalOpenWorkFromHome && this.attendanceForm.value.taskList === '') {
      Swal.close();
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
        Swal.close();
        this.alertService.showSuccessAlertMessage(value.replyMessage);
        this.closeModalAttendanceRequest();
      }, error => {
        Swal.close();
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
        } else {
          this.alertService.showErrorAlert('In time is after out time');
          return false;
        }
      }

    }
    return true;
  }

  checkInTimeValidity(inTime) {
    if (new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + inTime) > new Date(this.attendanceForm.value.attendanceDateFrom + 'T' + '11:00:00')) {
      this.isLate = true;
    } else {
      this.isLate = false;
    }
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
      if (this.attendanceInfo.status?.toLowerCase() === 'absent') {
        this.isAbsent = true;
      }
      this.checkInTimeValidity(this.attendanceInfo.inTime);
    });
  }

  showAttachment(): boolean {
    const leaveType = this.saveLeaveRequestFrom.get('leaveType').value;
    const noOfDay = this.noOfDay;
    return (leaveType === 2 && noOfDay > 0) || leaveType === 3 || leaveType === 4;
  }

  conditionalFileValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (this.saveLeaveRequestFrom && this.saveLeaveRequestFrom.get('leaveType')?.value === 2
        && this.saveLeaveRequestFrom.get('noOfDays')?.value >= 4 && !this.saveLeaveRequestFrom?.get('file')?.value) {
        return {required: true};
      }
      return null;
    };
  }

  onFileSelected(event: Event) {
    const fileInput = event.target as HTMLInputElement;

    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      console.log('File selected:', this.selectedFile);
      // Check if the file type is allowed
      if (!this.allowedFileTypes.includes(this.selectedFile.type)) {
        this.alertService.showErrorAlert('Only PDF and image files are allowed!');

        // Clear the file input value
        fileInput.value = ''; // Reset file input
        this.saveLeaveRequestFrom.patchValue({file: null}); // Reset form control
        return;
      }
      if (this.selectedFile) {
        const reader = new FileReader();
        reader.onload = () => {
          this.base64String = reader.result?.toString() || null;
          console.log('Base64 string:', this.base64String);
        };
        this.saveLeaveRequestFrom.patchValue({
          fileName: this.selectedFile?.name,
          fileType: this.selectedFile?.type,
          file: this.base64String,
        });
        reader.onerror = (error) => {
          // console.error('Error converting file to Base64:', error);
        };
        reader.readAsDataURL(this.selectedFile);
      } else {
        // console.error('No file selected.');
      }
    }
  }

  navigateToOutstationRequest() {
    this.router.navigate(['/pages/attendance-leave/attendance-outstation-desktop']);
  }

  applyLeaveEligibilityFilter() {
    // Backend handles all filtering based on gender and marital status
    // Frontend only needs to sort the results
    if (!this.leaveTypesAndBalance?.length) {
      this.filteredLeaveTypesAndBalance = [];
      return;
    }
    this.filteredLeaveTypesAndBalance = [...this.leaveTypesAndBalance].sort((a, b) => {
      const aType = (a.leaveType || '').toLowerCase();
      const bType = (b.leaveType || '').toLowerCase();
      if (aType === 'without pay' && bType !== 'without pay') return 1;
      if (bType === 'without pay' && aType !== 'without pay') return -1;
      return 0;
    });
  }

  getLeaveMetricDisplay(
    leave: { leaveType: string; leaveBalance: number | null | undefined; leaveSpent?: number | null | undefined },
    metric: 'balance' | 'spent'
  ): string {
    const type = (leave?.leaveType || '').toLowerCase();

    if (metric === 'balance') {
      if (type.includes('without') && type.includes('pay')) {
        return 'N/a';
      }
      const balance = leave?.leaveBalance ?? 0;
      return String(balance);
    }

    // metric === 'spent'
    if (type.includes('without') && type.includes('pay')) {
      // For Without Pay leave, spent should mirror balance
      const balance = leave?.leaveBalance ?? 0;
      return String(balance);
    }
    const spent = leave?.leaveSpent ?? 0;
    return String(spent);
  }
}
