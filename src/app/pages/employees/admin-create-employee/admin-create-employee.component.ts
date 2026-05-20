import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {Router} from '@angular/router';
import {AlertService} from '../../../services/shared-services/alert.service';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {EmployeeInfoForAdminDto} from '../employee.model';
import {AbstractControl, AsyncValidatorFn, FormBuilder, FormGroup, ValidationErrors, Validators} from '@angular/forms';
import {Observable, of} from 'rxjs';
import {delay, map} from 'rxjs/operators';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {API_URLS} from '../../../constants/api-urls';

@Component({
  selector: 'ngx-admin-create-employee',
  templateUrl: './admin-create-employee.component.html',
  styleUrls: ['./admin-create-employee.component.scss']
})
export class AdminCreateEmployeeComponent implements OnInit {

  createEmployeeForm: FormGroup;
  departments: any[] = [];
  genders: any[] = [];
  maritalStatus: any[] = [];
  religions: any[] = [];
  bloodTypes: any[] = [];
  employmentTypes: any[] = [];
  employeeTypes: any[] = [];
  selectedDepartment: any;
  selectedDesignation: any;
  designations: any[] = [];
  departmentId: number = null;
  designation: boolean = true;

  employee: EmployeeInfoForAdminDto = new EmployeeInfoForAdminDto();
  filteredOptions$: Observable<EmployeeNameWithId[]>;
  options: EmployeeNameWithId[];
  supervisorID: string = '';
  supervisorName: string = '';
  serviceUrl: string;

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private router: Router,
              private alertService: AlertService,
              private formBuilder: FormBuilder,
              private employeeService: EmployeeService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.prepareForm();
    this.getEmployeeBasicInfo();
    this.getAllDepartments();
    if (this.departmentId != null)
      this.getAllDesignationByDepartment(this.departmentId);
    this.getEmployeeNames();
  }

  getEmployeeBasicInfo() {

    this.employeeService.getBasicInfo().subscribe(data => {
      this.genders = data.replyMessage.genders;
      this.religions = data.replyMessage.religions;
      this.maritalStatus = data.replyMessage.maritalStatus;
      this.employmentTypes = data.replyMessage.employmentTypes;
      this.employeeTypes = data.replyMessage.employeeTypes;
      this.bloodTypes = data.replyMessage.bloodTypes;
    });
  }

  getAllDesignationByDepartment(departmentId: number) {
    this.employeeService.getAllDesignationByDepartment(departmentId).subscribe(
      (res) => {
        this.designations = res.replyMessage;
        // if (this.employeeId && this.employeeForm.controls['designation'].value) {
        //   this.selectedDesignation =
        //     this.getIndexFromList(this.designations, this.employeeForm.controls['designation'].value);
        // }
      },
      (error) => {
      },
    );
  }

  onDepartmentSelect(event): void {
    // console.log(event);
    this.getAllDesignationByDepartment(event.id);
    this.createEmployeeForm.controls.designation.enable();
    this.designation = false;
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.options = res.replyMessage;
          this.filteredOptions$ = of(this.options);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.options) {
      this.options.forEach(option => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }

  getAllDepartments() {
    this.employeeService.getAllDepartments().subscribe(
      (res) => {
        this.departments = res.replyMessage;
      },
      (error) => {
      },
    );
  }

  storeNameAndID(event: EmployeeNameWithId) {
    this.supervisorName = event.name;
    this.supervisorID = event.id;
  }

  onSelectionChange($event) {
    this.filteredOptions$ = this.getFilteredOptions($event);
  }

  onChange(value: any) {
    this.filteredOptions$ = this.getFilteredOptions(value);
  }

  saveEmployeeInfo() {
    const formData = this.createEmployeeForm.value;
    this.employee.employeeName = formData.employeeName;
    this.employee.supervisorId = +this.supervisorID;
    this.employee.dateOfJoining = formData.dateOfJoining;
    this.employee.typesOfEmployee = formData.employeeType;
    this.employee.designation = formData.designation.id;
    this.employee.department = formData.department.id;
    this.employee.jobGrade = formData.jobGrade;
    this.employee.typesOfEmployment = formData.employmentType;
    this.employee.officeEmail = formData.officeEmail;
    this.employee.gender = formData.gender;
    this.employeeService.saveEmployeeAdmin(this.employee).subscribe(data => {
      if (data.status) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.router.navigate(['/pages/employees']);
      } else {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
      }
    });
  }

  prepareForm() {
    this.createEmployeeForm = this.formBuilder.group({
      employeeName: ['', Validators.required, Validators.max(45)],
      officeEmail: ['', Validators.required, [emailDomainValidator()]],
      jobGrade: ['', Validators.required],
      dateOfJoining: ['', Validators.required],
      employmentType: ['', Validators.required],
      designation: ['', Validators.required],
      department: ['', Validators.required],
      employeeType: ['', Validators.required],
      supervisorId: ['', Validators.required],
      gender: ['', Validators.required],
      // bankPaymentSlipImage: [''],
      // nid: [null, [Validators.minLength(10), Validators.maxLength(17)]],
      // mobileNumber: [null, [Validators.minLength(11), Validators.maxLength(11), Validators.pattern('^(01[3456789])(\\d{8})$')]],
      // name: [null],
      // bankId: ['', Validators.required]
    });

    // if (this.topUpRequestEntryForm.controls['paymentMethod'].value == PaymentMethod.CASH) {
    //   this.cashSection = true;
    // } else {
    //   this.cashSection = false;
    // }
  }

  onSubmit() {
    this.saveEmployeeInfo();
  }
}

export function emailDomainValidator(): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    // Simulating an async check (like an API call)
    return of(control.value.trim()).pipe(
      delay(500), // Simulate async delay
      map(email => {
        const validDomains = ['synesisit.info', 'synesisit.com.bd'];
        const domain = email?.split('@')[1];
        if (domain && validDomains.includes(domain)) {
          return {invalidDomain: false}; // Valid
        } else {
          return {invalidDomain: true}; // Invalid
        }
      }),
    );
  };
}
