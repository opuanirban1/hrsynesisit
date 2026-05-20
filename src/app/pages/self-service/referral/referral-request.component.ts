import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ReferralService } from '../../../services/module-based-services/referral.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ReferralRequest } from './referral.model';

@Component({
  selector: 'ngx-referral-request',
  templateUrl: './referral-request.component.html',
  styleUrls: ['./referral-request.component.scss']
})
export class ReferralRequestComponent implements OnInit {
  form: FormGroup;
  user: any;

  constructor(
    private fb: FormBuilder,
    private referralService: ReferralService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private router: Router
  ) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      candidateName: ['', Validators.required],
      candidateEmail: ['', [Validators.required, Validators.email]],
      candidatePhone: [''],
      positionAppliedFor: [''],
      relationship: [''],
      resumeUri: [''],
      remarks: [''],
      jobOpening: ['']
    });
  }

  save() {
    if (this.form.valid) {
      const formValue = this.form.value;
      const payload: ReferralRequest = {
        ...formValue,
        referredById: this.user.id,
        jobOpening: formValue.jobOpening || null
      };

      this.referralService.saveReferral(payload).subscribe({
        next: (res) => {
          this.alertService.showSuccessAlertMessage(res.replyMessage || 'Referral submitted successfully');
          this.router.navigate(['/pages/self-service/referral/list']);
        },
        error: (err) => {
          this.alertService.showErrorAlert(err.error?.replyMessage || 'Failed to submit referral');
        }
      });
    } else {
      this.alertService.showErrorAlert('Please fill all required fields');
    }
  }
}

