import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {ExperienceInformation, ExperienceList, STATUS} from '../model';
import {DatePipe} from '@angular/common';
import {CheckIsValueChangedComponent} from '../check-is-value-changed/check-is-value-changed.component';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'ngx-experience-information',
  templateUrl: './experience-information.component.html',
  styleUrls: ['./experience-information.component.scss'],
})
export class ExperienceInformationComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }
  @Output() experienceInformationEmitter = new EventEmitter<any>();
  experienceInformationFrom: FormGroup | any;
  experience: ExperienceList = new ExperienceList;
  experienceList: ExperienceList[] = [];
  experienceInformation: ExperienceInformation = new ExperienceInformation();
  source: any;
  user: any;
  userRole: string = '';
  employeeId: number;
  changes: any[] = [];
  startLength: number = 0;
  changeLength: number = 0;
  splitArray: string[] = [];
  status: any;
  approvalPermission: string[] = [];
  maxDate: Date;
  isAdmin: boolean = false;
  totalExperience: string = '';
  constructor(private authService: AuthenticationService,
              private alertService: AlertService,
              private route: ActivatedRoute,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService,
              private cdr: ChangeDetectorRef) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.employeeId = +this.route.snapshot.paramMap.get('employeeId');
    // or subscribe to params if the component can be reused within the route
    this.route.paramMap.subscribe(params => {
      this.employeeId = +params.get('employeeId');
    });
    this.maxDate = new Date();
    this.userRole = this.authService.getRole();
    this.approvalPermission = this.authService.getApprovalPermission();
    this.prepareForm();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')
      && this.employeeId !== 0) {
      // this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getExperienceInformation();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getExperienceInformation();
    }
    this.trackControlChanges();
    this.experienceInformationFrom.valueChanges.subscribe((values) => {
      const startDate = values.joiningDate ? new Date(values.joiningDate) : null;
      const endDate = values.departureDate ? new Date(values.departureDate) : null;
      const isCurrent = values.isCurrent;
      if (startDate && endDate) {
        const duration = this.calculateDuration(startDate, endDate);
        this.experienceInformationFrom.patchValue({totalDuration: `${duration.years} Years, ${duration.months} Months, ${duration.days} Days`}, {emitEvent: false});
      } else {
        if (isCurrent) {
          this.experienceInformationFrom.patchValue({totalDuration: 'Currently working.'}, {emitEvent: false});
        } else
          this.experienceInformationFrom.patchValue({totalDuration: ''}, {emitEvent: false});
      }
    });

  }

  sendObjectToParent() {
    this.experienceInformationEmitter.emit(this.experienceInformation);
  }

  getExperienceInformation() {
    this.employeeRequestService.getExperienceInformation(this.employeeId).subscribe(data => {
      this.experienceInformation = data.replyMessage;
      this.source = data.replyMessage?.experienceList;
      this.experienceList = data.replyMessage?.experienceList;
      this.startLength = this.experienceList?.length;
      this.experienceList.map(x => {
        this.status = x.approveStatus;
      });
      this.calculateTotalExperience();
      this.sendObjectToParent();
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
  }

  onSubmit() {
    this.saveExperienceInformation();
  }

  saveExperienceInformation() {
    this.experienceInformation.employeeId = this.user.id;
    this.experienceInformation.approveStatus = this.status;
    this.experienceInformation.experienceList = this.experienceList;
    this.employeeRequestService.saveExperienceInformation(this.experienceInformation).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.getExperienceInformation();
        this.switchTab(3);
      } else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });


  }

  approveExperienceInformation() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.experienceInformation.employeeId = this.employeeId;
      this.experienceInformation.approveStatus = this.status;
      this.experienceInformation.experienceList = this.experienceList;
      this.employeeRequestService.approveExperienceInformation(this.experienceInformation).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getExperienceInformation();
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
    this.experienceInformationFrom = this.formBuilder.group({
      totalDuration: ['', Validators.required],
      address: ['', Validators.required],
      responsibilities: ['', Validators.required],
      departureDate: [''],
      isCurrent: [false],
      designation: ['', Validators.required],
      department: ['', Validators.required],
      joiningDate: ['', Validators.required],
      organizationName: ['', Validators.required],
    });
  }

  add() {
    const formData = this.experienceInformationFrom.value;
    if (formData.organizationName !== null && formData.totalDuration !== null) {
      const datePipe = new DatePipe('en-US');
      const joiningDate = datePipe.transform(formData.joiningDate, 'yyyy-MM-dd');
      const departureDate = datePipe.transform(formData?.departureDate, 'yyyy-MM-dd');
      this.experience.designation = formData.designation;
      this.experience.responsibilities = formData.responsibilities;
      this.experience.address = formData.address;
      this.experience.departureDate = departureDate;
      this.experience.isCurrent = formData.isCurrent;
      this.experience.joiningDate = joiningDate;
      this.experience.totalDuration = formData.totalDuration;
      this.experience.organizationName = formData.organizationName;
      this.experience.department = formData.department;
      this.experience.approveStatus = STATUS.PENDING;
      this.status = this.experience.approveStatus;
      this.experience.changesColumns = [...new Set(this.changes)]?.toString();
      this.experienceList.push({...this.experience});
      this.source = this.experienceList;
      this.changeLength = this.experienceList?.length;
      this.calculateTotalExperience();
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
    this.experienceInformationFrom.patchValue({
      responsibilities: selectedData.responsibilities,
      address: selectedData.address,
      totalDuration: selectedData.totalDuration,
      departureDate: selectedData.departureDate,
      joiningDate: selectedData.joiningDate,
      designation: selectedData.designation,
      department: selectedData.department,
      organizationName: selectedData.organizationName,
      isCurrent: selectedData.isCurrent,
    }, {emitEvent: false});
    this.cdr.detectChanges();
    this.splitArray = selectedData?.changesColumns?.split(',');
    this.experienceList = this.experienceList?.filter(item => item !== event.data);
    this.loadTableData();
    this.changeLength = this.experienceList?.length;
    this.trackControlChanges();
  }

  trackControlChanges() {
    // Loop through all controls in the form
    Object.keys(this.experienceInformationFrom.controls).forEach(controlName => {
      this.experienceInformationFrom.get(controlName)?.statusChanges.subscribe(status => {
        if (this.experienceInformationFrom.get(controlName)?.dirty) {
          if (!this.changes) {
            this.changes = []; // Initialize if null or undefined
          }
          this.changes.push(controlName);
        }
      });
    });
  }

  loadTableData() {
    this.source = this.experienceList?.map(control => control);
  }

  resetForm() {
    this.experienceInformationFrom.reset();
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
      organizationName: {
        title: 'Organization Name',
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
      responsibilities: {
        title: 'Responsibilities',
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
      address: {
        title: 'Address',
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
      joiningDate: {
        title: 'Joining Date',
        type: 'custom',
        filter: false,
        sort: true,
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
      departureDate: {
        title: 'Departure Date',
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
      isCurrent: {
        title: 'Currently Working',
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
      totalDuration: {
        title: 'Total Duration',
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
        this.experienceList = this.experienceList?.filter(item => item !== event.data);
        event.confirm.resolve();
        this.calculateTotalExperience();
        this.loadTableData();
      } else {
        event.confirm.reject();
      }
    });
  }

  calculateDuration(startDate: Date, endDate: Date) {
    let years = endDate.getFullYear() - startDate.getFullYear();
    let months = endDate.getMonth() - startDate.getMonth();
    let days = endDate.getDate() - startDate.getDate();

    if (days < 0) {
      months--;
      const previousMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 0);
      days += previousMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    return {years, months, days};
  }

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  calculateTotalExperience(): void {
    if (!this.experienceList || this.experienceList.length === 0) {
      this.totalExperience = '';
      return;
    }

    let totalYears = 0;
    let totalMonths = 0;
    let totalDays = 0;

    this.experienceList.forEach(exp => {
      if (exp.joiningDate) {
        const startDate = new Date(exp.joiningDate);
        let endDate: Date;

        if (exp.isCurrent) {
          endDate = new Date(); // Current date
        } else if (exp.departureDate) {
          endDate = new Date(exp.departureDate);
        } else {
          return; // Skip if no end date and not current
        }

        const duration = this.calculateDuration(startDate, endDate);
        totalYears += duration.years;
        totalMonths += duration.months;
        totalDays += duration.days;
      }
    });

    // Normalize the totals (convert days to months, months to years)
    totalMonths += Math.floor(totalDays / 30);
    totalDays = totalDays % 30;
    totalYears += Math.floor(totalMonths / 12);
    totalMonths = totalMonths % 12;

    this.totalExperience = `${totalYears} Years, ${totalMonths} Months, ${totalDays} Days`;
  }

  protected readonly STATUS = STATUS;
}
