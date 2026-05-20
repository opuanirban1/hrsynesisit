import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {SelfServiceService} from '../../../services/module-based-services/self-service.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {
  SelfServiceApplicationType,
  SelfServiceRequestDto,
  SelfServiceRequiredFieldRequest,
} from '../self-service.model';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {Router} from '@angular/router';

@Component({
  selector: 'ngx-self-service-request',
  templateUrl: './self-service-request.component.html',
  styleUrls: ['./self-service-request.component.scss'],
})
export class SelfServiceRequestComponent implements OnInit {
  saveSelfServiceRequestFrom: FormGroup | any;
  isModalOpen: boolean = true;
  userRole: any;
  user: any;
  id: number = null;
  selfServiceApplicationType: SelfServiceApplicationType;
  selfServiceRequiredFieldRequest: SelfServiceRequiredFieldRequest = new SelfServiceRequiredFieldRequest();
  selfServiceRequestDto: SelfServiceRequestDto = new SelfServiceRequestDto();
  serviceUrl: String;
  leaveTypes: any[] = [];
  date: Date = new Date();
  now = new Date();
  futureDate = new Date();

  constructor(private selfService: SelfServiceService,
              private authService: AuthenticationService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private router: Router,
              private formBuilder: FormBuilder,
              private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.user = authService.getUser();
  }

  ngOnInit(): void {
    this.getLeaveType();
    sessionStorage.getItem('applicationId') ? this.id = +sessionStorage.getItem('applicationId') : this.id = null;
    sessionStorage.removeItem('applicationId');
    this.prepareForm();
    if (this.id != null)
      this.getSelfServiceApplication(this.id);
  }

  getLeaveType() {
    this.apiService.get(this.serviceUrl + '/leave-type').subscribe(
      (res) => {
        this.leaveTypes = res;
      },
      (error) => {
      },
    );
  }

  getSelfServiceApplication(applicationId: number) {
    this.selfService.getSelfServiceApplication(applicationId).subscribe((response: any) => {
      this.saveSelfServiceRequestFrom.patchValue(response.replyMessage);
      this.selfServiceApplicationType = response.replyMessage.selfServiceApplicationType;
      this.selfService.getSelfServiceRequiredField(this.user.id, response.replyMessage.selfServiceApplicationType)
        .subscribe((value: any) => {
          this.selfServiceRequiredFieldRequest = value.replyMessage;
          // Dynamically set validators based on the response
          Object.keys(this.selfServiceRequiredFieldRequest).forEach((key) => {
            const isRequired = this.selfServiceRequiredFieldRequest[key];
            const control = this.saveSelfServiceRequestFrom.get(key);

            if (control) {
              if (isRequired) {
                control.setValidators([Validators.required]);
              } else {
                control.clearValidators();
              }
              control.updateValueAndValidity();
            }
          });
        });
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  prepareForm() {
    this.saveSelfServiceRequestFrom = this.formBuilder.group({
      fatherName: [''],
      motherName: [''],
      selfServiceApplicationType: [''],
      organization: [''],
      permanentAddress: [''],
      passportNumber: [''],
      visitCountry: [''],
      purposeOfVisit: [''],
      startDate: [''],
      endDate: [''],
      employeeType: [''],
      remarks: ['', Validators.required],
      durationForNoc: [''],
      leaveType: [''],
      relieverNameWithProject: [''],
      lastWorkingDate: [''],
      reasonForResignation: [''],
      projectName: [''],
    });
  }

  onDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectedDate = new Date(input.value); // Convert the selected date string to a Date object
    if (this.futureDate.getTime() > selectedDate.getTime()) {
      let noticePreaod;
      if (this.selfServiceRequiredFieldRequest.employeeTypeLabel === 'permanent' ||
        this.selfServiceRequiredFieldRequest.employeeTypeLabel === 'Permanent') {
        noticePreaod = 2;
      } else {
        noticePreaod = 1;
      }
      this.alertService.showWarningAlert('The date you selected is less than ' + noticePreaod + ' months away. This may affect your salary.').then((result) => {
        if (result.isConfirmed) {
          this.saveSelfServiceRequestFrom.patchValue({
            lastWorkingDate: selectedDate.toISOString().split('T')[0], // Update the form control with the future date
          });
        } else {
          this.saveSelfServiceRequestFrom.patchValue({
            lastWorkingDate: this.futureDate.toISOString().split('T')[0], // Reset to future date if user cancels
          });
        }
      });
    }
  }

  getSelfServiceRequiredFields(serviceApplicationType: SelfServiceApplicationType) {
    this.prepareForm();
    this.selfServiceApplicationType = serviceApplicationType;
    this.saveSelfServiceRequestFrom.patchValue({
      selfServiceApplicationType: this.selfServiceApplicationType,
    });

    this.selfService.getSelfServiceRequiredField(this.user.id, serviceApplicationType)?.subscribe((response: any) => {
      this.selfServiceRequiredFieldRequest = response.replyMessage;
      // Dynamically set validators based on the response
      if (serviceApplicationType.toString() === 'Resignation_Letter') {
        if (response.replyMessage.employeeTypeLabel === 'permanent' || response.replyMessage.employeeTypeLabel === 'Permanent') {
          this.futureDate.setDate(this.now.getDate() + 60);
          const formattedDate = this.futureDate.toISOString().split('T')[0]; // Format as 'yyyy-MM-dd'

          this.saveSelfServiceRequestFrom.patchValue({
            lastWorkingDate: formattedDate,
            remarks: 'Resignation Letter',
          });
        } else {
          this.saveSelfServiceRequestFrom.patchValue({
            lastWorkingDate: this.futureDate.setDate(this.now.getDate() + 30),
            remarks: 'Resignation Letter',
          });
        }
      }
      Object.keys(this.selfServiceRequiredFieldRequest).forEach((key) => {
        const isRequired = this.selfServiceRequiredFieldRequest[key];
        const control = this.saveSelfServiceRequestFrom.get(key);

        if (control) {
          if (isRequired) {
            if (key === 'projectName') {
              control.clearValidators(); // or control.setValidators(null);
            } else {
              control.setValidators([Validators.required]);
            }
          } else {
            control.clearValidators();
          }
          control.updateValueAndValidity();
        }
      });
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });
  }

  saveSelfServiceRequest() {
    if (this.saveSelfServiceRequestFrom.valid) {
      const requestData = {
        ...this.saveSelfServiceRequestFrom.value,
        employeeId: this.user.id,
        id: this.id,
        applicationRemarks: this.saveSelfServiceRequestFrom.get('remarks').value,
      };
      this.selfServiceRequestDto = requestData;
      if (this.selfServiceApplicationType.toString() === 'Employment_Certificate') {
        this.selfService.saveEmploymentCertification(this.selfServiceRequestDto).subscribe((response: any) => {
          this.alertService.showSuccessAlertMessage(response.replyMessage);
          this.prepareForm();
        }, error => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        });
      } else if (this.selfServiceApplicationType.toString() === 'No_Objection_Certificate') {
        this.selfService.saveNoObjectionCertificate(this.selfServiceRequestDto).subscribe((response: any) => {
          this.alertService.showSuccessAlertMessage(response.replyMessage);
          this.prepareForm();
        }, error => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        });
      } else if (this.selfServiceApplicationType.toString() === 'Resignation_Letter') {
        this.selfService.saveEmployeeResignationRequest(this.selfServiceRequestDto).subscribe((response: any) => {
          this.alertService.showSuccessAlertMessage(response.replyMessage);
          this.prepareForm();
        }, error => {
          this.alertService.showErrorAlert(error.error.replyMessage);
        });
      }
    } else {
      this.alertService.showErrorAlert(this.saveSelfServiceRequestFrom.valid);
    }
  }

  cancel() {
    this.prepareForm();
    this.router.navigate(['/pages/self-service/save']);
  }
}
