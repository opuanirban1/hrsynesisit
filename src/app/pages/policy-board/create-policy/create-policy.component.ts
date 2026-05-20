import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {FileService} from '../../../services/shared-services/file.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {PolicyService} from '../../../services/module-based-services/policy.service';
import {ActivatedRoute, Router} from '@angular/router';
import {formatDate} from '@angular/common';

@Component({
  selector: 'ngx-create-policy',
  templateUrl: './create-policy.component.html',
  styleUrls: ['./create-policy.component.scss'],
})
export class CreatePolicyComponent implements OnInit {
  policy = null;
  file = null;
  policyForm: FormGroup;
  fromDate: any;
  policyTypes = ['POLICY', 'EMPLOYEE_WELFARE', 'OTHER'];

  fileName: string = '';
  policyId: string | null = null;
  isEditMode: boolean = false;
  isFileSelected = false;
  existingAttachment: any;
  isFormChanged = false;

  constructor(
    private fileService: FileService,
    private alertService: AlertService,
    private service: PolicyService,
    private router: Router,
    private fb: FormBuilder,
    private route: ActivatedRoute
  ) {
  }

  ngOnInit(): void {
    this.policyForm = this.fb.group({
      category: [null, Validators.required],
      fromDate: [null, Validators.required],
      policyType: [null, Validators.required],
    });

    this.route.queryParams.subscribe((params) => {
      const policyId = params['policyId'];
      if (policyId) {
        this.isEditMode = true;
        this.loadPolicyDetails(policyId);
      }
    });

    this.policyForm.valueChanges.subscribe(() => {
      this.isFormChanged = this.policyForm.dirty; // Tracks if form is modified
    });
  }

  private loadPolicyDetails(policyId: string): void {
    this.service.getPolicyById(policyId).subscribe(
      (policy) => {
        this.policy = policy;
        this.policyId = policy.id;
        this.policyForm.patchValue({
          category: policy.category,
          fromDate: policy.applicableFrom ? new Date(policy.applicableFrom) : null,
          policyType: policy.policyType,
        });

        if (policy.employeeAttachment) {
          this.fileName = policy.employeeAttachment.attachmentFileName;
        }
        this.policyForm.markAsPristine();
      },
      (error) => {
        console.error('Error fetching policy details:', error);
        this.alertService.showErrorAlert('Unable to fetch policy details.');
      }
    );
  }

  OnSubmit() {
    const fileSize = this.file?.size / 1024;
    if (fileSize > 5120) {
      this.alertService.showErrorAlert('File size is greater than 5MB!!');
      return;
    }

    if (
      !this.policyForm.value.category ||
      this.policyForm.value.category.trim() === '' ||
      !this.file
    ) {
      this.alertService.showErrorAlert('Empty field!!');
      return;
    }

    const formattedFromDate = formatDate(
      this.policyForm.value.fromDate,
      'yyyy-MM-dd',
      'en'
    );

    const policyData = {
      category: this.policyForm.value.category,
      applicableFrom: formattedFromDate,
      policyType: this.policyForm.value.policyType,
    };

    this.service.savePolicy(policyData).subscribe(
      (value) => {
        if (value.id && this.file) {
          this.service
            .saveFile(this.file, value.id, 'policy', 'policy')
            .subscribe(
              (item) => {
                const successMessage = policyData.policyType === 'POLICY'
                  ? 'Policy Saved Successfully'
                  : 'Employee Welfare Saved Successfully';
                this.alertService.showSuccessAlertMessage(successMessage);
                this.redirectToList();
              },
              (error) => {
                console.error('File upload error', error);
                this.alertService.showErrorAlert(
                  'Error occurred while saving file'
                );
              }
            );
        } else {
          this.alertService.showErrorAlert(
            'Policy saved, but no file to upload'
          );
        }
      },
      (error) => {
        console.error('Policy save error', error);
        this.alertService.showErrorAlert('Unable to save policy');
      }
    );
  }

  editSubmit() {
    if (this.policyForm.value.category.trim() === '') {
      this.alertService.showErrorAlert('Category and file are required!');
      return;
    }

    const fileSize = this.file?.size / 1024;
    if (fileSize > 5120) {
      this.alertService.showErrorAlert('File size is greater than 5MB!');
      return;
    }

    // Upload file if valid
    if (this.file) {
      const formattedFromDate = formatDate(
        this.policyForm.value.fromDate, 'yyyy-MM-dd', 'en');
      this.service.UpdateFile(
        this.file,
        this.policyId,
        'policy',
        'policy',
        this.policyForm.value.category,
        formattedFromDate,
        this.policyForm.value.policyType
      ).subscribe(
        (resp) => {
          this.alertService.showSuccessAlertMessage(resp.replyMessage);
          this.isFormChanged = false;
          this.redirectToList();
        },
        (fileUploadError) => {
          this.alertService.showErrorAlert(fileUploadError.error.replyMessage);
        });
    }
  }

  redirectToList() {
    this.router.navigate(['/pages/policy']);
  }

  onFileInput(value: any) {
    this.file = value.item(0);

    if (value.length > 0) {
      this.file = value[0];
      this.fileName = this.file.name;
      this.isFileSelected = true;
    } else {
      this.fileName = '';
      this.isFileSelected = false;
    }
  }

  get isSubmitButtonHidden(): boolean {
    return this.policyForm.value.category !== '' && !this.file;
  }
}
