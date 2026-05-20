import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {LeaveApproveRequest} from '../../leave/leave.model';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';
import {LeaveCountService} from '../../../services/shared-services/leave-count.service';
import {NoticeService} from '../../../services/module-based-services/notice.service';
import {FileService} from '../../../services/shared-services/file.service';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';

enum Status {
  pending = 0,
  approved = 1,
  rejected = 2,
}

@Component({
  selector: 'app-leave-requests-new-ui',
  templateUrl: './leave-requests-new-ui.component.html',
  styleUrls: ['./leave-requests-new-ui.component.scss']
})
export class LeaveRequestsNewUiComponent implements OnInit {
  isModalOpen = false;
  isModalOpenLeaveBalance = false;
  serviceUrl: string;
  data: any[] = [];
  leaveTypes: any[] = [];
  userRole: string = null;
  user: any = null;
  status: boolean;
  leaveStatus: string = 'pending';
  rowData: any;
  leaveApproveRequest: any = {};
  rejectionReason: string = '';
  selectedItems: any[] = [];
  leaveTypesAndBalance: any[] = [];
  othetLeveHiddenDiv: boolean = true;
  visible: boolean = false;
  visibleCheck1: boolean = true;
  mainLeaveTypes: any[] = [];
  otherLeaveTypes: any[] = [];
  searchText: string = '';
  filteredData: any[] = [];
  isRemarksModalOpen: boolean = false;
  selectedRemarks: string = '';
  showActions: boolean = false;
  isMyTeam: boolean = false;

  // for view
  showDocument: boolean = false;
  selectedDocumentType: string | null = null;
  isLoading: boolean = false; // Flag to track if a document is being loaded
  safeDocumentUrl: SafeResourceUrl | null = null;
  attachmentsChecked: Set<number> = new Set(); // Track which leave applications we've checked for attachments
  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private noticeService: NoticeService,
    private fileService: FileService,
    private service: LeaveService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private leaveCountService: LeaveCountService,
    private sanitizer: DomSanitizer
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = authService.getUser();
    this.userRole = authService.getRole();
  }

  statusOption: { value: string, viewValue: string }[] = [
    {value: 'pending', viewValue: 'Pending'},
    {value: 'approved', viewValue: 'Approved'},
    {value: 'rejected', viewValue: 'Rejected'},
    {value: null, viewValue: 'select All'},
  ];

  ngOnInit(): void {
    this.getLeaveTypes();
    this.getLeaveTypeBalanceByEmployeeId();
  }

  // Update leave count after approval/rejection actions
  updateLeaveRequestCount() {
    if (this.user?.id) {
      const params = new HttpParams()
        .set('employeeId', this.user.id);
      this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_LEAVE_APPLICATION_COUNT, params).subscribe(
        (res) => {
          this.leaveCountService.updateLeaveCount(res);
        });
    }
  }

  getLeaveTypes() {
    this.service.getLeaveType()
      .subscribe(
        (res) => {
          this.leaveTypes = res;
          this.getAllApplicationsBySupervisor();
        },
        (error) => {
          this.alertService.showSuccessAlertMessage('Error occurred while getting leave type');
        },
      );
  }

  searchByStatus(option: { value: string; viewValue: string }) {
    this.getAllApplicationsBySupervisor();
    // Reset attachment checks when status changes
    this.attachmentsChecked.clear();
  }

  getAllApplicationsBySupervisor() {
    this.service.getLeaveApplicationsBySupervisor(this.user?.id, this.leaveStatus, this.isMyTeam).subscribe(
      (res) => {
        if (res) {
          this.status = true;
          this.data = res.map(x => {
            let leaveType = '';
            this.leaveTypes.forEach(value => {
              if (value.id === x.leaveTypeId) {
                leaveType = value.leaveType;
              }
            });
            return {
              id: x.id,
              employeeId: x.employeeId,
              employeeName: x.employeeName,
              applicableFrom: x.applicableFrom,
              applicableTo: x.applicableTo,
              noOfDays: x.noOfDays === 0 ? 0.5 : x.noOfDays,
              leaveTypeId: leaveType ? leaveType : null,
              status: x.status?.charAt(0).toUpperCase() + x.status?.slice(1),
              createdAt: x.createdAt,
              isCancelled: x.isCancelled,
              approvedByName: (x.approvedByName || x.rejectedByName),
              updatedAt: x.updatedAt,
              remarks: x.remarks,
              showActions: false,
              hasAttachment: x.hasAttachment || false,
            };
          });
          this.filteredData = this.data;
          // Check for attachments for sick leave applications
          this.checkAttachmentsForSickLeaves();
        }
      },
      (error) => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting leave application');
      },
    );
  }

  // Check for attachments for all sick leave applications
  checkAttachmentsForSickLeaves() {
    const sickLeaveApplications = this.data.filter(item => item.leaveTypeId === 'Sick');
    sickLeaveApplications.forEach(item => {
      // Only check if we haven't already checked this application
      if (!this.attachmentsChecked.has(item.id)) {
        this.noticeService.getSickLeaveAttachment(item.employeeId, item.id).subscribe(
          (value) => {
            if (value?.replyMessage) {
              // Attachment exists, update the item
              const dataItem = this.data.find(d => d.id === item.id);
              const filteredItem = this.filteredData.find(d => d.id === item.id);
              if (dataItem) {
                dataItem.hasAttachment = true;
              }
              if (filteredItem) {
                filteredItem.hasAttachment = true;
              }
            }
            this.attachmentsChecked.add(item.id);
          },
          (error) => {
            // No attachment or error, mark as checked
            this.attachmentsChecked.add(item.id);
          }
        );
      }
    });
  }

  openModal(item?: any) {
    if (item) {
      this.rowData = item;
    } else if (this.selectedItems.length === 0) {
      this.alertService.showSuccessAlertMessage('Please select at least one leave request');
      return;
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.rejectionReason = '';
    this.rowData = null;
  }

  openModalLeaveBalance(item: any) {
    this.rowData = item;
    this.isModalOpenLeaveBalance = true;
    this.getLeaveTypeBalanceByEmployeeId();
  }

  closeModalLeaveBalance() {
    this.isModalOpenLeaveBalance = false;
  }

  approve() {
    if (this.rowData) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = Status.approved;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.leaveApproveRequest.reasonForRejection = 'Approved';
      this.service.leaveApprove(this.leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Successfully approved application.');
          this.closeModalLeaveBalance();
          this.getAllApplicationsBySupervisor();
          this.updateLeaveRequestCount(); // Update count after approval
        },
        (error) => {
          this.alertService.showSuccessAlertMessage('Unable to approve application');
        },
      );
    }
  }

  cancel() {
    if (this.rowData) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = null;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.service.leaveCancel(this.leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage);
          this.getAllApplicationsBySupervisor();
          this.updateLeaveRequestCount(); // Update count after cancellation
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    }
  }

  reject() {
    if (this.rowData && this.rejectionReason.trim()) {
      this.leaveApproveRequest.leaveApplicationId = this.rowData.id;
      this.leaveApproveRequest.status = Status.rejected;
      this.leaveApproveRequest.employeeId = this.rowData.employeeId;
      this.leaveApproveRequest.reasonForRejection = this.rejectionReason;

      this.service.leaveApprove(this.leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Successfully rejected application.');
          this.closeModal();
          this.getAllApplicationsBySupervisor();
          this.updateLeaveRequestCount(); // Update count after rejection
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    } else {
      this.alertService.showSuccessAlertMessage('Please provide a rejection reason.');
    }
  }

  toggleSelection(item: any) {
    const index = this.selectedItems.findIndex(x => x.id === item.id);
    if (index === -1) {
      this.selectedItems.push(item);
    } else {
      this.selectedItems.splice(index, 1);
    }
  }

  isSelected(item: any): boolean {
    return this.selectedItems.findIndex(x => x.id === item.id) !== -1;
  }

  getLeaveTypeBalanceByEmployeeId() {
    if (this.rowData) {
      this.service.getLeaveTypeBalanceByEmployeeId(this.rowData.employeeId).subscribe(
        (values) => {
          const filteredLeaves = values.filter(leave => leave.leaveType !== 'Without Pay');

          // Separate leave types - Alternative now in main section
          this.mainLeaveTypes = filteredLeaves
            .filter(leave => !['Paternity', 'Matrimonial', 'Pilgrimage'].includes(leave.leaveType))
            .map(leave => ({
              ...leave,
              leaveSpent: 0
            }));

          this.otherLeaveTypes = filteredLeaves
            .filter(leave => ['Paternity', 'Matrimonial', 'Pilgrimage'].includes(leave.leaveType))
            .map(leave => ({
              ...leave,
              leaveSpent: 0
            }));
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        },
      );
    }
  }

  onclick() {
    this.othetLeveHiddenDiv = !this.othetLeveHiddenDiv;
    this.visible = !this.visible;
    this.visibleCheck1 = !this.visibleCheck1;
  }

  filterData() {
    if (!this.searchText) {
      this.filteredData = this.data;
    } else {
      this.filteredData = this.data.filter(item =>
        item.employeeName.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
  }

  isAllSelected(): boolean {
    const pendingItems = this.filteredData.filter(item => item.status === 'Pending');
    return pendingItems.length > 0 && pendingItems.every(item => this.isSelected(item));
  }

  toggleSelectAll() {
    const pendingItems = this.filteredData.filter(item => item.status === 'Pending');
    if (this.isAllSelected()) {
      this.selectedItems = [];
    } else {
      this.selectedItems = [...pendingItems];
    }
  }

  openBulkRejectModal() {
    this.openModal();
  }

  bulkReject() {
    if (this.rejectionReason.trim()) {
      const leaveApproveRequest = {
        leaveApplicationIds: this.selectedItems.map(item => item.id).join(','),
        status: Status.rejected,
        reasonForRejection: this.rejectionReason
      };

      this.service.leaveApproveBulk(leaveApproveRequest).subscribe(
        (res) => {
          this.alertService.showSuccessAlertMessage('Successfully rejected selected applications.');
          this.closeModal();
          this.selectedItems = [];
          this.getAllApplicationsBySupervisor();
          this.updateLeaveRequestCount(); // Update count after bulk rejection
        },
        (error) => {
          this.alertService.showSuccessAlertMessage(error.error.replyMessage);
        }
      );
    } else {
      this.alertService.showSuccessAlertMessage('Please provide a rejection reason.');
    }
  }

  bulkApprove() {
    if (this.selectedItems.length === 0) {
      this.alertService.showSuccessAlertMessage('Please select at least one leave request');
      return;
    }

    const leaveApproveRequest = {
      leaveApplicationIds: this.selectedItems.map(item => item.id).join(','),
      status: Status.approved,
      reasonForRejection: 'Approved'
    };

    this.service.leaveApproveBulk(leaveApproveRequest).subscribe(
      (res) => {
        if (res.insufficientBalance?.length > 0) {
          let message = 'Insufficient Balance For:\n';
          res.insufficientBalance.forEach(item => {
            message += `${item.employeeName}: requested: ${item.requestedDays}, available: ${item.availableBalance} ${item.leaveType}\n`;
          });
          this.alertService.showBulkApprovalMessage(message);
        } else {
          this.alertService.showSuccessAlertMessage('Applications approved.');
        }
        this.selectedItems = [];
        this.getAllApplicationsBySupervisor();
        this.updateLeaveRequestCount(); // Update count after bulk approval
      },
      (error) => {
        this.alertService.showSuccessAlertMessage(error.error.replyMessage);
      }
    );
  }

  openRemarksModal(remarks: string) {
    this.selectedRemarks = remarks;
    this.isRemarksModalOpen = true;
  }

  closeRemarksModal() {
    this.isRemarksModalOpen = false;
    this.selectedRemarks = '';
  }

  toggleActions(leave: any) {
    // Close all other dropdowns
    this.filteredData.forEach(l => {
      if (l !== leave) {
        l.showActions = false;
      }
    });
    // Toggle the clicked dropdown
    leave.showActions = !leave.showActions;
  }

  // editLeave(leave: any) {
  //   this.service.getLeaveApplicationById(leave.id).subscribe(
  //     (response) => {
  //       // Open the modal
  //       this.isModalOpen = true;
  //
  //       // Find and select the leave type
  //       const leaveType = this.leaveTypesAndBalance.find(lt => lt.id === response.leaveTypeId);
  //       if (leaveType) {
  //         this.selectLeaveType(leaveType);
  //       }
  //
  //       // Set form values including the id
  //       this.saveLeaveRequestFrom.patchValue({
  //         id: response.id,
  //         employeeId: response.employeeId,
  //         employeeName: response.employeeName,
  //         leaveType: response.leaveTypeId,
  //         applicableFrom: response.applicableFrom,
  //         applicableTo: response.applicableTo,
  //         remarks: response.remarks || '',
  //         noOfDays: response.noOfDays,
  //         file: response.file || '',
  //         fileType: response.fileType || '',
  //       });
  //
  //       // Update the noOfDay variable used in the template
  //       this.noOfDay = response.noOfDays;
  //
  //       // Close the actions dropdown
  //       leave.showActions = false;
  //     },
  //     (error) => {
  //       this.alertService.showErrorAlert('Failed to fetch leave details');
  //       console.error('Error fetching leave details:', error);
  //     }
  //   );
  // }

  CancelLeave(leave: any) {
    const leaveApproveRequest = new LeaveApproveRequest();
    leaveApproveRequest.leaveApplicationId = leave.id;
    leaveApproveRequest.status = 0;
    leaveApproveRequest.employeeId = Number(this.user.id);

    this.service.leaveCancel(leaveApproveRequest).subscribe(
      (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage);
        this.getAllApplicationsBySupervisor();
        leave.showActions = false;
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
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

          // Hide loading indicator
          this.isLoading = false;

          // Show success message
          const alert = this.alertService.showSuccessAlertMessage(`Document loaded successfully`);
          window.setTimeout(() => {
            this.alertService.hideAlert();
          }, 3000);
        } else {
          // No attachment found
          this.isLoading = false;
          this.alertService.showErrorAlert('No attachment found for this leave application.');
        }
      },
      (error) => {
        // Hide loading indicator
        this.isLoading = false;

        this.alertService.showErrorAlert('No attachment found for this leave application.');
      });
  }
  closeDocumentViewer() {

    // Reset document display state
    this.showDocument = false;
  }

  onRightClickOverlay(event: MouseEvent) {
    // Prevent the default context menu from appearing
    event.preventDefault();
    return false;
  }
}
