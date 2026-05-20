import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {AbstractControl, FormBuilder, FormGroup, Validators, ValidationErrors, ValidatorFn} from '@angular/forms';
import {Router} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {HttpParams} from '@angular/common/http';
import {FileService} from '../../../services/shared-services/file.service';

@Component({
  selector: 'ngx-leave-application',
  templateUrl: './leave-application.component.html',
  styleUrls: ['./leave-application.component.scss'],
})
export class LeaveApplicationComponent implements OnInit {
  @ViewChild('fileInput') fileInput: ElementRef;
  selectedFile: any;
  base64String: any;
  leaveApplicationForm: FormGroup;
  serviceUrl: String;
  leaveTypes: any[] = [];
  user = null;
  disableId = false;
  currentYear: number;
  genders = [
    {name: 'Male', value: 'male', id: 0},
    {name: 'Female', value: 'female', id: 1},
  ];

  casualLeave = [
    {name: 'Half Day', value: 'half', id: 1},
    {name: 'Full Day', value: 'full', id: 2}];

  casualLeaveTime = [
    {name: '1st Half (Before Lunch)', value: 1, id: 1},
    {name: '2nd Half (After Lunch)', value: 2, id: 2}];

  isMale: boolean = true;
  allowedFileTypes = ['application/pdf', 'image/jpeg', 'image/png']; // Allowed MIME types
  isAlternativeModalOpen = false;
  isEarnedModalOpen = false;
  alternativeLeaveDetails: any[] = [];
  earnedLeaveDetails: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private leaveService: LeaveService,
    private fileService: FileService,
    private authService: AuthenticationService,
    private employeeService: EmployeeService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.currentYear = new Date().getFullYear();
    this.getLeaveType();
    this.leaveApplicationForm = this.fb.group({
      employeeId: [''],
      employeeName: [''],
      gender: [''],
      phone: [''],
      email: [''],
      designation: [''],
      department: [''],
      leaveType: ['', Validators.required],
      applicableFrom: ['', Validators.required],
      noOfDays: [0],
      applicableTo: ['', Validators.required],
      casualLeave: [''],
      sickLeave: [''],
      earnedLeave: [''],
      maternalLeave: [''],
      paternalLeave: [''],
      matrimonialLeave: [''],
      alternativeLeave: [''],
      casualLeaveType: ['full'],
      casualLeaveHalfTime: [''],
      casualLeaveDate: [''],
      file: ['', this.conditionalFileValidator()],
      fileType: [''],
      folderName: [''],
      remarks: ['', Validators.required],
    });
    if (this.authService.getRole() === 'EMPLOYEE') {
      this.disableId = true;
      // this.leaveApplicationForm.get('employeeName').setValue(this.user.name);
    }
    this.leaveApplicationForm.get('employeeId').setValue(this.user.id);
    this.getEmployeeInfo();

    // Add value change subscription for leaveType
    this.leaveApplicationForm.get('leaveType').valueChanges.subscribe(value => {
      this.leaveApplicationForm.get('file').updateValueAndValidity();
    });
  }

  getEmployeeInfo() {
    let employeeId = +this.leaveApplicationForm.value.employeeId;
    if (employeeId === null || employeeId === 0) {
      employeeId = +this.user.id;
    }

    this.employeeService.getEmployeeById(employeeId).subscribe(
      (res) => {
        this.setLeaveApplicationFormValue(res);
        this.getLeaveTypeByGender(res.replyMessage.gender);
        this.getLeaveBalanceByEmployeeId(res.replyMessage.id);
        this.isMale = res.replyMessage.gender === 'Male' ? true : false;

      },
      (error) => {
        console.log(error);
      },
    );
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
        this.leaveApplicationForm.patchValue({ file: null }); // Reset form control
        return;
      }
      if (this.selectedFile) {
        const reader = new FileReader();
        reader.onload = () => {
          this.base64String = reader.result?.toString() || null;
          console.log('Base64 string:', this.base64String);
        };
        this.leaveApplicationForm.patchValue({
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

  getLeaveType() {
    this.apiService.get(this.serviceUrl + '/leave-type').subscribe(
      (res) => {
        this.leaveTypes = res;
      },
      (error) => {
        console.log(error);
      },
    );
  }

  getLeaveBalanceByEmployeeId(employeeId) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    this.apiService.get(this.serviceUrl + '/leave-balance-by-emp-id', params).subscribe(
      (res) => {
        this.leaveApplicationForm.patchValue({
          casualLeave: res.casualLeave,
          sickLeave: res.sickLeave,
          earnedLeave: res.earnedLeave,
          maternalLeave: res.maternalLeave,
          paternalLeave: res.paternalLeave,
          matrimonialLeave: res.matrimonialLeave,
          alternativeLeave: res.alternativeLeave,
        });
      },
      (error) => {
        console.log(error);
      },
    );
  }

  getLeaveTypeByGender(res) {
    this.apiService.get(this.serviceUrl + '/leave-type/' + res).subscribe(
      (res) => {
        this.leaveTypes = res;
      },
      (error) => {
        console.log(error);
      },
    );
  }


  updateDays(ev) {
    const date1 = this.leaveApplicationForm.get('applicableFrom').value;
    const differenceInMilliseconds = ev.getTime() - date1.getTime();
    const daysBetween = Math.floor(differenceInMilliseconds / (1000 * 60 * 60 * 24)) + 1;
    this.leaveApplicationForm.patchValue({
      noOfDays: daysBetween,
    });
    // const days =
    //   ev.getDate() - this.leaveApplicationForm.value.applicableFrom.getDate();
    // this.leaveApplicationForm.patchValue({
    //   noOfDays: days + 1,
    // });
  }

  checkInvalidType(leaveType: number, days: number) {
    // (this.leaveApplicationForm.value.casualLeaveType && this.leaveApplicationForm.value.casualLeave === 0)
    // &&
    switch (leaveType) {
      case 1:
        if (days > this.leaveApplicationForm.value.casualLeave) {
          return false;
        }
        break;

      case 2:
        if (days > this.leaveApplicationForm.value.sickLeave) {
          return false;
        }
        break;

      case 3:
        if (days > this.leaveApplicationForm.value.maternalLeave) {
          return false;
        }
        break;

      case 4:
        if (days > this.leaveApplicationForm.value.paternalLeave) {
          return false;
        }
        break;

      case 6:
        if (days > this.leaveApplicationForm.value.earnedLeave) {
          return false;
        }
        break;

      case 7:
        if (days > this.leaveApplicationForm.value.alternativeLeave) {
          return false;
        }
        break;
    }

    return true;
  }

  onSubmit() {
    const form: FormGroup = this.leaveApplicationForm;

    if (form.invalid) {
      if (!form.value.leaveType || form.value.leaveType === '') {
        this.alertService.showErrorAlert('Please select leave type');
        return;
      }
      if (!form.value.applicableFrom || !form.value.applicableTo) {
        this.alertService.showErrorAlert('Please select date range');
        return;
      }
      if (form.value.leaveType === 2 && !form.value.file) {
        this.alertService.showErrorAlert('Please attach a document for sick leave');
        return;
      }
      if (!form.value.remarks) {
        this.alertService.showErrorAlert('Please enter remarks');
        return;
      }
      return;
    }

    if (!this.checkInvalidType(form.value.leaveType, form.value.noOfDays)) {
      this.alertService.showErrorAlert('Doesn\'t have enough leave balance');
      return;
    }

    if (form.value.noOfDays < 0) {
      this.alertService.showErrorAlert('End date is before start date');
      return;
    }
    if (form.value.noOfDays < 1) {
      this.alertService.showErrorAlert('Number of days is less than one ');
      return;
    }

    this.leaveService.submitLeaveApplication(form.value).subscribe(value => {
      this.alertService.showSuccessAlertMessage(value.replyMessage);
      if (this.authService.getRole() === 'EMPLOYEE') {
        this.router.navigate(['/pages/leave/application-history']);
      } else {
        this.router.navigate(['/pages/leave/application-grid']);
      }
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  setLeaveApplicationFormValue(res) {
    this.leaveApplicationForm.patchValue({
      employeeName: res.replyMessage.fullName,
      gender: res.replyMessage.gender,
      email: res.replyMessage.officialEmail,
      designation: res.replyMessage.designation ? res.replyMessage.designation.longName : 'Programmer',
      department: res.replyMessage.department ? res.replyMessage.department.longName : 'Software Development',
    });
  }

  // Conditional validator for file attachment
  conditionalFileValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (this.leaveApplicationForm && this.leaveApplicationForm.get('leaveType')?.value === 2
        && this.leaveApplicationForm.get('noOfDays')?.value >= 2 && !this.leaveApplicationForm?.get('file')?.value) {
        return {required: true};
      }
      return null;
    };
  }

  showAttachment(): boolean {

    const leaveType = this.leaveApplicationForm?.get('leaveType')?.value;
    const noOfDays = this.leaveApplicationForm?.get('noOfDays')?.value;

    return (leaveType === 2 && noOfDays > 1) || leaveType === 3 || leaveType === 4;
  }

  openAlternativeDetailsModal() {
    const employeeId = this.leaveApplicationForm.get('employeeId').value;
    this.getAlternativeLeaveDetails(employeeId);
    this.isAlternativeModalOpen = true;
  }

  closeAlternativeModal() {
    this.isAlternativeModalOpen = false;
  }

  openEarnedDetailsModal() {
    const employeeId = this.leaveApplicationForm.get('employeeId').value;
    this.getEarnedLeaveDetails(employeeId);
    this.isEarnedModalOpen = true;
  }

  closeEarnedModal() {
    this.isEarnedModalOpen = false;
  }

  getAlternativeLeaveDetails(employeeId: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId);

    this.apiService.get(this.serviceUrl + '/alternative-leave-balance-details', params)
      .subscribe(
        (response) => {
          this.alternativeLeaveDetails = response;
        },
        (error) => {
          this.alertService.showErrorAlert('Error fetching alternative leave details');
          console.error(error);
        }
      );
  }
  getEarnedLeaveDetails(employeeId: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId);

    this.apiService.get(this.serviceUrl + '/earned-leave-balance-details', params)
      .subscribe(
        (response) => {
          this.earnedLeaveDetails = response;
        },
        (error) => {
          this.alertService.showErrorAlert('Error fetching alternative leave details');
          console.error(error);
        }
      );
  }

  getTotalLeaveCount(): number {
    if (!this.earnedLeaveDetails || this.earnedLeaveDetails.length === 0) {
      return 0;
    }
    return this.earnedLeaveDetails.reduce((sum, detail) => sum + detail.leaveCount, 0);
  }
}
