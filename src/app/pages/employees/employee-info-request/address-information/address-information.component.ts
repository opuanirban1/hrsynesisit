import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Address, AddressInfo, STATUS} from '../model';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {CheckIsValueChangedComponent} from '../check-is-value-changed/check-is-value-changed.component';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'ngx-address-information',
  templateUrl: './address-information.component.html',
  styleUrls: ['./address-information.component.scss'],
})
export class AddressInformationComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }

  @Output() addressInformationEmitter = new EventEmitter<any>();
  addressInformationFrom: FormGroup | any;
  address: Address = new Address;
  addressList: Address[] = [];
  source: any;
  addressInfo: AddressInfo = new AddressInfo();
  user: any;
  userRole: string = '';
  employeeId: number;
  changes: any[] = [];
  startLength: number = 0;
  changeLength: number = 0;
  splitArray: string[] = [];
  isChangesColumns: boolean = false;
  status: any;
  approvalPermission: string[] = [];
  isAdmin: boolean = false;
  addressType: string [] = [];

  constructor(private authService: AuthenticationService,
              private route: ActivatedRoute,
              private alertService: AlertService,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService,
              private cdr: ChangeDetectorRef) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.employeeId = +this.route.snapshot.paramMap.get('employeeId');
    this.route.paramMap.subscribe(params => {
      this.employeeId = +params.get('employeeId');
    });
    this.userRole = this.authService.getRole();
    this.approvalPermission = this.authService.getApprovalPermission();
    this.prepareForm();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')
      && this.employeeId !== 0) {
      this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getAddressInformation();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getAddressInformation();
    }
    this.trackControlChanges();
  }

  sendObjectToParent() {
    this.addressInformationEmitter.emit(this.addressInfo);
  }

  onSubmit() {
    this.saveAddressInformation();
  }

  saveAddressInformation() {
    this.addressInfo.employeeId = this.user.id;
    this.addressInfo.approveStatus = this.status;
    this.addressInfo.addressList = this.addressList;
    this.employeeRequestService.saveAddressInformation(this.addressInfo).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.getAddressInformation();
        this.addressType = null;
        this.switchTab(2);
      } else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });

  }

  onRowSelect(event): void {
    this.changes = null;
    const selectedData = event.data;
    this.addressInformationFrom.patchValue({
      address: selectedData.address,
      roadBlockHouse: selectedData.roadBlockHouse,
      postCode: selectedData.postCode,
      thana: selectedData.thana,
      district: selectedData.district,
      type: selectedData.type,
    }, {emitEvent: false});
    this.cdr.detectChanges();
    this.splitArray = selectedData?.changesColumns?.split(',');
    this.addressList = this.addressList?.filter(item => item !== event.data);
    this.loadTableData();
    this.changeLength = this.addressList?.length;
    this.trackControlChanges();
  }

  isThisChange(controlName: string): boolean {
    if (this.splitArray?.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

  trackControlChanges() {
    // Loop through all controls in the form
    Object.keys(this.addressInformationFrom.controls).forEach(controlName => {
      this.addressInformationFrom.get(controlName)?.statusChanges.subscribe(status => {
        if (this.addressInformationFrom.get(controlName)?.dirty) {
          if (!this.changes) {
            this.changes = []; // Initialize if null or undefined
          }
          this.changes.push(controlName);
        }
      });
    });
  }

  approveAddressInformation() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.addressInfo.employeeId = this.employeeId;
      this.addressInfo.approveStatus = this.status;
      this.addressInfo.addressList = this.addressList;
      this.employeeRequestService.approveAddressInformation(this.addressInfo).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getAddressInformation();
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
    this.addressInformationFrom = this.formBuilder.group({
      type: ['', Validators.required],
      district: ['', Validators.required],
      thana: ['', Validators.required],
      postCode: ['', Validators.required],
      roadBlockHouse: [''],
      address: ['', Validators.required],
    });
  }

  add() {
    const formData = this.addressInformationFrom.value;
    if (formData.type !== null && formData.address !== null && !this.isContendType(formData.type)) {
      this.address.district = formData.district;
      this.address.postCode = formData.postCode;
      this.address.address = formData.address;
      this.address.thana = formData.thana;
      this.address.type = formData.type;
      this.address.roadBlockHouse = formData.roadBlockHouse;
      this.address.approveStatus = STATUS.PENDING;
      this.status = this.address.approveStatus;
      this.addressType.push({...formData.type});
      this.address.changesColumns = [...new Set(this.changes)]?.toString();
      this.isChangesColumns = this.address.changesColumns === null || this.address.changesColumns === '';

      this.addressList.push({...this.address});
      this.source = this.addressList;

      this.changeLength = this.addressList?.length;
      this.resetForm();
      this.loadTableData();
    } else {
      this.alertService.showErrorAlert('This type is already added!');
    }
  }

  isContendType(type: string) {
    return this.addressList.some(data => {
      if (data.type === type) {
        return true; // This will "break" and return true
      }
      return false;
    });
  }

  loadTableData() {
    this.source = this.addressList.map(control => control); // Map form values to table data
  }

  resetForm() {
    this.addressInformationFrom.reset();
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
      type: {
        title: 'Address Type',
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
      district: {
        title: 'District',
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
      thana: {
        title: 'Thana',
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
      postCode: {
        title: 'Post Code',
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
        title: 'City/Village',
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
      roadBlockHouse: {
        title: 'Road/Block/House',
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

  onDeleteConfirm(event: any): void {
    this.alertService.showWarningAlert(null).then(result => {
      if (result.isConfirmed) {
        this.addressList = this.addressList?.filter(item => item !== event.data);
        event.confirm.resolve();
        this.loadTableData();
        this.changeLength = this.addressList?.length;
      } else {
        event.confirm.reject();
      }
    });
  }

  getAddressInformation() {
    this.employeeRequestService.getAddressInformation(this.employeeId).subscribe(data => {
      this.addressInfo = data.replyMessage;
      this.source = this.addressInfo?.addressList;
      this.addressList = this.addressInfo?.addressList;
      this.startLength = this.addressList?.length;
      this.addressList.map(x => {
        this.status = x.approveStatus;
      });
      this.sendObjectToParent();
      // this.addressList.map(x => {
      //   if (this.isChangesColumns === false)
      //     this.isChangesColumns = x.changesColumns !== null || x.changesColumns !== '';
      // });
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
  }

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  protected readonly STATUS = STATUS;
}
