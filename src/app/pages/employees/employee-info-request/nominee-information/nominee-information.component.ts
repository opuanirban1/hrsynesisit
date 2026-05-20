import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {AbstractControl, AsyncValidatorFn, FormBuilder, FormGroup, ValidationErrors, Validators} from '@angular/forms';
import {NomineeInformation, NomineeInformationList, STATUS} from '../model';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {DatePipe} from '@angular/common';
import {CheckIsValueChangedComponent} from '../check-is-value-changed/check-is-value-changed.component';
import {Observable, of} from 'rxjs';
import {delay, map} from 'rxjs/operators';
import {EmployeeService} from '../../../../services/module-based-services/employee.service';
import {ActivatedRoute} from '@angular/router';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-nominee-information',
  templateUrl: './nominee-information.component.html',
  styleUrls: ['./nominee-information.component.scss'],
})
export class NomineeInformationComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }

  @Output() nomineeInformationEmitter = new EventEmitter<any>();
  nomineeInformationFrom: FormGroup | any;
  nominee: NomineeInformationList = new NomineeInformationList;
  nomineeList: NomineeInformationList[] = [];
  nomineeInformation: NomineeInformation = new NomineeInformation();
  source: any;
  user: any;
  userRole: string = '';
  employeeId: number;
  changes: any[] = [];
  startLength: number = 0;
  changeLength: number = 0;
  splitArray: string[] = [];
  relationTypes: any[] = [];
  status: any;
  approvalPermission: string[] = [];
  isAdmin: boolean = false;
  bloodTypes: any[] = [];
  synesisEmployeeSource: LocalDataSource = new LocalDataSource();
  regularNomineeSource: LocalDataSource = new LocalDataSource();
  maxBirthDate: Date;
  employeeGender: string = '';
  readonly RELATION_TO_GENDER: { [key: string]: string } = {
    Father: 'Male', Mother: 'Female', Brother: 'Male', Sister: 'Female',
    Uncle: 'Male', Aunt: 'Female'
  };

  constructor(private authService: AuthenticationService,
              private route: ActivatedRoute,
              private alertService: AlertService,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService,
              private employeeService: EmployeeService,
              private cdr: ChangeDetectorRef) {
    this.user = this.authService.getUser();
    this.regularNomineeSource = new LocalDataSource();
    this.synesisEmployeeSource = new LocalDataSource();
  }

  ngOnInit(): void {
    this.maxBirthDate = new Date();
    this.employeeId = +this.route.snapshot.paramMap.get('employeeId');
    // or subscribe to params if the component can be reused within the route
    this.route.paramMap.subscribe(params => {
      this.employeeId = +params.get('employeeId');
    });
    this.userRole = this.authService.getRole();
    this.approvalPermission = this.authService.getApprovalPermission();
    this.getEmployeeBasicInfo();
    this.prepareForm();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')
      && this.employeeId !== 0) {
      // this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getNomineeInformation();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getNomineeInformation();
    }
    this.loadEmployeeGender();
    this.trackControlChanges();

  }

  loadEmployeeGender() {
    if (this.employeeId && this.employeeId > 0) {
      this.employeeRequestService.getEmployeeBasicInformation(this.employeeId).subscribe(data => {
        const info = data?.replyMessage;
        this.employeeGender = info?.gender || '';
        const relation = this.nomineeInformationFrom?.get('relationWithNominee')?.value;
        if (relation === 'Spouse' && this.employeeGender) {
          this.nomineeInformationFrom?.patchValue({ gender: this.getGenderFromRelation(relation) }, { emitEvent: false });
          this.nomineeInformationFrom?.get('gender')?.clearValidators();
        }
        this.nomineeInformationFrom?.get('gender')?.updateValueAndValidity();
        this.cdr.detectChanges();
      });
    }
  }

  getGenderFromRelation(relation: string): string {
    if (!relation) return '';
    const mapped = this.RELATION_TO_GENDER[relation];
    if (mapped) return mapped;
    if (relation === 'Spouse' && this.employeeGender) {
      return this.employeeGender?.toLowerCase() === 'male' ? 'Female' : 'Male';
    }
    return '';
  }

  isGenderManual(relation: string): boolean {
    return relation === 'Child' || relation === 'Cousin' || relation === 'Other';
  }

  isSpouseWithoutEmployeeGender(relation: string): boolean {
    return relation === 'Spouse' && !this.employeeGender;
  }

  getGenderDisplayValue(row: any): string {
    const stored = row?.gender;
    if (stored) return stored;
    const relation = row?.relationWithNominee;
    if (!relation) return '';
    const mapped = this.RELATION_TO_GENDER[relation];
    if (mapped) return mapped;
    if (relation === 'Spouse' && this.employeeGender) {
      return this.employeeGender?.toLowerCase() === 'male' ? 'Female' : 'Male';
    }
    return '';
  }

  getEmployeeBasicInfo() {
    this.employeeService.getBasicInfo().subscribe(data => {
      this.relationTypes = data.replyMessage.relationTypes;
      this.bloodTypes = data.replyMessage.bloodTypes;
    });
  }

  sendObjectToParent() {
    this.nomineeInformationEmitter.emit(this.nomineeInformation);
  }

  getNomineeInformation() {
    this.employeeRequestService.getNomineeInformation(this.employeeId).subscribe(data => {
      this.nomineeInformation = data.replyMessage;
      this.nomineeList = data.replyMessage?.nomineeInformationList;

      // Update all data sources
      const regularNominees = this.nomineeList?.filter(nominee => !nominee.isSynesisEmployee) || [];
      const synesisEmployees = this.nomineeList?.filter(nominee => nominee.isSynesisEmployee) || [];

      this.regularNomineeSource.load(regularNominees);
      this.synesisEmployeeSource.load(synesisEmployees);
      this.source = this.nomineeList;

      this.startLength = this.nomineeList?.length;
      this.nomineeList.map(x => {
        this.status = x.approveStatus;
      });
      this.sendObjectToParent();
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
    localStorage.removeItem('employeeInfoRequestId');
  }

  onSubmit() {
    this.saveNomineeInformation();
  }

  saveNomineeInformation() {
    this.nomineeInformation.employeeId = this.user.id;
    this.nomineeInformation.approveStatus = this.status;
    this.nomineeInformation.nomineeInformationList = this.nomineeList;
    this.employeeRequestService.saveNomineeInformation(this.nomineeInformation).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.switchTab(6);
      } else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });


  }

  approveNomineeInformation() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.nomineeInformation.employeeId = this.employeeId;
      this.nomineeInformation.approveStatus = this.status;
      this.nomineeInformation.nomineeInformationList = this.nomineeList;
      this.employeeRequestService.approveNomineeInformation(this.nomineeInformation).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getNomineeInformation();
        } else
          this.alertService.showSuccessAlertMessage(data.replyMessage);
      }, error => {
        this.alertService.showErrorAlert(error.error?.replyMessage);
      });

    } else {
      this.alertService.showErrorAlert('You do not have the permission to approve!');
    }
  }

  prepareForm() {
    this.nomineeInformationFrom = this.formBuilder.group({
      nomineeName: ['', Validators.required],
      nomineePhoneNumber: [''],
      relationWithNominee: ['', Validators.required],
      nomineeNidNumber: [''],
      presentAddress: [''],
      permanentAddress: [''],
      birthDate: ['', [noFutureDateValidator]],
      isNominee: [false],
      isSynesisEmployee: [false],
      designation: [''],
      department: [''],
      occupation: [''],
      academicQualification: [''],
      bloodGroup: [''],
      gender: ['']
    });

    // Add subscriptions for checkbox mutual exclusion
    this.nomineeInformationFrom.get('isNominee').valueChanges.subscribe(isNominee => {
      if (isNominee) {
        // If isNominee is checked, uncheck isSynesisEmployee
        this.nomineeInformationFrom.patchValue({
          isSynesisEmployee: false
        }, { emitEvent: false }); // Prevent infinite loop
      }
    });

    this.nomineeInformationFrom.get('isSynesisEmployee').valueChanges.subscribe(isSynesisEmployee => {
      if (isSynesisEmployee) {
        // If isSynesisEmployee is checked, uncheck isNominee
        this.nomineeInformationFrom.patchValue({
          isNominee: false
        }, { emitEvent: false }); // Prevent infinite loop
      }
    });

    // Subscribe to isSynesisEmployee changes
    this.nomineeInformationFrom.get('isSynesisEmployee').valueChanges.subscribe(isSynesisEmployee => {
      if (isSynesisEmployee) {
        // When Synesis Employee is checked, only require name, relation, designation, department
        this.nomineeInformationFrom.get('designation').setValidators([Validators.required]);
        this.nomineeInformationFrom.get('department').setValidators([Validators.required]);

        // Clear validators from other fields
        this.nomineeInformationFrom.get('permanentAddress').clearValidators();
        this.nomineeInformationFrom.get('birthDate').clearValidators();
        this.nomineeInformationFrom.get('nomineePhoneNumber').clearValidators();
        this.nomineeInformationFrom.get('nomineeNidNumber').clearValidators();
        this.nomineeInformationFrom.get('occupation').clearValidators();
        this.nomineeInformationFrom.get('academicQualification').clearValidators();
        this.nomineeInformationFrom.get('bloodGroup').clearValidators();
        this.nomineeInformationFrom.get('gender').clearValidators();
      } else {
        // When unchecked, restore original validation logic
        this.nomineeInformationFrom.get('designation').clearValidators();
        this.nomineeInformationFrom.get('department').clearValidators();
        this.nomineeInformationFrom.get('birthDate').setValidators([noFutureDateValidator]);
        this.updateValidatorsBasedOnRelation(this.nomineeInformationFrom.get('relationWithNominee').value);
      }

      // Update validity of all controls
      Object.keys(this.nomineeInformationFrom.controls).forEach(key => {
        this.nomineeInformationFrom.get(key).updateValueAndValidity();
      });
    });

    // Keep existing relationWithNominee subscription
    this.nomineeInformationFrom.get('relationWithNominee').valueChanges.subscribe(relation => {
      if (!this.nomineeInformationFrom.get('isSynesisEmployee').value) {
        this.updateValidatorsBasedOnRelation(relation);
        if (relation && !this.isGenderManual(relation) && !this.isSpouseWithoutEmployeeGender(relation)) {
          const autoGender = this.getGenderFromRelation(relation);
          if (autoGender) {
            this.nomineeInformationFrom.patchValue({ gender: autoGender }, { emitEvent: false });
          }
        }
      }
    });

    // Inside the constructor or wherever you're subscribing to relation changes
    this.nomineeInformationFrom.get('relationWithNominee').valueChanges.subscribe(relation => {
      const academicQualificationControl = this.nomineeInformationFrom.get('academicQualification');

      if (relation === 'Spouse') {
        academicQualificationControl.setValidators([Validators.required]);
      } else if (relation === 'Child') {
        academicQualificationControl.clearValidators();
      }

      academicQualificationControl.updateValueAndValidity();
    });
  }

  updateValidatorsBasedOnRelation(relation: string) {
    const phoneNumberControl = this.nomineeInformationFrom.get('nomineePhoneNumber');
    const nidNumberControl = this.nomineeInformationFrom.get('nomineeNidNumber');
    const occupationControl = this.nomineeInformationFrom.get('occupation');
    const academicQualificationControl = this.nomineeInformationFrom.get('academicQualification');
    const bloodGroupControl = this.nomineeInformationFrom.get('bloodGroup');
    const genderControl = this.nomineeInformationFrom.get('gender');
    const permanentAddressControl = this.nomineeInformationFrom.get('permanentAddress');

    // Reset validators
    phoneNumberControl.clearValidators();
    nidNumberControl.clearValidators();
    occupationControl.clearValidators();
    academicQualificationControl.clearValidators();
    bloodGroupControl.clearValidators();
    genderControl.clearValidators();
    permanentAddressControl.clearValidators();

    if (relation === 'Child') {
      bloodGroupControl.setValidators([Validators.required]);
      genderControl.setValidators([Validators.required]);
    } else if (relation === 'Cousin' || relation === 'Other') {
      genderControl.setValidators([Validators.required]);
    } else if (relation === 'Spouse') {
      if (!this.employeeGender) {
        genderControl.setValidators([Validators.required]);
      }
      // For Spouse
      phoneNumberControl.setValidators([
        Validators.required,
        Validators.maxLength(11),
        Validators.pattern('^(01[3456789])(\\d{8})$')
      ]);

      nidNumberControl.setValidators([
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(17)
      ]);

      occupationControl.setValidators([Validators.required]);
      academicQualificationControl.setValidators([Validators.required]);
      bloodGroupControl.setValidators([Validators.required]);
    } else {
      // For other relations
      phoneNumberControl.setValidators([
        Validators.required,
        Validators.maxLength(11),
        Validators.pattern('^(01[3456789])(\\d{8})$')
      ]);

      nidNumberControl.setValidators([
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(17)
      ]);

      permanentAddressControl.setValidators([Validators.required]);
    }

    // Update validity
    phoneNumberControl.updateValueAndValidity();
    nidNumberControl.updateValueAndValidity();
    occupationControl.updateValueAndValidity();
    academicQualificationControl.updateValueAndValidity();
    bloodGroupControl.updateValueAndValidity();
    genderControl.updateValueAndValidity();
    permanentAddressControl.updateValueAndValidity();
  }

  add() {
    const formData = this.nomineeInformationFrom.value;
    if (this.nomineeInformationFrom.valid) {
      const datePipe = new DatePipe('en-US');
      const birthDate = datePipe.transform(formData.birthDate, 'yyyy-MM-dd');
      const relation = formData.relationWithNominee;
      const gender = (this.isGenderManual(relation) || this.isSpouseWithoutEmployeeGender(relation))
        ? formData.gender
        : (formData.gender || this.getGenderFromRelation(relation));
      this.nominee.birthDate = birthDate;
      this.nominee.relationWithNominee = relation;
      this.nominee.nomineePhoneNumber = formData.nomineePhoneNumber;
      this.nominee.nomineeNidNumber = formData.nomineeNidNumber;
      this.nominee.nomineeName = formData.nomineeName;
      this.nominee.isNominee = formData.isNominee || false;
      this.nominee.isSynesisEmployee = formData.isSynesisEmployee || false;
      this.nominee.designation = formData.designation;
      this.nominee.department = formData.department;
      this.nominee.permanentAddress = formData.permanentAddress;
      this.nominee.presentAddress = formData.presentAddress;
      this.nominee.occupation = formData.occupation;
      this.nominee.academicQualification = formData.academicQualification;
      this.nominee.bloodGroup = formData.bloodGroup;
      this.nominee.gender = gender;
      this.nominee.approveStatus = STATUS.PENDING;
      this.status = this.nominee.approveStatus;
      this.nominee.changesColumns = [...new Set(this.changes)]?.toString();
      this.nomineeList.push({...this.nominee});
      this.source = this.nomineeList;
      this.changeLength = this.nomineeList?.length;
      this.resetForm();
      this.loadTableData();
    }
  }

  isThisChange(controlName: string): boolean {
    if (this.splitArray?.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

  onRowSelect(event): void {
    this.changes = null;
    const selectedData = event.data;
    this.nomineeInformationFrom.patchValue({
      birthDate: selectedData.birthDate,
      relationWithNominee: selectedData.relationWithNominee,
      nomineePhoneNumber: selectedData.nomineePhoneNumber,
      nomineeNidNumber: selectedData.nomineeNidNumber,
      nomineeName: selectedData.nomineeName,
      permanentAddress: selectedData.permanentAddress,
      presentAddress: selectedData.presentAddress,
      isNominee: selectedData.isNominee,
      occupation: selectedData.occupation,
      academicQualification: selectedData.academicQualification,
      bloodGroup: selectedData.bloodGroup,
      gender: selectedData.gender
    }, {emitEvent: false});

    this.updateValidatorsBasedOnRelation(selectedData.relationWithNominee);
    if (selectedData.relationWithNominee && !this.isGenderManual(selectedData.relationWithNominee) && !this.isSpouseWithoutEmployeeGender(selectedData.relationWithNominee)) {
      const autoGender = this.getGenderFromRelation(selectedData.relationWithNominee);
      if (autoGender) {
        this.nomineeInformationFrom.patchValue({ gender: autoGender }, { emitEvent: false });
      }
    }
    this.cdr.detectChanges();
    this.splitArray = selectedData?.changesColumns?.split(',');
    this.nomineeList = this.nomineeList?.filter(item => item !== event.data);
    this.loadTableData();
    this.changeLength = this.nomineeList?.length;
    this.trackControlChanges();
  }

  trackControlChanges() {
    // Loop through all controls in the form
    Object.keys(this.nomineeInformationFrom.controls).forEach(controlName => {
      this.nomineeInformationFrom.get(controlName)?.statusChanges.subscribe(status => {
        if (this.nomineeInformationFrom.get(controlName)?.dirty) {
          if (!this.changes) {
            this.changes = []; // Initialize if null or undefined
          }
          this.changes.push(controlName);
        }
      });
    });
  }

  loadTableData() {
    if (this.nomineeList) {
      const regularNominees = this.nomineeList.filter(nominee => !nominee.isSynesisEmployee) || [];
      const synesisEmployees = this.nomineeList.filter(nominee => nominee.isSynesisEmployee) || [];

      this.regularNomineeSource.load(regularNominees);
      this.synesisEmployeeSource.load(synesisEmployees);
      this.source = this.nomineeList;
    }
  }

  resetForm() {
    // Clear all dynamic validators first so the form is fully clean after reset
    this.nomineeInformationFrom.get('nomineePhoneNumber').clearValidators();
    this.nomineeInformationFrom.get('nomineeNidNumber').clearValidators();
    this.nomineeInformationFrom.get('permanentAddress').clearValidators();
    this.nomineeInformationFrom.get('occupation').clearValidators();
    this.nomineeInformationFrom.get('academicQualification').clearValidators();
    this.nomineeInformationFrom.get('bloodGroup').clearValidators();
    this.nomineeInformationFrom.get('gender').clearValidators();
    this.nomineeInformationFrom.get('designation').clearValidators();
    this.nomineeInformationFrom.get('department').clearValidators();

    this.nomineeInformationFrom.reset({
      isNominee: false,
      isSynesisEmployee: false,
      designation: '',
      department: ''
    });
    this.nomineeInformationFrom.get('nomineeName').reset();
    this.nomineeInformationFrom.get('nomineePhoneNumber').reset();
    this.nomineeInformationFrom.get('relationWithNominee').reset();
    this.nomineeInformationFrom.get('nomineeNidNumber').reset();
    this.nomineeInformationFrom.get('presentAddress').reset();
    this.nomineeInformationFrom.get('permanentAddress').reset();
    this.nomineeInformationFrom.get('birthDate').reset();
    this.nomineeInformationFrom.get('occupation').reset();
    this.nomineeInformationFrom.get('academicQualification').reset();
    this.nomineeInformationFrom.get('bloodGroup').reset();
    this.nomineeInformationFrom.get('gender').reset();

    // Re-apply updateValueAndValidity so Angular re-evaluates form validity cleanly
    Object.keys(this.nomineeInformationFrom.controls).forEach(key => {
      this.nomineeInformationFrom.get(key).updateValueAndValidity();
    });
  }

  settings = {
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return cell.row.index + 1;
        },
        filter: false,
      },
      nomineeName: {
        title: 'Name',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      nomineePhoneNumber: {
        title: 'Phone Number',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      isNominee: {
        title: 'Is Nominee',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      nomineeNidNumber: {
        title: 'Nid',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      relationWithNominee: {
        title: 'Relation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      birthDate: {
        title: 'Date Of Barth',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      permanentAddress: {
        title: 'Permanent Address',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      presentAddress: {
        title: 'Present Address',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      occupation: {
        title: 'Occupation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      academicQualification: {
        title: 'Academic Qualification',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      bloodGroup: {
        title: 'Blood Group',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      gender: {
        title: 'Gender',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: this.getGenderDisplayValue(row),
            column: column,
            rowData: row,
          };
        },
      },
      isSynesisEmployee: {
        title: 'Is Synesis Employee',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      designation: {
        title: 'Designation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      department: {
        title: 'Department',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
    },
    actions: {
      edit: false,
      delete: true,
      add: false,
      position: 'right',
    },
    delete: {
      deleteButtonContent: '<i class="fa fa-trash custom-delete"></i>',
      confirmDelete: true,
    },
    attr: {
      class: 'smart-table',
    },
  };

  onDeleteConfirm(event): void {
    this.alertService.showWarningAlert(null).then(result => {
      if (result.isConfirmed) {
        this.nomineeList = this.nomineeList?.filter(item => item !== event.data);
        event.confirm.resolve();
        this.loadTableData();
      } else {
        event.confirm.reject();
      }
    });
  }

  // Add this new settings object for Synesis Employee table
  synesisEmployeeSettings = {
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return cell.row.index + 1;
        },
        filter: false,
      },
      nomineeName: {
        title: 'Name',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      relationWithNominee: {
        title: 'Relation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      designation: {
        title: 'Designation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      department: {
        title: 'Department',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
    },
    actions: {
      edit: false,
      delete: true,
      add: false,
      position: 'right',
    },
    delete: {
      deleteButtonContent: '<i class="fa fa-trash custom-delete"></i>',
      confirmDelete: true,
    },
    attr: {
      class: 'smart-table',
    },
  };

  // Add this new settings object for regular nominees
  regularNomineeSettings = {
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return cell.row.index + 1;
        },
        filter: false,
      },
      nomineeName: {
        title: 'Name',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      nomineePhoneNumber: {
        title: 'Phone Number',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      isNominee: {
        title: 'Is Nominee',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      nomineeNidNumber: {
        title: 'Nid',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      relationWithNominee: {
        title: 'Relation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      birthDate: {
        title: 'Date Of Birth',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      permanentAddress: {
        title: 'Permanent Address',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      presentAddress: {
        title: 'Present Address',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      occupation: {
        title: 'Occupation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      academicQualification: {
        title: 'Academic Qualification',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      bloodGroup: {
        title: 'Blood Group',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      gender: {
        title: 'Gender',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: this.getGenderDisplayValue(row),
            column: column,
            rowData: row,
          };
        },
      },
    },
    actions: {
      edit: false,
      delete: true,
      add: false,
      position: 'right',
    },
    delete: {
      deleteButtonContent: '<i class="fa fa-trash custom-delete"></i>',
      confirmDelete: true,
    },
    attr: {
      class: 'smart-table',
    },
  };

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  protected readonly STATUS = STATUS;

  hasSynesisEmployees(): boolean {
    return this.nomineeList?.some(nominee => nominee.isSynesisEmployee) || false;
  }
}

export function noFutureDateValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  selectedDate.setHours(0, 0, 0, 0);
  if (selectedDate > today) {
    return { futureDate: true };
  }
  return null;
}

export function emailDomainValidator(): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    // Simulating an async check (like an API call)
    return of(control.value.trim()).pipe(
      delay(500), // Simulate async delay
      map(email => {
        const validDomains = ['gmail.com', 'gmail.com.bd'];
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
