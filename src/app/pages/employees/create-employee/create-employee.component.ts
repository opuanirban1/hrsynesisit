import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {Router} from '@angular/router';
import {FileService} from '../../../services/shared-services/file.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import Swal from 'sweetalert2';
import {HttpClient} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';
import {PayrollService} from '../../../services/module-based-services/payroll.service';
import {DatePipe} from '@angular/common';
import {EmployeeService} from '../../../services/module-based-services/employee.service';

export interface AttachmentMetadata {
  employeeId: number;
  folderName: string;
  attachmentType: string;
}

@Component({
  selector: 'ngx-create-employee',
  templateUrl: './create-employee.component.html',
  styleUrls: ['./create-employee.component.scss'],
})
export class CreateEmployeeComponent implements OnInit {
  // Used by nb-select to compare complex objects
  compareById = (o1: any, o2: any) => {
    if (o1 === null || o1 === undefined || o2 === null || o2 === undefined) {
      return o1 === o2;
    }
    return o1 && o2 && o1.id === o2.id;
  }
  serviceUrl: String;
  departments: any[] = [];
  genders: any[] = [];
  maritalStatus: any[] = [];
  religions: any[] = [];
  bloodTypes: any[] = [];
  employmentTypes: any[] = [];
  selectedDepartment: any;
  selectedDesignation: any;
  designations: any[] = [];
  @Input('employeeId') employeeId: number;
  @Output() employeeNameEvent = new EventEmitter<string>();
  showHeader: boolean = true;
  picture: File;
  cv: File;
  options: any;
  currentStatus = true;
  sbuList = [];
  subSbuList = [];
  previousId = null;

  employeeForm = new FormGroup({
    id: new FormControl(''),
    previousEmpId: new FormControl(''),
    fullName: new FormControl(''),
    sbu: new FormControl(''),
    subSbu: new FormControl(''),
    phoneNumber: new FormControl('', [Validators.required, Validators.minLength(11), Validators.maxLength(11), Validators.pattern(/^[0-9]+$/)]),
    officialEmail: new FormControl('', [Validators.email]),
    personalEmail: new FormControl('', [Validators.email]),
    emergencyContact: new FormControl('', [Validators.minLength(11), Validators.maxLength(11), Validators.pattern(/^[0-9]+$/)]),
    nationality: new FormControl(''),
    identificationNo: new FormControl(''),
    birthDate: new FormControl(''),
    birthPlace: new FormControl(''),
    gender: new FormControl(''),
    religion: new FormControl(''),
    maritalStatus: new FormControl(''),
    bloodGroup: new FormControl(''),
    department: new FormControl(''),
    designation: new FormControl(''),
    employmentType: new FormControl(''),
    joiningDate: new FormControl(''),
    currentEmployee: new FormControl(true),
    probationPeriod: new FormControl(''),
    employeeType: new FormControl(''),
    probetionDuration: new FormControl(''),
    comment: new FormControl(''),
    previousId: new FormControl(''),
  });

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private router: Router,
              private fileService: FileService,
              private alertService: AlertService,
              private httpClient: HttpClient,
              private payrollService: PayrollService,
              private datePipe: DatePipe,
              private employeeService: EmployeeService,
  ) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getAllDepartments();
    this.getEmployeeBasicInfo();
    this.getAllSbu();
    if (this.employeeId) {
      this.showHeader = false;
      this.getEmployeeInfo(this.employeeId);
    }
  }

  getEmployeeInfo(employeeId: number): void {
    this.employeeService.getEmployeeById(employeeId).subscribe(res => {
      if (res.extraInfo) {
        res.extraInfo?.forEach(info => {
          if (!this.previousId) {
            this.previousId = `${info}`;
          } else {
            this.previousId = `${this.previousId}, ${info}`;
          }
        });
        this.employeeForm.get('previousId').setValue(this.previousId);
      }

      // Patch the form directly with the response object values
      this.setEmployeeFormValue(res.replyMessage);

      // Load designations for the selected department
      if (res.replyMessage?.department?.id) {
        this.getAllDesignationByDepartment(res.replyMessage.department.id);
      }
      // Emit employee name for parent
      this.employeeNameEvent.emit(res.replyMessage.fullName);

    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting Employee Information');
    });
  }

  getEmployeeBasicInfo() {
    this.apiService.get(this.serviceUrl + API_URLS.EMPLOYEE.BASIC_INFO).subscribe(
      (res) => {
        this.genders = res.replyMessage.genders;
        this.religions = res.replyMessage.religions;
        this.maritalStatus = res.replyMessage.maritalStatus;
        this.employmentTypes = res.replyMessage.employmentTypes;
        this.bloodTypes = res.replyMessage.bloodTypes;
      },
      (error) => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting Employee Basic Information');
      });
  }

  setEmployeeFormValue(res: any): void {
    this.currentStatus = res.currentEmployee;
    if (res.sbu != null) {
      this.getSubSbuByID(res.sbu);
    }
    this.employeeForm.patchValue({
      id: this.employeeId,
      previousEmpId: res.previousEmpId,
      fullName: res.fullName,
      phoneNumber: res.phoneNumber,
      officialEmail: res.officialEmail,
      personalEmail: res.personalEmail,
      emergencyContact: this.getPhoneNumber(res.emergencyContact),
      nationality: res.nationality,
      identificationNo: res.identificationNo,
      birthDate: new Date(res.birthDate),
      birthPlace: res.birthPlace,
      gender: res.gender,
      religion: res.religion,
      maritalStatus: res.maritalStatus,
      bloodGroup: res.bloodGroup,
      department: res.department,
      designation: res.designation,
      employmentType: res.employmentType,
      currentEmployee: res.currentEmployee,
      joiningDate: new Date(res.joiningDate),
      sbu: res.sbu,
      subSbu: res.subSbu,
      probationPeriod: res.probationPeriod,
      employeeType: res.employeeType,
      probetionDuration: res.probetionDuration,
    });

  }

  getPhoneNumber(phoneNumber: any) {
    if (phoneNumber !== null) {
      const strValue = phoneNumber.toString();
      if (strValue.startsWith('1')) {
        return '0' + strValue;
      } else {
        return phoneNumber;
      }
    } else {
      return phoneNumber;
    }

  }

  private getAllSbu() {
    this.payrollService.getAllSbu().subscribe(value => {
      this.sbuList = value.replyMessage;

    }, err => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting SBU List');
    });
  }

  getSubSbuByID(id) {
    this.payrollService.getSubSbuById(id).subscribe(value => {
      this.subSbuList = value.replyMessage;

    }, err => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting sub SBU List');
    });
  }

  handleCVInput(files: FileList) {
    this.cv = files.item(0);
  }

  handlePictureInput(files: FileList) {
    this.picture = files.item(0);
  }


  getAllDepartments() {
    this.apiService.get(this.serviceUrl + API_URLS.DEPARTMENT.BASIC_URL).subscribe(
      (res) => {
        this.departments = res.replyMessage;
      },
      (error) => {
      },
    );
  }

  changeStatus(b: boolean) {
    this.currentStatus = b;
    this.employeeForm.get('currentEmployee').setValue(b);
    // if (b) {
    //   this.alertService.showSuccessAlertMessage('Employee has been activated');
    // } else {
    //   this.alertService.showSuccessAlertMessage('Employee has been deactivated');
    // }
  }

  getAllDesignationByDepartment(departmentId: Number) {
    this.apiService
      .get(this.serviceUrl + API_URLS.DEPARTMENT.DESIGNATION_BY_DEPARTMENT + departmentId)
      .subscribe(
        (res) => {
          this.designations = res.replyMessage;
          if (this.employeeId && this.employeeForm.controls['designation'].value) {
            this.selectedDesignation =
              this.getIndexFromList(this.designations, this.employeeForm.controls['designation'].value);
          }
        },
        (error) => {
        },
      );
  }


  onDepartmentSelect(event): void {
    // console.log(event);
    this.getAllDesignationByDepartment(event.id);
    this.employeeForm.controls.designation.enable();
  }

  getIndexFromList(list: any[], data: any) {
    return list.findIndex(element => element.id === data.id);
  }


  onSubmit(): void {

    if (this.employeeForm.value.employeeType === 'Contract') {
      this.employeeForm.get('probationPeriod').setValue('');
      this.employeeForm.get('probetionDuration').setValue('');

    } else if (this.employeeForm.value.probationPeriod !== 'Yes') {

      this.employeeForm.get('probetionDuration').setValue('');
    }


    if (this.employeeId) {
      this.updateEmployeeInfo();
    } else {
      this.saveEmployeeInfo();
    }
  }

  updateEmployeeInfo(): void {
    this.setDateValue();
    const folderName = this.employeeForm.value.fullName;
    this.apiService.put(this.serviceUrl + API_URLS.EMPLOYEE.BASIC_URL, this.employeeForm.value).subscribe(
      res => {
        if (res.success) {
          if (this.cv) {
            this.fileService.uploadFile(this.cv, folderName, 'cv', this.employeeId.toString());
          }
          if (this.picture) {
            this.fileService.uploadFile(this.picture, folderName, 'picture', this.employeeId.toString());
          }

          this.alertService.showSuccessAlert('updated', 'Employee');
          this.employeeForm.reset();
          this.router.navigate(['/pages/employees']);
        } else {
          this.alertService.showErrorAlert('update', 'Employee');
        }
      },
      (error) => {
        // this.alertService.showGeneralErrorAlert();
        Swal.fire(error?.replyMessage, '', 'error');
      },
    );
  }

  setDateValue() {

    let birthDate = new Date(this.employeeForm.get('birthDate')?.value);
    birthDate = new Date(birthDate.getTime() + Math.abs(birthDate.getTimezoneOffset() * 60000));
    this.employeeForm.get('birthDate').setValue(birthDate);

    let joiningDate = new Date(this.employeeForm.get('joiningDate')?.value);
    joiningDate = new Date(joiningDate.getTime() + Math.abs(joiningDate.getTimezoneOffset() * 60000));
    this.employeeForm.get('joiningDate').setValue(joiningDate);
  }

  stripTime(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  saveEmployeeInfo(): void {
    const folderName = this.employeeForm.value.fullName;
    const onlyDate = this.stripTime(this.employeeForm.value.birthDate);
    // Example of converting to string format for backend
    const dateString = this.datePipe.transform(onlyDate, 'yyyy-MM-dd');
    this.employeeForm.value.birthDate = dateString;
    this.apiService.post(this.serviceUrl + API_URLS.EMPLOYEE.BASIC_URL, this.employeeForm.value).subscribe(
      res => {
        if (res.success) {
          if (this.cv) {
            this.fileService.uploadFile(this.cv, folderName, 'cv', res.extraInfo.id);
          }
          if (this.picture) {
            this.fileService.uploadFile(this.picture, folderName, 'picture', res.extraInfo.id);
          }
          Swal.fire('Successfully saved Employee data', '', 'success');
          this.employeeForm.reset();
          this.router.navigate(['/pages/employees']);
        } else {
          Swal.fire(res.replyMessage, '', 'error');
        }
      },
      (error) => {
        Swal.fire(error?.replyMessage, '', 'error');
      },
    );
  }

  // getAllDistricts() {
  //   this.httpClient.get("http://barikoi.xyz/v1/api/NDQyMjpLSERNQUxEREM0/districts").subscribe(
  //     (res) => {
  //       console.log(res)
  //     }, (error) => {
  //       console.log(error)
  //     }
  //   )
  // }


}
