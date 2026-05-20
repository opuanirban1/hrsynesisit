import {Component, OnInit, ChangeDetectorRef} from '@angular/core';
import {Router} from '@angular/router';
import {Requisition, RequisitionStatus} from './requisition.model';
import {RequisitionService} from '../../../services/module-based-services/requisition.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

@Component({
  selector: 'ngx-requisition-list',
  templateUrl: './requisition-list.component.html',
  styleUrls: ['./requisition-list.component.scss']
})
export class RequisitionListComponent implements OnInit {
  requisitions: Requisition[] = [];
  filterStatus: RequisitionStatus | null | 'ALL' = null;
  isHod = false;
  isHr = false;
  isLoaded = false;
  private isInitialLoad = true;
  RequisitionStatus = RequisitionStatus; 
  statusOptions = Object.values(RequisitionStatus);
  hrStatusOptions = Object.values(RequisitionStatus).filter(
    status => status !== 'PENDING' && status !== 'HOD_APPROVED'
  );
  selectedRequisition: Requisition | null = null;
  reason = '';
  showReasonModal = false;
  showDetailsModal = false;
  showConfirmModal = false;
  showStatusConfirmModal = false;
  approveTarget: { id: number, role: 'HOD' | 'HR', approve: boolean } | null = null;
  tempNotes = '';
  selectedStatus: RequisitionStatus | null = null;
  pendingStatusUpdate: { id: number, status: RequisitionStatus } | null = null;

  constructor(private requisitionService: RequisitionService,
              private alertService: AlertService,
              private router: Router,
              private cdr: ChangeDetectorRef) {
    (pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
  }

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.isLoaded = false; // Reset before loading
    // For "ALL" option, don't pass status filter to API
    const statusFilter = this.filterStatus === 'ALL' ? undefined : (this.filterStatus || undefined);
    const loader = this.requisitionService.list(statusFilter);
    loader.subscribe({
      next: (res) => {
        const payload = res.replyMessage || res;
        const data = payload.applications ? payload : {applications: payload};
        let requisitions = data.applications || [];
        
        const wasHod = this.isHod;
        this.isHod = data.isHOD !== undefined ? data.isHOD : this.isHod;
        this.isHr = data.isHR !== undefined ? data.isHR : this.isHr;
        
        // Set default filter for HOD on first load
        if (this.isInitialLoad && this.isHod && !wasHod && this.filterStatus === null) {
          this.isInitialLoad = false;
          this.filterStatus = RequisitionStatus.PENDING;
          this.load();
          return;
        }
        
        this.isInitialLoad = false;
        
        // Filter for HR when "Ongoing" is selected (null), but not when "ALL" is selected
        if (this.isHr && this.filterStatus === null) {
          requisitions = requisitions.filter(req => 
            req.status !== RequisitionStatus.HR_APPROVED && 
            req.status !== RequisitionStatus.REJECTED &&
            req.status !== RequisitionStatus.REQUISITION_CLOSED &&
            req.status !== RequisitionStatus.POSITION_FILLED
          );
        }
        
        // Sort in descending order
        requisitions = requisitions.sort((a, b) => {
          if (a.id && b.id) {
            return (b.id || 0) - (a.id || 0);
          }
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }
          return 0;
        });
        
        this.requisitions = requisitions;
        
        // Set loaded flag after a small delay to force re-render
        setTimeout(() => {
          this.isLoaded = true;
          this.cdr.detectChanges();
        }, 0);
      },
      error: (err) => {
        this.isLoaded = true;
        this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to load requisitions');
      }
    });
  }

  get allOptionLabel(): string {
    return this.isHr ? 'Ongoing' : 'All';
  }

  setStatusFilter(status: RequisitionStatus | null | 'ALL') {
    this.filterStatus = status;
    this.load();
  }

  private setBodyOverflow(hidden: boolean): void {
    document.body.style.overflow = hidden ? 'hidden' : '';
  }

  openApprove(id: number, role: 'HOD' | 'HR', approve: boolean) {
    this.approveTarget = {id, role, approve};
    this.showConfirmModal = true;
    this.setBodyOverflow(true);
  }

  confirmAction() {
    this.showConfirmModal = false;
    if (!this.approveTarget) {
      this.setBodyOverflow(false);
      return;
    }
    if (!this.approveTarget.approve) {
      this.showReasonModal = true;
    } else {
      this.handleApproval('');
    }
  }

  cancelConfirm() {
    this.showConfirmModal = false;
    this.approveTarget = null;
    this.setBodyOverflow(false);
  }

  cancelReason() {
    this.showReasonModal = false;
    this.approveTarget = null;
    this.reason = '';
    this.setBodyOverflow(false);
  }

  handleApproval(reason: string) {
    if (!this.approveTarget) {
      this.setBodyOverflow(false);
      return;
    }
    const target = this.approveTarget;
    const done = () => {
      this.showReasonModal = false;
      this.showConfirmModal = false;
      this.reason = '';
      this.approveTarget = null;
      this.setBodyOverflow(false);
      this.closeDetailsModal();
      this.load();
    };
    
    this.requisitionService.update(target.id, { 
      approve: target.approve, 
      reason: reason 
    }).subscribe({
      next: (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage || 'Status updated successfully');
        done();
      },
      error: (err) => this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to update status')
    });
  }

  updateStatus(id: number, status: RequisitionStatus) {
    if (!status || !id) {
      return;
    }
    
    if (status === RequisitionStatus.REJECTED) {
      this.pendingStatusUpdate = { id, status };
      this.showStatusConfirmModal = true;
      this.setBodyOverflow(true);
      return;
    }
    
    this.performStatusUpdate(id, status);
  }

  confirmStatusUpdate() {
    if (!this.pendingStatusUpdate) {
      return;
    }
    this.showStatusConfirmModal = false;
    this.performStatusUpdate(this.pendingStatusUpdate.id, this.pendingStatusUpdate.status);
    this.pendingStatusUpdate = null;
    this.setBodyOverflow(false);
  }

  cancelStatusUpdate() {
    this.showStatusConfirmModal = false;
    this.pendingStatusUpdate = null;
    this.setBodyOverflow(false);
  }

  performStatusUpdate(id: number, status: RequisitionStatus) {
    this.requisitionService.update(id, { status: status }).subscribe({
      next: (res) => {
        this.alertService.showSuccessAlertMessage(res.replyMessage || 'Status updated successfully');
        if (this.selectedRequisition) {
          this.selectedRequisition.status = status;
          this.selectedStatus = status;
        }
        this.load();
      },
      error: (err) => {
        this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to update status');
        this.setBodyOverflow(false);
      }
    });
  }

  viewDetails(requisition: Requisition) {
    this.selectedRequisition = requisition;
    this.tempNotes = requisition.notes || '';
    this.selectedStatus = requisition.status || null;
    this.showDetailsModal = true;
    this.setBodyOverflow(true);
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedRequisition = null;
    this.tempNotes = '';
    this.selectedStatus = null;
    this.setBodyOverflow(false);
  }

  saveNotes() {
    if (!this.selectedRequisition) return;
    
    this.requisitionService.update(this.selectedRequisition.id, { 
      notes: this.tempNotes 
    }).subscribe({
      next: (res) => {
        this.alertService.showSuccessAlertMessage('Notes saved successfully');
        if (this.selectedRequisition) {
          this.selectedRequisition.notes = this.tempNotes;
        }
        this.load();
      },
      error: (err) => {
        this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to save notes');
      }
    });
  }

  formatStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      'PENDING': 'Pending',
      'HOD_APPROVED': 'HOD Approved',
      'HR_APPROVED': 'HR Approved',
      'POSITION_CREATED': 'Position Created',
      'JOB_POSTING_PUBLISHED': 'Job Posting Published',
      'RECRUITMENT_IN_PROGRESS': 'Recruitment in Progress',
      'OFFER_EXTENDED': 'Offer Extended',
      'POSITION_FILLED': 'Position Filled',
      'REQUISITION_CLOSED': 'Requisition Closed',
      'REJECTED': 'Rejected'
    };
    return statusMap[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClassMap: { [key: string]: string } = {
      'PENDING': 'badge-warning',
      'HOD_APPROVED': 'badge-info',
      'HR_APPROVED': 'badge-success',
      'POSITION_CREATED': 'badge-primary',
      'JOB_POSTING_PUBLISHED': 'badge-primary',
      'RECRUITMENT_IN_PROGRESS': 'badge-primary',
      'OFFER_EXTENDED': 'badge-purple',
      'POSITION_FILLED': 'badge-secondary',
      'REQUISITION_CLOSED': 'badge-dark',
      'REJECTED': 'badge-danger'
    };
    return statusClassMap[status] || 'badge-info';
  }

  navigateToNewRequisition() {
    this.router.navigate(['/pages/self-service/requisition/save']);
  }

  downloadPDF() {
    if (!this.selectedRequisition) return;

    const req = this.selectedRequisition;
    const docDefinition: any = {
      pageSize: 'A4',
      pageMargins: [40, 60, 40, 60],
      content: [
        // Header
        {
          text: 'REQUISITION APPLICATION',
          style: 'header',
          alignment: 'center',
          margin: [0, 0, 0, 20]
        },
        {
          columns: [
            { text: `Requisition ID: ${req.id}`, style: 'subheader' },
            { text: `Status: ${this.formatStatus(req.status)}`, style: 'subheader', alignment: 'right' }
          ],
          margin: [0, 0, 0, 20]
        },
        
        // Requester Information
        { text: 'REQUESTER INFORMATION', style: 'sectionHeader' },
        {
          style: 'tableStyle',
          table: {
            widths: ['30%', '70%'],
            body: [
              ['Name:', req.createdByName || 'N/A'],
              ['Employee ID:', req.createdByEmployeeId || 'N/A'],
              ['Designation:', req.createdByDesignation || 'N/A'],
              ['Submitted On:', new Date(req.createdAt).toLocaleString()]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 5, 0, 20]
        },

        // Position Details
        { text: 'POSITION DETAILS', style: 'sectionHeader' },
        {
          style: 'tableStyle',
          table: {
            widths: ['30%', '70%'],
            body: [
              ['Position:', req.designation],
              ['Department:', req.department],
              ['Employee Type:', req.employeeType],
              ['Project:', req.project],
              ['Required Positions:', `${req.requiredPosition} ${req.requiredPosition === 1 ? 'person' : 'people'}`],
              ['Required Joining Date:', req.requiredJoiningDate ? new Date(req.requiredJoiningDate).toLocaleDateString() : 'N/A'],
              ['Replacement Name:', req.replacementName || 'N/A']
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 5, 0, 20]
        },

        // Requirements
        { text: 'REQUIREMENTS', style: 'sectionHeader' },
        {
          style: 'tableStyle',
          table: {
            widths: ['30%', '70%'],
            body: [
              ['Educational Qualifications:', req.educationalQualifications],
              ['Years of Experience:', `${req.yearsOfExperience} ${req.yearsOfExperience === 1 ? 'year' : 'years'}`],
              ['Skills:', req.skills],
              ['Certifications:', req.certifications]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 5, 0, 20]
        },

        // Job Description
        { text: 'JOB DESCRIPTION', style: 'sectionHeader' },
        {
          text: req.jobDescription,
          style: 'content',
          margin: [0, 5, 0, 20]
        }
      ],
      styles: {
        header: {
          fontSize: 18,
          bold: true,
          color: '#222b45'
        },
        subheader: {
          fontSize: 12,
          bold: true,
          color: '#222b45'
        },
        sectionHeader: {
          fontSize: 14,
          bold: true,
          color: '#222b45',
          margin: [0, 10, 0, 5],
          decoration: 'underline'
        },
        tableStyle: {
          fontSize: 10,
          color: '#444'
        },
        content: {
          fontSize: 10,
          color: '#444',
          lineHeight: 1.5
        }
      }
    };

    // Add rejection reason if rejected
    if (req.reasonForRejection) {
      docDefinition.content.push(
        { text: 'REJECTION REASON', style: 'sectionHeader', color: '#dc3545' },
        {
          text: req.reasonForRejection,
          style: 'content',
          color: '#dc3545',
          margin: [0, 5, 0, 20]
        }
      );
    }

    // Add notes if present
    if (req.notes) {
      docDefinition.content.push(
        { text: 'NOTES', style: 'sectionHeader' },
        {
          text: req.notes,
          style: 'content',
          margin: [0, 5, 0, 20]
        }
      );
    }

    // Generate PDF
    const fileName = `Requisition_${req.id}_${new Date().getTime()}.pdf`;
    pdfMake.createPdf(docDefinition).download(fileName);
    this.alertService.showSuccessAlertMessage('PDF downloaded successfully');
  }
}
