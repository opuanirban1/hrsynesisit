import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ReferralService } from '../../../services/module-based-services/referral.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Referral } from './referral.model';

@Component({
  selector: 'ngx-referral-list',
  templateUrl: './referral-list.component.html',
  styleUrls: ['./referral-list.component.scss']
})
export class ReferralListComponent implements OnInit {
  referrals: Referral[] = [];
  user: any;
  isHR = false;
  showDetailsModal = false;
  showStatusModal = false;
  showConfirmModal = false;
  selectedReferral: Referral | null = null;
  newStatus = '';
  hrRemarks = '';

  constructor(
    private referralService: ReferralService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private router: Router
  ) {
    this.user = this.authService.getUser();
    // Check role case-insensitively
    const role = this.authService.getRole() || '';
    const r = role.toUpperCase();
    this.isHR = r === 'HR' || r === 'ADMIN' || r === 'SUPER_ADMIN' || 
                r.includes('HR') || r.includes('ADMIN');
  }

  ngOnInit(): void {
    this.loadReferrals();
  }

  loadReferrals() {
    this.referralService.listReferrals().subscribe({
      next: (res) => {
        console.log('listReferrals response:', res);
        this.referrals = res.replyMessage || [];
      },
      error: (err) => {
        console.error('listReferrals error:', err);
        this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to load referrals');
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-warning';
      case 'SHORTLISTED': return 'badge-success';
      case 'REJECTED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  viewDetails(referral: Referral) {
    this.selectedReferral = referral;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedReferral = null;
  }

  openUpdateStatus(referral: Referral) {
    this.selectedReferral = referral;
    this.newStatus = referral.status;
    this.hrRemarks = referral.remarks || '';
    this.showStatusModal = true;
  }

  closeStatusModal() {
    this.showStatusModal = false;
    this.selectedReferral = null;
  }

  openConfirmModal() {
    if (this.selectedReferral && this.newStatus) {
      this.showConfirmModal = true;
    }
  }

  closeConfirmModal() {
    this.showConfirmModal = false;
  }

  confirmUpdateStatus() {
    if (this.selectedReferral && this.newStatus) {
      this.referralService.updateReferralStatus(this.selectedReferral.id, this.newStatus, this.hrRemarks).subscribe({
        next: (res) => {
          this.alertService.showSuccessAlertMessage('Status updated successfully');
          this.closeConfirmModal();
          this.closeStatusModal();
          this.loadReferrals();
        },
        error: (err) => {
          this.alertService.showErrorAlert('Failed to update status');
        }
      });
    }
  }

  navigateToNewReferral() {
    this.router.navigate(['/pages/self-service/referral/save']);
  }
}

