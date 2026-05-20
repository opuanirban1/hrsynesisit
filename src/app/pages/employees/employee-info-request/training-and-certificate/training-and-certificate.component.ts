import {ChangeDetectorRef, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {STATUS, TRAINING_TYPE, TrainingAndCertificate, TrainingAndCertificateInfo} from '../model';
import {CheckIsValueChangedComponent} from '../check-is-value-changed/check-is-value-changed.component';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'ngx-training-and-certificate',
  templateUrl: './training-and-certificate.component.html',
  styleUrls: ['./training-and-certificate.component.scss'],
})
export class TrainingAndCertificateComponent implements OnInit {
  @Output() trainingInformationEmitter = new EventEmitter<any>();
  trainingAndCertificateFrom: FormGroup;
  trainingAndCertificate: TrainingAndCertificate = new TrainingAndCertificate();
  trainingAndCertificateList: TrainingAndCertificate[] = [];
  allRecords: TrainingAndCertificate[] = [];
  trainingAndCertificateInfo: TrainingAndCertificateInfo = new TrainingAndCertificateInfo();
  selectedType: string = '';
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
  isAdmin: boolean = false;
  hasNewRecords: boolean = false; // true only after user clicks ADD, resets on load/type-switch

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
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') && this.employeeId !== 0) {
      this.getTrainingAndCertificate();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getTrainingAndCertificate();
    }
    this.trackControlChanges();
  }

  sendObjectToParent() {
    this.trainingInformationEmitter.emit(this.trainingAndCertificateInfo);
  }

  // ── UNCHANGED: save / approve ─────────────────────────────────────────────

  onSubmit() {
    this.saveTrainingAndCertificate();
  }

  saveTrainingAndCertificate() {
    this.trainingAndCertificateInfo.employeeId = this.user.id;
    this.trainingAndCertificateInfo.approveStatus = this.status;
    this.trainingAndCertificateInfo.programType = this.selectedType;
    this.trainingAndCertificateInfo.certificateLists = this.trainingAndCertificateList;
    this.employeeRequestService.saveTrainingAndCertificate(this.trainingAndCertificateInfo).subscribe(data => {
      if (data.success) {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.getTrainingAndCertificate();
      } else {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
      }
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  approveTrainingAndCertificate() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.trainingAndCertificateInfo.employeeId = this.employeeId;
      this.trainingAndCertificateInfo.approveStatus = this.status;
      this.trainingAndCertificateInfo.programType = this.selectedType;
      this.trainingAndCertificateInfo.certificateLists = this.trainingAndCertificateList;
      this.employeeRequestService.approveTrainingAndCertificate(this.trainingAndCertificateInfo)
        .subscribe(data => {
          if (data.success) {
            this.alertService.showSuccessAlertMessage(data.replyMessage);
            this.getTrainingAndCertificate();
            this.sendObjectToParent();
          } else {
            this.alertService.showSuccessAlertMessage(data.replyMessage);
          }
        }, error => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        });
    } else {
      this.alertService.showErrorAlert('You do not have the permission to approve!');
    }
  }

  // ── get: stores all records, then filters by currently selected type ──────

  getTrainingAndCertificate() {
    this.employeeRequestService.getTrainingAndCertificate(this.employeeId).subscribe(data => {
      this.trainingAndCertificateInfo = data.replyMessage;
      this.allRecords = this.trainingAndCertificateInfo?.certificateLists ?? [];
      this.hasNewRecords = false;
      if (this.selectedType) {
        this.onTypeSelect(this.selectedType);
      }
      this.sendObjectToParent();
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  // ── type selection: rebuilds form + table settings ────────────────────────

  onTypeSelect(type: string) {
    this.selectedType = type;
    this.settings = this.buildSettings(type);
    this.trainingAndCertificateList = [];
    this.source = [];
    if (type === TRAINING_TYPE.OTHER) {
      // Legacy records — read-only (no form, delete disabled in settings)
      this.trainingAndCertificateList = this.allRecords.filter(x => !x.type || x.type === TRAINING_TYPE.OTHER);
    } else if (type) {
      this.trainingAndCertificateList = this.allRecords.filter(x => x.type === type);
    }
    this.source = [...this.trainingAndCertificateList];
    // Derive status from the first record (all records in a type share the same approval status)
    this.status = this.trainingAndCertificateList.length > 0
      ? this.trainingAndCertificateList[0].approveStatus
      : null;
    this.changeLength = this.trainingAndCertificateList.length;
    this.hasNewRecords = false;
    this.prepareForm();
    this.trackControlChanges();
  }

  // ── form: different controls per type ─────────────────────────────────────

  prepareForm() {
    if (this.selectedType === TRAINING_TYPE.CERTIFICATION) {
      this.trainingAndCertificateFrom = this.formBuilder.group({
        certificationName: ['', Validators.required],
        issuedBy:          ['', Validators.required],
        licenseNumber:     ['', Validators.required],
        issueDate:         ['', Validators.required],
        duration:          ['', Validators.required],
        expiryDate:        ['', Validators.required],
        remarks:           [''],
        attachmentLink:    ['', [Validators.required, Validators.pattern(
          /^https:\/\/(drive\.google\.com|onedrive\.live\.com|1drv\.ms)\/.+$/
        )]],
      });
    } else {
      // Training (also default for OTHER — but form is hidden for OTHER)
      this.trainingAndCertificateFrom = this.formBuilder.group({
        trainingTitle: ['', Validators.required],
        institute:     ['', Validators.required],
        startDate:     ['', Validators.required],
        duration:      ['', Validators.required],
        endDate:       ['', Validators.required],
        remarks:       [''],
      });
    }
  }

  // ── add: maps form controls → model fields based on type ──────────────────

  add() {
    if (!this.trainingAndCertificateFrom.valid) { return; }
    const formData = this.trainingAndCertificateFrom.value;
    const record   = new TrainingAndCertificate();
    record.type          = this.selectedType;
    record.approveStatus = STATUS.PENDING;
    record.changesColumns = [...new Set(this.changes)]?.toString();

    if (this.selectedType === TRAINING_TYPE.CERTIFICATION) {
      record.trainingTitle       = formData.certificationName; // reuse trainingTitle
      record.institute           = formData.issuedBy;          // reuse institute
      record.certificationNumber = formData.licenseNumber;     // reuse certificationNumber
      record.startDate           = formData.issueDate;         // issue date → startDate
      record.duration            = formData.duration;
      record.endDate             = formData.expiryDate;        // expiry date → endDate
      record.remarks             = formData.remarks;
      record.attachmentLink      = formData.attachmentLink;
    } else {
      record.trainingTitle = formData.trainingTitle;
      record.institute     = formData.institute;
      record.startDate     = formData.startDate;
      record.duration      = formData.duration;
      record.endDate       = formData.endDate;
      record.remarks       = formData.remarks;
    }

    this.status = record.approveStatus;
    this.trainingAndCertificateList.push({...record});
    this.hasNewRecords = true;
    this.changeLength = this.trainingAndCertificateList.length;
    this.resetForm();
    this.loadTableData();
  }

  // ── UNCHANGED: isThisChange ───────────────────────────────────────────────

  isThisChange(controlName: string): boolean {
    if (this.splitArray?.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

  // ── onRowSelect: patches correct controls based on type ───────────────────

  onRowSelect(event: any): void {
    this.changes = null;
    const selectedData = event.data;

    if (this.selectedType === TRAINING_TYPE.CERTIFICATION) {
      this.trainingAndCertificateFrom.patchValue({
        certificationName: selectedData.trainingTitle,
        issuedBy:          selectedData.institute,
        licenseNumber:     selectedData.certificationNumber,
        issueDate:         selectedData.startDate,   // stored as startDate
        duration:          selectedData.duration,
        expiryDate:        selectedData.endDate,     // stored as endDate
        remarks:           selectedData.remarks,
        attachmentLink:    selectedData.attachmentLink,
      }, {emitEvent: false});
    } else {
      this.trainingAndCertificateFrom.patchValue({
        trainingTitle: selectedData.trainingTitle,
        institute:     selectedData.institute,
        startDate:     selectedData.startDate,
        duration:      selectedData.duration,
        endDate:       selectedData.endDate,
        remarks:       selectedData.remarks,
      }, {emitEvent: false});
    }

    this.cdr.detectChanges();
    this.splitArray = selectedData?.changesColumns?.split(',');
    this.trainingAndCertificateList = this.trainingAndCertificateList?.filter(item => item !== event.data);
    this.loadTableData();
    this.changeLength = this.trainingAndCertificateList?.length;
    this.trackControlChanges();
  }

  // ── UNCHANGED: trackControlChanges, loadTableData, resetForm ─────────────

  trackControlChanges() {
    Object.keys(this.trainingAndCertificateFrom.controls).forEach(controlName => {
      this.trainingAndCertificateFrom.get(controlName)?.statusChanges.subscribe(_status => {
        if (this.trainingAndCertificateFrom.get(controlName)?.dirty) {
          if (!this.changes) {
            this.changes = [];
          }
          this.changes.push(controlName);
        }
      });
    });
  }

  loadTableData() {
    this.source = this.trainingAndCertificateList?.map(control => control);
  }

  resetForm() {
    this.trainingAndCertificateFrom.reset();
  }

  // ── buildSettings: different columns per type ─────────────────────────────

  private buildSettings(type: string): object {
    const col = (title: string) => ({
      title,
      type: 'custom',
      filter: false,
      sort: false,
      renderComponent: CheckIsValueChangedComponent,
      valuePrepareFunction: (cell: any, row: any, column: any) => ({cellValue: cell, column, rowData: row}),
    });

    const slCol = {
      title: 'SL NO',
      type: 'text',
      valuePrepareFunction: (_v: any, _r: any, cell: any) => cell.row.index + 1,
      filter: false,
    };

    const columns = type === TRAINING_TYPE.CERTIFICATION
      ? {
          index:               slCol,
          trainingTitle:       col('Certificate Name'),
          institute:           col('Issued By'),
          certificationNumber: col('Licence Number'),
          startDate:           col('Start Date'),
          endDate:             col('End Date'),
          duration:            col('Duration'),
          remarks:             col('Remarks'),
          attachmentLink:      col('Certificate Document Link'),
        }
      : {
          index:         slCol,
          trainingTitle: col('Training Title'),
          institute:     col('Training Institution'),
          startDate:     col('Start Date'),
          endDate:       col('End Date'),
          duration:      col('Duration'),
          remarks:       col('Remarks'),
        };

    return {
      columns,
      actions: {
        edit:     false,
        delete:   type !== TRAINING_TYPE.OTHER,
        add:      false,
        position: 'right',
      },
      delete: {
        deleteButtonContent: '<i class="fa fa-trash custom-delete"></i>',
        confirmDelete: true,
      },
      attr: {class: 'smart-table'},
    };
  }

  settings: object = this.buildSettings('');

  // ── UNCHANGED: onDeleteConfirm, getStatusPastTense ────────────────────────

  onDeleteConfirm(event: { data: TrainingAndCertificate; confirm: { resolve: () => void; reject: () => void } }): void {
    this.alertService.showWarningAlert(null).then(result => {
      if (result.isConfirmed) {
        this.trainingAndCertificateList = this.trainingAndCertificateList?.filter(item => item !== event.data);
        event.confirm.resolve();
        this.loadTableData();
      } else {
        event.confirm.reject();
      }
    });
  }

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  protected readonly STATUS = STATUS;
  readonly TRAINING_TYPE = TRAINING_TYPE;
}
