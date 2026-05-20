import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {BankInfo, STATUS} from '../model';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'ngx-bank-info',
  templateUrl: './bank-info.component.html',
  styleUrls: ['./bank-info.component.scss'],
})
export class BankInfoComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }
  @Output() bankInformationEmitter = new EventEmitter<any>();
  bankInformationFrom: FormGroup;
  bankInfo: BankInfo = new BankInfo();
  user: any;
  userRole: any;
  employeeId: number;
  splitArray: string[] = [];
  changes: any[] = [];
  isDisabled: boolean = true;
  status: any;
  approvalPermission: string[] = [];
  isAdmin: boolean = false;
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
      && this.employeeId !== 0)  {
      // this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getBankInfo();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getBankInfo();
    }
    this.trackControlChanges();
  }

  sendObjectToParent() {
    this.bankInformationEmitter.emit(this.bankInfo);
  }

  onSubmit() {
    this.saveBankInfo();
  }

  saveBankInfo() {
    this.bankInfo.employeeId = this.user.id;
    const formData = this.bankInformationFrom.value;
    this.bankInfo.bankName = formData.bankName;
    this.bankInfo.branchName = formData.branchName;
    this.bankInfo.accountNumber = formData.accountNumber;
    this.bankInfo.routingNumber = formData.routingNumber;
    this.bankInfo.accountName = formData.accountName;
    this.bankInfo.approveStatus = STATUS.PENDING;
    this.status = this.bankInfo.approveStatus;
    this.bankInfo.changesColumns = [...new Set(this.changes)]?.toString();
    this.employeeRequestService.saveBank(this.bankInfo).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.getBankInfo();
        this.switchTab(7);
      } else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });


  }

  approveBankInfo() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      const formData = this.bankInformationFrom.value;
      this.bankInfo = formData;
      this.bankInfo.employeeId = this.employeeId;
      this.bankInfo.approveStatus = this.status;
      this.bankInfo.changesColumns = [...new Set(this.changes)]?.toString();
      this.employeeRequestService.approveBank(this.bankInfo).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getBankInfo();
        } else
          this.alertService.showSuccessAlertMessage(data.replyMessage);
      }, error => {
        this.alertService.showErrorAlert(error.error?.replyMessage);
      });
    } else {
      this.alertService.showErrorAlert('You do not have the permission to approve!');
    }

  }

  getBankInfo() {
    this.employeeRequestService.getBank(this.employeeId).subscribe(data => {
      this.bankInfo = data.replyMessage;
      this.bankInformationFrom.patchValue({
        bankName: data.replyMessage?.bankName,
        accountNumber: data.replyMessage?.accountNumber,
        branchName: data.replyMessage?.branchName,
        routingNumber: data.replyMessage?.routingNumber,
        accountName: data.replyMessage?.accountName,
      });
      this.status = data.replyMessage?.approveStatus;
      this.cdr.detectChanges();
      this.cdr.detectChanges();
      this.sendObjectToParent();
      if (this.bankInfo?.changesColumns !== '') {
        this.splitArray = Array.from(new Set(this.bankInfo?.changesColumns?.split(',')));
        this.changes.push(this.splitArray);
      }
      // this.splitArray = this.bankInfo?.changesColumns?.split(',');
      // this.changes.push(this.splitArray);
    }, error => {
      this.alertService.showErrorAlert(error.error?.replyMessage);
    });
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
    Object.keys(this.bankInformationFrom.controls).forEach(controlName => {
      // Subscribe to valueChanges of each control
      // this.basicEmployeeForm.get(controlName)?.valueChanges.subscribe(value => {
      //   console.log(`Control ${controlName} changed to:`, value);
      // });
      this.bankInformationFrom.get(controlName)?.statusChanges.subscribe(status => {
        if (this.bankInformationFrom.get(controlName)?.dirty) {
          this.changes.push(controlName);
          if (this.bankInformationFrom.valid && this.changes?.length !== 0) {
            this.isDisabled = false;
          }
        }
      });
    });
  }

  prepareForm() {
    this.bankInformationFrom = this.formBuilder.group({
      routingNumber: ['', Validators.required],
      accountNumber: ['', Validators.required],
      branchName: ['', Validators.required],
      bankName: ['', Validators.required],
      accountName: ['', Validators.required],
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
