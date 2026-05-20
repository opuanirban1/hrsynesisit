import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {EducationInformation, EducationInformationList, STATUS} from '../model';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {HttpClient} from '@angular/common/http';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {EmployeeService} from '../../../../services/module-based-services/employee.service';
import {CheckIsValueChangedComponent} from '../check-is-value-changed/check-is-value-changed.component';
import {NbDatepickerDirective} from '@nebular/theme';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'ngx-education-information',
  templateUrl: './education-information.component.html',
  styleUrls: ['./education-information.component.scss'],
})
export class EducationInformationComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }
  @ViewChild('yearPicker', {static: true}) yearPicker: NbDatepickerDirective<Date>;
  @Output() objectEmitter = new EventEmitter<any>();
  educationInformationFrom: FormGroup;
  source: any;
  educationInformationLists: EducationInformationList[] = [];
  educationInfo: EducationInformationList = new EducationInformationList();
  educationInformation: EducationInformation = new EducationInformation();
  user: any;
  userRole: string = '';
  employeeId: number;
  changes: any[] = [];
  startLength: number = 0;
  changeLength: number = 0;
  splitArray: string[] = [];
  status: any;
  approvalPermission: string[] = [];
  lenth: number = 4;
  isAdmin: boolean = false;
  years: number[] = [];
  resultTypes: string[] = ['GPA', 'Division', 'Grade'];
  educationLevels: string[] = ['SSC', 'HSC', 'Bachelors', 'Masters', 'PhD'];
  selectedYear: number | null = null;

  @Output() yearSelected = new EventEmitter<number>();
  constructor(private authService: AuthenticationService,
              private route: ActivatedRoute,
              private alertService: AlertService,
              private httpClient: HttpClient,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService,
              private cdr: ChangeDetectorRef) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    this.years = Array.from({ length: 100 }, (_, i) => currentYear - i);
    this.employeeId = +this.route.snapshot.paramMap.get('employeeId');
    // or subscribe to params if the component can be reused within the route
    this.route.paramMap.subscribe(params => {
      this.employeeId = +params.get('employeeId');
    });
    this.userRole = this.authService.getRole();
    this.approvalPermission = this.authService.getApprovalPermission();
    this.prepareForm();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')
      && this.employeeId !== 0) {
      // this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getEducationInformation();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getEducationInformation();
    }
    this.trackControlChanges();
  }
  onYearChange(event: Event) {
    const year = parseInt((event.target as HTMLSelectElement).value, 10);
    this.selectedYear = year;
    this.yearSelected.emit(year);
  }
  sendObjectToParent() {
    this.objectEmitter.emit(this.educationInformation);
  }

  getEducationInformation() {
    this.employeeRequestService.getEducationInformation(this.employeeId).subscribe(data => {
      this.educationInformation = data.replyMessage;
      this.source = data.replyMessage?.educationInformationLists;
      this.educationInformationLists = data.replyMessage?.educationInformationLists;
      this.educationInformationLists.map(x => {
        this.status = x.approveStatus;
      });
      this.sendObjectToParent();
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
  }

  saveEducationInformation() {
    this.educationInformation.employeeId = this.user.id;
    this.educationInformation.approveStatus = this.status;
    this.educationInformation.educationInformationLists = this.educationInformationLists;
    this.employeeRequestService.saveEducationInformation(this.educationInformation).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.getEducationInformation();
        this.switchTab(4);
      } else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
  }

  approveEducationInformation() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.educationInformation.employeeId = this.employeeId;
      this.educationInformation.approveStatus = this.status;
      this.educationInformation.educationInformationLists = this.educationInformationLists;
      this.employeeRequestService.approveEducationInformation(this.educationInformation).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getEducationInformation();
        } else
          this.alertService.showSuccessAlertMessage(data.replyMessage);
      }, error => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    } else {
      this.alertService.showErrorAlert('You do not have the permission to approve!');
    }
  }

  add() {
    const formData = this.educationInformationFrom.value;
    if (formData.level !== null && formData.result !== null) {
      this.educationInfo.level = formData.level;
      this.educationInfo.achievement = formData.achievement;
      this.educationInfo.result = formData.result;
      this.educationInfo.resultType = formData.resultType;
      this.educationInfo.subject = formData.subject;
      this.educationInfo.passingYear = formData.passingYear;
      this.educationInfo.institute = formData.institute;
      this.educationInfo.degree = formData.degree;
      this.educationInfo.duration = formData.duration;
      this.educationInfo.startingYear = formData.startingYear;
      this.educationInfo.approveStatus = STATUS.PENDING;
      this.status = this.educationInfo.approveStatus;
      this.educationInfo.changesColumns = [...new Set(this.changes)]?.toString();
      this.educationInformationLists.push({...this.educationInfo});
      this.source = this.educationInformationLists;
      this.startLength = this.educationInformationLists?.length;
      this.changeLength = this.educationInformationLists?.length;
      this.resetForm();
      this.loadTableData();
    }
  }

  loadTableData() {
    this.source = this.educationInformationLists?.map(control => control); // Map form values to table data
  }

  resetForm() {
    this.educationInformationFrom.reset();
  }

  prepareForm() {
    this.educationInformationFrom = this.formBuilder.group({
      level: ['', Validators.required],
      degree: ['', Validators.required],
      result: [''],
      resultType: ['', Validators.required],
      subject: ['', Validators.required],
      passingYear: ['', Validators.required],
      institute: ['', Validators.required],
      duration: ['', Validators.required],
      startingYear: ['', Validators.required],
      achievement: [''],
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
      level: {
        title: 'Education Level',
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
      degree: {
        title: 'Degree Title',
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
      institute: {
        title: 'Institute Name',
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
      subject: {
        title: 'Subject/Major/Concentration',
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
      startingYear: {
        title: 'Starting Year',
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
      passingYear: {
        title: 'Passing Year',
        type: 'custom',
        filter: false,
        sort: false,
        sortDirection: 'desc',
        renderComponent: CheckIsValueChangedComponent,
        valuePrepareFunction: (cell, row, column) => {
          return {
            cellValue: cell,
            column: column,
            rowData: row,
          };
        },
      },
      duration: {
        title: 'Duration',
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
      resultType: {
        title: 'Result Type',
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
      result: {
        title: 'Result',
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
      achievement: {
        title: 'Achievements',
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
      deleteButtonContent: '<i class="fa fa-trash custom-delete"></i>', // Custom icon or button content
      confirmDelete: true,
    },
    attr: {
      class: 'smart-table',
    },
  };

  onDeleteConfirm(event): void {
    this.alertService.showWarningAlert(null).then(result => {
      if (result.isConfirmed) {
        this.educationInformationLists = this.educationInformationLists?.filter(item => item !== event.data);
        this.changeLength = this.educationInformationLists?.length;
        // const index = this.educationInformationLists.indexOf(event.data);
        // this.educationInformationLists.slice(index, 1);
        // this.source.slice(index, 1);
        event.confirm.resolve();
        this.loadTableData();
      } else {
        event.confirm.reject();
      }
    });
  }

  isThisChange(controlName: string): boolean {
    if (this.splitArray.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

  onRowSelect(event): void {
    this.changes = null;
    const selectedData = event.data;
    this.educationInformationFrom.patchValue({
      result: selectedData.result,
      resultType: selectedData.resultType,
      passingYear: selectedData.passingYear,
      subject: selectedData.subject,
      institute: selectedData.institute,
      level: selectedData.level,
      degree: selectedData.degree,
      startingYear: selectedData.startingYear,
      duration: selectedData.duration,
      achievement: selectedData.achievement,
    }, {emitEvent: false});
    this.cdr.detectChanges();
    this.splitArray = selectedData?.changesColumns?.split(',');
    this.educationInformationLists = this.educationInformationLists?.filter(item => item !== event.data);
    this.loadTableData();
    this.changeLength = this.educationInformationLists?.length;
    this.trackControlChanges();
  }

  trackControlChanges() {
    // Loop through all controls in the form
    Object.keys(this.educationInformationFrom.controls).forEach(controlName => {
      this.educationInformationFrom.get(controlName)?.statusChanges.subscribe(status => {
        if (this.educationInformationFrom.get(controlName)?.dirty) {
          if (!this.changes) {
            this.changes = []; // Initialize if null or undefined
          }
          this.changes.push(controlName);
        }
      });
    });
  }

  onSubmit() {
    this.saveEducationInformation();
  }

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  protected readonly STATUS = STATUS;
}
