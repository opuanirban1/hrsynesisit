import { Component, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { LeaveService } from '../../../services/module-based-services/leave.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ApiService } from '../../../services/shared-services/api.service';
import { ApiUrlService } from '../../../services/shared-services/api-url.service';
import { HttpParams } from '@angular/common/http';
import * as XLSX from 'xlsx';
import { LeaveApproveRequest } from '../../leave/leave.model';
import {NoticeService} from '../../../services/module-based-services/notice.service';
import {FileService} from '../../../services/shared-services/file.service';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';

@Component({
  selector: 'ngx-personal-application-new-ui',
  templateUrl: './personal-application-new-ui.component.html',
  styleUrls: ['./personal-application-new-ui.component.scss']
})
export class PersonalApplicationNewUiComponent implements OnInit {
  isModalOpen = false;


  leaveHistory: any[] = [];
  leaveTypes: any[] = [];
  user: any = null;

  saveLeaveRequestFrom: FormGroup | any;

  selectedLeaveType: string;
  leaveTypesAndBalance: any[] = [];
  noOfDay: number = 0;
  base64String: any;
  selectedFile: any;
  serviceUrl: string;
  leaveInformation: any;
  allowedFileTypes = ['application/pdf', 'image/jpeg', 'image/png'];

  othetLeveHiddenDiv: boolean = true;
  visible: boolean = false;
  visibleLeveDurationDiv: boolean = false;
  visibleCheck1: boolean = true;

  leaveSpendData: any = {};
  currentYear: number = new Date().getFullYear();
  previousYear: number = new Date().getFullYear() - 1;
  totalApprovedLeaveDays: number = 0;

  isRemarksModalOpen: boolean = false;
  selectedRemarks: string = '';

  isAlternativeModalOpen = false;
  isEarnedModalOpen = false;
  isLWPModalOpen = false;
  alternativeLeaveDetails: any[] = [];
  earnedLeaveDetails: any[] = [];
  lwpLeaveDetails: any[] = [];

  maritalStatus: string | null = null;
  gender: string | null = null;
  joiningDate: string | null = null;

  // Holds the list of leave types filtered by employee eligibility
  filteredLeaveTypesAndBalance: any[] = [];
  // Leave types for modal selection (includes pilgrimage leave)
  modalLeaveTypesAndBalance: any[] = [];

  // for view
  safeDocumentUrl: SafeResourceUrl | null = null;
  showDocument: boolean = false;
  selectedDocumentType: string | null = null;
  isBlobUrl: boolean = false; // Flag to track if the current URL is a blob URL
  isLoading: boolean = false; // Flag to track if a document is being loaded

  constructor(
    private formBuilder: FormBuilder,
    private leaveService: LeaveService,
    private alertService: AlertService,
    private auth: AuthenticationService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private noticeService: NoticeService,
    private fileService: FileService,
    private sanitizer: DomSanitizer
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = this.auth.getUser();
  }

  ngOnInit(): void {
    this.prepareForm();
    this.getEmployeeBasicInfo();
    this.getLeaveType();
    this.getLeaveTypeBalanceByEmployeeId();
    this.getLeaveBalanceByEmployeeId();
    this.getLeaveHistory();
    this.getLeaveSpend(this.user.id);
  }
  getEmployeeBasicInfo() {
    const params = new HttpParams().set('employeeId', this.user.id);
    const apiUrl = this.serviceUrl + '/employee-by-id';

    this.apiService.get(apiUrl, params).subscribe(
      (response) => {
        // Extract from nested replyMessage
        const employee = response?.replyMessage || response;
        this.gender = employee?.gender ?? null;
        this.maritalStatus = employee?.maritalStatus ?? null;
        this.joiningDate = employee?.joiningDate ?? null;

        // Attempt to apply eligibility filter only when both employee info and balances are ready
        this.applyEligibilityIfReady();
      },
      (error) => {
        console.error('Employee info error:', error);
        this.alertService.showErrorAlert('Failed to fetch employee info');
      }
    );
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

  openAlternativeDetailsModal() {
    const employeeId = this.user.id;
    this.getAlternativeLeaveDetails(employeeId);
    this.isAlternativeModalOpen = true;
  }

  closeEarnedModal() {
    this.isEarnedModalOpen = false;
  }
  getTotalLeaveCount(): number {
    if (!this.earnedLeaveDetails || this.earnedLeaveDetails.length === 0) {
      return 0;
    }
    return this.earnedLeaveDetails.reduce((sum, detail) => sum + detail.leaveCount, 0);
  }
  openEarnedDetailsModal() {
    const employeeId = this.user.id;
    this.getEarnedLeaveDetails(employeeId);
    this.isEarnedModalOpen = true;
  }
  closeAlternativeModal() {
    this.isAlternativeModalOpen = false;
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
  prepareForm() {
    this.saveLeaveRequestFrom = this.formBuilder.group({
      id: [null],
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

    this.saveLeaveRequestFrom.get('leaveType').valueChanges.subscribe(value => {
      this.saveLeaveRequestFrom.get('file').updateValueAndValidity();
    });
  }

  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.saveLeaveRequestFrom.reset();
    this.visibleLeveDurationDiv = false;
    this.selectedLeaveType = null;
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
        console.error('Error fetching leave types:', error);
      },
    );
  }

  getLeaveTypeBalanceByEmployeeId() {
    this.leaveService.getLeaveTypeBalanceByEmployeeId(this.user.id).subscribe(
      (values) => {
        this.leaveTypesAndBalance = values
          .map(leave => ({
            ...leave,
            leaveSpent: leave.leaveSpent || 0,
            leaveBalance: leave.leaveType === 'Without Pay' ? (leave.leaveBalance ?? 0) : leave.leaveBalance
          }));
        // If we already have spend data, update it
        if (Object.keys(this.leaveSpendData).length > 0) {
          this.updateLeaveTypesWithSpentData();
        }
        // Attempt to apply eligibility filter only when both employee info and balances are ready
        this.applyEligibilityIfReady();
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  getLeaveBalanceByEmployeeId() {
    this.leaveService.getLeaveBalanceByEmployeeId(this.user.id).subscribe(
      (values) => {
        this.leaveInformation = values;
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  getLeaveHistory() {
    this.leaveService.getLeaveHistoryById(this.user.id).subscribe(
      (res) => {
        this.leaveHistory = res.map(x => {
          let leaveType = '';
          this.leaveTypes.forEach(value => {
            if (value.id === x.leaveTypeId) {
              leaveType = value.leaveType;
            }
          });
          return {
            id: x.id,
            applicableFrom: x.applicableFrom,
            applicableTo: x.applicableTo,
            noOfDays: x.noOfDays,
            leaveType: leaveType || 'Unknown',
            remarks: x.remarks || '',
            status: x.status?.charAt(0).toUpperCase() + x.status?.slice(1) || '',
            showActions: false,
            isCancelled: x.isCancelled,
            employeeId: x.employeeId,
          };
        });
        this.calculateTotalApprovedLeaveDays();
      },
      (error) => {
        console.error('Error fetching leave history:', error);
        this.alertService.showErrorAlert('Failed to fetch leave history');
      },
    );
  }

  calculateTotalApprovedLeaveDays() {
    this.totalApprovedLeaveDays = this.leaveHistory
      .filter(leave => leave.status === 'Approved')
      .reduce((total, leave) => total + leave.noOfDays, 0);
  }

  updateDays(ev) {
    const date1 = this.saveLeaveRequestFrom.get('applicableFrom').value;
    const date2 = this.saveLeaveRequestFrom.get('applicableTo').value;
    const start = new Date(date1);
    const end = new Date(date2);
    if (date1 !== null && date1 !== '' && date2 !== null && date2 !== '') {
      const diffTime = Math.abs(end.getTime() - start.getTime());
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
  }

  checkInvalidType(leaveType: number, days: number) {
    switch (leaveType) {
      case 1:
        if (days > this.leaveInformation.casualLeave) return false;
        break;
      case 2:
        if (days > this.leaveInformation.sickLeave) return false;
        break;
      case 3:
        if (days > this.leaveInformation.maternalLeave) return false;
        break;
      case 4:
        if (days > this.leaveInformation.paternalLeave) return false;
        break;
      case 6:
        if (days > this.leaveInformation.earnedLeave) return false;
        break;
      case 7:
        if (days > this.leaveInformation.alternativeLeave) return false;
        break;
    }
    return true;
  }

  onSubmit() {
    const form: FormGroup = this.saveLeaveRequestFrom;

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

    const leaveApplication = {
      employeeId: form.value.employeeId,
      employeeName: form.value.employeeName,
      leaveTypeId: form.value.leaveType,
      applicableFrom: new Date(form.value.applicableFrom),
      applicableTo: new Date(form.value.applicableTo),
      noOfDays: form.value.noOfDays,
      casualLeaveType: form.value.casualLeaveType,
      casualLeaveHalfTime: form.value.casualLeaveHalfTime,
      casualLeaveDate: form.value.casualLeaveDate,
      file: form.value.file,
      fileType: form.value.fileType,
      fileName: form.value.fileName,
      remarks: form.value.remarks,
    };

    if (form.value.id) {
      // Update existing leave application
      this.leaveService.updateLeaveApplication(form.value.id, leaveApplication).subscribe(
        (value) => {
          this.alertService.showSuccessAlertMessage(value.replyMessage);
          this.closeModal();
          this.getLeaveHistory();
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    } else {
      // Submit new leave application
      this.leaveService.submitLeaveApplication(form.value).subscribe(
        (value) => {
          this.alertService.showSuccessAlertMessage(value.replyMessage);
          this.closeModal();
          this.getLeaveHistory();
        },
        (error) => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        },
      );
    }
  }

  conditionalFileValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (this.saveLeaveRequestFrom && this.saveLeaveRequestFrom.get('leaveType')?.value === 2
        && this.saveLeaveRequestFrom.get('noOfDays')?.value >= 4 && !control.value) {
        return {required: true};
      }
      return null;
    };
  }

  showAttachment(): boolean {
    const leaveType = this.saveLeaveRequestFrom.get('leaveType').value;
    const noOfDay = this.noOfDay;
    return (leaveType === 2 && noOfDay > 0) || leaveType === 3 || leaveType === 4;
  }

  onFileSelected(event: Event) {
    const fileInput = event.target as HTMLInputElement;
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];

      if (!this.allowedFileTypes.includes(this.selectedFile.type)) {
        this.alertService.showErrorAlert('Only PDF and image files are allowed!');
        fileInput.value = '';
        this.saveLeaveRequestFrom.patchValue({file: null});
        return;
      }

      if (this.selectedFile) {
        const reader = new FileReader();
        reader.onload = () => {
          this.base64String = reader.result?.toString() || null;
          this.saveLeaveRequestFrom.patchValue({
            fileName: this.selectedFile?.name,
            fileType: this.selectedFile?.type,
            file: this.base64String,
          });
        };
        reader.readAsDataURL(this.selectedFile);
      }
    }
  }

  onclick() {
    this.othetLeveHiddenDiv = !this.othetLeveHiddenDiv;
    this.visible = !this.visible;
    this.visibleCheck1 = !this.visibleCheck1;
  }

  getTotalAvailableLeaves(): number {
    return this.leaveTypesAndBalance
      .filter(leave => ['Casual', 'Sick'].includes(leave.leaveType))
      .reduce((total, leave) => total + (leave.leaveBalance || 0), 0);
  }

  getLeaveSpend(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);
    this.apiService
      .get(this.serviceUrl + '/employee-leave-spend', params)
      .subscribe((res) => {
        this.leaveSpendData = {
          alternativeLeave: res.replyMessage?.alternativeLeave ?? 0,
          earnedLeave: res.replyMessage?.earnedLeave ?? 0,
          casualLeave: res.replyMessage?.casualLeave ?? 0,
          sickLeave: res.replyMessage?.sickLeave ?? 0,
          maternalLeave: res.replyMessage?.maternalLeave ?? 0,
          paternalLeave: res.replyMessage?.paternalLeave ?? 0,
          matrimonialLeave: res.replyMessage?.matrimonialLeave ?? 0,
          pilgrimageLeave: res.replyMessage?.pilgrimageLeave ?? 0
        };
        // Update leave types with spent data
        this.updateLeaveTypesWithSpentData();
      });
  }

  updateLeaveTypesWithSpentData() {
    this.leaveTypesAndBalance = this.leaveTypesAndBalance.map(leave => {
      const spentKey = this.getSpentDataKey(leave.leaveType);
      return {
        ...leave,
        leaveSpent: this.leaveSpendData[spentKey] || 0
      };
    });
    // Ensure filtered list stays in sync when spend data updates, but only once ready
    this.applyEligibilityIfReady();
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
      // Special handling for pilgrimage leave
      /*if (type === 'pilgrimage') {
        const spent = leave?.leaveSpent ?? 0;
        // Show 15 when available (not used), 0 when used
        return spent === 0 ? '15' : '0';
      }*/

      /*if (type === 'pilgrimage') {
        const spent = leave?.leaveSpent ?? 0;
        // Show 15 when available (not used), 0 when used
        return spent === 0 ? '15' : '0';
      }*/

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

  // Backend handles all filtering based on gender and marital status
  // Frontend only needs to sort the results
  private applyLeaveTypeEligibilityFilter() {
    if (!this.leaveTypesAndBalance || this.leaveTypesAndBalance.length === 0) {
      this.filteredLeaveTypesAndBalance = [];
      this.modalLeaveTypesAndBalance = [];
      return;
    }

    const sortLeaveTypes = (leaves: any[]) => {
      return [...leaves].sort((a, b) => {
        const aIsWithoutPay = (a.leaveType || '').toLowerCase() === 'without pay';
        const bIsWithoutPay = (b.leaveType || '').toLowerCase() === 'without pay';
        if (aIsWithoutPay === bIsWithoutPay) return 0;
        return aIsWithoutPay ? 1 : -1;
      });
    };

    // Filter pilgrimage leave for modal only if it hasn't been used (spent === 0)
    this.modalLeaveTypesAndBalance = sortLeaveTypes(
      this.leaveTypesAndBalance.filter(lt => {
        const type = (lt.leaveType || '').toLowerCase();
        /*if (type === 'pilgrimage') {
          const spent = lt.leaveSpent ?? 0;
          return spent === 0;
        }*/
        return true;
      })
    );

    this.filteredLeaveTypesAndBalance = sortLeaveTypes(this.leaveTypesAndBalance);
  }


  private applyEligibilityIfReady() {
    // Backend handles filtering, we only need balances to be ready
    const hasBalances = Array.isArray(this.leaveTypesAndBalance) && this.leaveTypesAndBalance.length > 0;

    if (hasBalances) {
      this.applyLeaveTypeEligibilityFilter();
    } else {
      this.filteredLeaveTypesAndBalance = this.leaveTypesAndBalance ? [...this.leaveTypesAndBalance] : [];
    }
  }

  private getSpentDataKey(leaveType: string): string {
    const typeMap = {
      'Casual': 'casualLeave',
      'Sick': 'sickLeave',
      'Earned': 'earnedLeave',
      'Alternative': 'alternativeLeave',
      'Paternity': 'paternalLeave',
      'Matrimonial': 'matrimonialLeave',
      'Pilgrimage': 'pilgrimageLeave'
    };
    return typeMap[leaveType] || '';
  }

  downloadAsExcel() {
    const data = this.leaveHistory.map(leave => ({
      'Applicable From': leave.applicableFrom,
      'Applicable To': leave.applicableTo,
      'No of Days': leave.noOfDays,
      'Leave Type': leave.leaveType,
      'Remarks': leave.remarks,
      'Status': leave.status
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leave History');

    // Generate & save the file
    XLSX.writeFile(wb, `Leave_History_${this.currentYear}.xlsx`);
  }

  toggleActions(leave: any) {
    // Close all other dropdowns
    this.leaveHistory.forEach(l => {
      if (l !== leave) {
        l.showActions = false;
      }
    });
    // Toggle the clicked dropdown
    leave.showActions = !leave.showActions;
  }

  editLeave(leave: any) {
    this.leaveService.getLeaveApplicationById(leave.id).subscribe(
      (response) => {
        // Open the modal
        this.isModalOpen = true;

        // Find and select the leave type
        const leaveType = this.leaveTypesAndBalance.find(lt => lt.id === response.leaveTypeId);
        if (leaveType) {
          this.selectLeaveType(leaveType);
        }

        // Set form values including the id
        this.saveLeaveRequestFrom.patchValue({
          id: response.id,
          employeeId: response.employeeId,
          employeeName: response.employeeName,
          leaveType: response.leaveTypeId,
          applicableFrom: response.applicableFrom,
          applicableTo: response.applicableTo,
          remarks: response.remarks || '',
          noOfDays: response.noOfDays,
          file: response.file || '',
          fileType: response.fileType || '',
        });

        // Update the noOfDay variable used in the template
        this.noOfDay = response.noOfDays;

        // Close the actions dropdown
        leave.showActions = false;
      },
      (error) => {
        this.alertService.showErrorAlert('Failed to fetch leave details');
        console.error('Error fetching leave details:', error);
      }
    );
  }

  CancelLeave(leave: any) {
    const leaveApproveRequest = new LeaveApproveRequest();
    leaveApproveRequest.leaveApplicationId = leave.id;
    leaveApproveRequest.status = 0;
    leaveApproveRequest.employeeId = Number(this.user.id);

    this.leaveService.leaveCancel(leaveApproveRequest).subscribe(
      (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage);
        this.getLeaveHistory();
        leave.showActions = false;
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      }
    );
  }

  // Add this to close dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!event.target) return;

    const clickedElement = event.target as HTMLElement;
    if (!clickedElement.closest('.dropdown-container')) {
      this.leaveHistory.forEach(leave => {
        leave.showActions = false;
      });
    }
  }

  openRemarksModal(remarks: string) {
    this.selectedRemarks = remarks;
    this.isRemarksModalOpen = true;
  }

  closeRemarksModal() {
    this.isRemarksModalOpen = false;
    this.selectedRemarks = '';
  }


  // do not change anything in this function
  viewDoc(employeeId: number, leaveId: number) {
    // Clean up any existing document viewer
    this.closeDocumentViewer();

    // Show loading indicator
    this.isLoading = true;

    this.noticeService.getSickLeaveAttachment(employeeId, leaveId).subscribe(
      (value) => {
        if (value?.replyMessage) {
          const fileName = value.replyMessage.fileName;
          const fileContent = value.replyMessage.file;
          const fileExtension = value.replyMessage.extension;

          // Set document type for iframe
          this.selectedDocumentType = fileExtension;

          // Create document URL for iframe
          // this.documentUrl = this.fileService.getDocumentUrl(fileContent, fileExtension);
          this.safeDocumentUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fileName);
          this.showDocument = true;
          // Show the document


          // Hide loading indicator
          this.isLoading = false;

          // Show success message
          const alert = this.alertService.showSuccessAlertMessage(`Document loaded successfully`);
          window.setTimeout(() => {
            this.alertService.hideAlert();
          }, 3000);
        }
      },
      (error) => {
        // Hide loading indicator
        this.isLoading = false;

        this.alertService.showErrorAlert(
          "Error occurred while getting Notice for: ");
      });
  }
  closeDocumentViewer() {
    // If the current URL is a blob URL, revoke it to free up memory

    // Reset document display state
    this.showDocument = false;
    this.isBlobUrl = false;
    this.isLoading = false;
  }

  onRightClickOverlay(event: MouseEvent) {
    // Prevent the default context menu from appearing
    event.preventDefault();
    return false;
  }

  /**
   * Finds the leave type ID for "Without Pay" leave
   * @returns The ID of the "Without Pay" leave type, or null if not found
   */
  private getWithoutPayLeaveTypeId(): number | null {
    if (!this.leaveTypes || this.leaveTypes.length === 0) {
      return null;
    }
    const withoutPayType = this.leaveTypes.find(
      (lt) => (lt.leaveType || '').toLowerCase() === 'without pay'
    );
    return withoutPayType ? withoutPayType.id : null;
  }

  /**
   * Extracts Leave Without Pay (LWP) details from the already-loaded leave history
   * This approach avoids authorization issues by using data already successfully fetched
   */
  getLWPDetails(employeeId: number) {
    const withoutPayLeaveTypeId = this.getWithoutPayLeaveTypeId();
    if (!withoutPayLeaveTypeId) {
      this.alertService.showErrorAlert('Unable to find Without Pay leave type');
      this.lwpLeaveDetails = [];
      return;
    }

    // Filter the existing leaveHistory for "Without Pay" leave type
    // First, ensure leaveHistory is loaded by checking if it has data
    if (!this.leaveHistory || this.leaveHistory.length === 0) {
      // If leave history isn't loaded yet, fetch it first
      this.leaveService.getLeaveHistoryById(employeeId).subscribe(
        (res) => {
          // Process and filter for LWP
          this.processLWPFromHistory(res, withoutPayLeaveTypeId);
        },
        (error) => {
          console.error('Error fetching leave history for LWP:', error);
          this.alertService.showErrorAlert('Error fetching Leave Without Pay details');
          this.lwpLeaveDetails = [];
        }
      );
    } else {
      // Use already loaded leave history
      this.processLWPFromLeaveHistory(withoutPayLeaveTypeId);
    }
  }

  /**
   * Processes leave history response to extract LWP details
   */
  private processLWPFromHistory(res: any[], withoutPayLeaveTypeId: number) {
    // Map the response to match leaveHistory format first
    const mappedHistory = res.map(x => {
      let leaveType = '';
      this.leaveTypes.forEach(value => {
        if (value.id === x.leaveTypeId) {
          leaveType = value.leaveType;
        }
      });
      return {
        id: x.id,
        leaveTypeId: x.leaveTypeId,
        applicableFrom: x.applicableFrom,
        applicableTo: x.applicableTo,
        noOfDays: x.noOfDays,
        leaveType: leaveType || 'Unknown',
        remarks: x.remarks || '',
        status: x.status?.charAt(0).toUpperCase() + x.status?.slice(1) || '',
      };
    });

    // Filter for Without Pay leave type and Approved status, then sort descending by date
    this.lwpLeaveDetails = mappedHistory
      .filter(leave => leave.leaveTypeId === withoutPayLeaveTypeId && leave.status === 'Approved')
      .sort((a, b) => {
        // Sort by applicableFrom date in descending order (newest first)
        const dateA = new Date(a.applicableFrom).getTime();
        const dateB = new Date(b.applicableFrom).getTime();
        return dateB - dateA;
      })
      .map(leave => ({
        id: leave.id,
        applicableFrom: leave.applicableFrom,
        applicableTo: leave.applicableTo,
        noOfDays: leave.noOfDays || 0,
        status: leave.status,
        remarks: leave.remarks || '',
      }));
  }

  /**
   * Processes already-loaded leaveHistory to extract LWP details
   */
  private processLWPFromLeaveHistory(withoutPayLeaveTypeId: number) {
    // Find the leave type name for "Without Pay" to filter
    const withoutPayType = this.leaveTypes.find(
      (lt) => (lt.leaveType || '').toLowerCase() === 'without pay'
    );

    if (!withoutPayType) {
      this.lwpLeaveDetails = [];
      return;
    }

    // Filter leaveHistory for "Without Pay" leave type and Approved status, then sort descending by date
    this.lwpLeaveDetails = this.leaveHistory
      .filter(leave => leave.leaveType === withoutPayType.leaveType && leave.status === 'Approved')
      .sort((a, b) => {
        // Sort by applicableFrom date in descending order (newest first)
        const dateA = new Date(a.applicableFrom).getTime();
        const dateB = new Date(b.applicableFrom).getTime();
        return dateB - dateA;
      })
      .map(leave => ({
        id: leave.id,
        applicableFrom: leave.applicableFrom,
        applicableTo: leave.applicableTo,
        noOfDays: leave.noOfDays || 0,
        status: leave.status,
        remarks: leave.remarks || '',
      }));
  }

  /**
   * Opens the Leave Without Pay details modal
   */
  openLWPDetailsModal() {
    // Ensure leave types are loaded
    if (!this.leaveTypes || this.leaveTypes.length === 0) {
      this.alertService.showErrorAlert('Please wait while leave types are being loaded');
      return;
    }

    const employeeId = this.user.id;
    this.getLWPDetails(employeeId);
    this.isLWPModalOpen = true;
  }

  /**
   * Closes the Leave Without Pay details modal
   */
  closeLWPModal() {
    this.isLWPModalOpen = false;
  }

  /**
   * Computes the total number of Leave Without Pay days
   * @returns Total LWP days across all records
   */
  getTotalLWPDays(): number {
    if (!this.lwpLeaveDetails || this.lwpLeaveDetails.length === 0) {
      return 0;
    }
    return this.lwpLeaveDetails.reduce((sum, detail) => sum + (detail.noOfDays || 0), 0);
  }

  /**
   * Gets the total number of Leave Without Pay requests
   * @returns Total number of LWP leave applications
   */
  getTotalLWPRequests(): number {
    return this.lwpLeaveDetails ? this.lwpLeaveDetails.length : 0;
  }
}
