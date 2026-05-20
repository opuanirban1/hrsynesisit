import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../../../services/shared-services/api.service';
import {HttpParams} from '@angular/common/http';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {Console} from 'console';
import {LeaveSharedService} from '../../../../services/shared-services/leave-shared.service';
import {LeaveService} from '../../../../services/module-based-services/leave.service';

interface EmployeeNameWithId {
  id: number;
  name: string;
}

@Component({
  selector: 'ngx-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss'],
})
export class EditButtonComponent implements OnInit {
  isModalOpen = false;
  casualLeave: number = 0;
  sickLeave: number = 0;
  earnedLeave: number = 0;
  maternalLeave: number = 0;
  paternalLeave: number = 0;
  matrimonialLeave: number = 0;
  pilgrimageLeave: number = 0;
  alternativeLeave: number = 0;
  isMale = false;

  casualLeaveSpend: number = 0;
  sickLeaveSpend: number = 0;
  earnedLeaveSpend: number = 0;
  maternalLeaveSpend: number = 0;
  paternalLeaveSpend: number = 0;
  matrimonialLeaveSpend: number = 0;
  pilgrimageLeaveSpend: number = 0;
  alternativeLeaveSpend: number = 0;

  serviceUrl: string;
  employeeName: string = '';
  employeeID: string = '';
  employeeId: string = '';
  userRole: string = '';
  user: string = '';

  // storedEmployeeID = sessionStorage.getItem('employeeID');
  filteredOptions: EmployeeNameWithId[] = [];
  isEditing: { [key: string]: boolean } = {};
  initialValues: any = {};
  saveButtonEnabled: boolean = false;

  isConfirmationVisible: boolean = false;
  isConfirmChecked: boolean = false;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthenticationService,
    private leaveShared: LeaveSharedService,
    private leaveService: LeaveService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
    this.user = this.authService.getUser();

    if (this.route.snapshot.paramMap.get('id')) {
      this.employeeID = this.route.snapshot.paramMap.get('id');
      this.employeeName = this.route.snapshot.paramMap.get('name');
    }

    this.isEditing = {
      casualLeave: false,
      casualLeaveSpend: false,
      sickLeave: false,
      sickLeaveSpend: false,
      earnedLeave: false,
      earnedLeaveSpend: false,
      maternalLeave: false,
      maternalLeaveSpend: false,
      paternalLeave: false,
      paternalLeaveSpend: false,
      matrimonialLeave: false,
      matrimonialLeaveSpend: false,
      pilgrimageLeave: false,
      pilgrimageLeaveSpend: false,
      alternativeLeave: false,
      alternativeLeaveSpend: false,
    };
  }

  ngOnInit(): void {
    this.employeeId = sessionStorage.getItem('employeeID');
    if (this.employeeId) {
      this.getLeaveBalanceByEmployeeId(this.employeeId);
      this.getLeaveSpend(this.employeeId);
    } else {
      console.error('No employee selected');
    }
  }

  openModal() {
    this.isModalOpen = true;
  }

  // Store employee name and ID on selection
  storeNameAndID(option: EmployeeNameWithId) {
    this.employeeName = option.name;
    this.employeeId = option.id.toString();
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  getFilteredOptions(searchTerm: string) {
    return this.filteredOptions.filter((option) =>
      option.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // Get Leave Balance
  getLeaveBalanceByEmployeeId(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);

    this.apiService
      .get(this.serviceUrl + '/leave-balance-by-emp-id', params)
      .subscribe(
        (res) => {
          if (res) {
            this.casualLeave = res.casualLeave;
            this.sickLeave = res.sickLeave;
            this.earnedLeave = res.earnedLeave;
            this.maternalLeave = res.maternalLeave;
            this.paternalLeave = res.paternalLeave;
            this.matrimonialLeave = res.matrimonialLeave;
            this.pilgrimageLeave = res.pilgrimageLeave;
            this.alternativeLeave = res.alternativeLeave;
            this.isMale = res.gender === 'Male';
            this.employeeName = res.employeeName;

            this.initialValues = {
              casualLeave: this.casualLeave,
              sickLeave: this.sickLeave,
              earnedLeave: this.earnedLeave,
              maternalLeave: this.maternalLeave,
              paternalLeave: this.paternalLeave,
              matrimonialLeave: this.matrimonialLeave,
              pilgrimageLeave: this.pilgrimageLeave,
              alternativeLeave: this.alternativeLeave,
            };
            this.saveButtonEnabled = false;
          } else {
            console.error('No leave balance data found');
          }
        },
        (error) => {
          console.log(error);
        }
      );
  }

  // Get Leave Spend
  getLeaveSpend(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);
    this.apiService
      .get(this.serviceUrl + '/employee-leave-spend', params)
      .subscribe(
        (res) => {
          this.alternativeLeaveSpend =
            res.replyMessage?.alternativeLeave == null
              ? 0
              : res.replyMessage?.alternativeLeave;
          this.earnedLeaveSpend =
            res.replyMessage?.earnedLeave == null
              ? 0
              : res.replyMessage?.earnedLeave;
          this.casualLeaveSpend =
            res.replyMessage?.casualLeave == null
              ? 0
              : res.replyMessage?.casualLeave;
          this.sickLeaveSpend =
            res.replyMessage?.sickLeave == null
              ? 0
              : res.replyMessage?.sickLeave;
          this.maternalLeaveSpend =
            res.replyMessage?.maternalLeave == null
              ? 0
              : res.replyMessage?.maternalLeave;
          this.paternalLeaveSpend =
            res.replyMessage?.paternalLeave == null
              ? 0
              : res.replyMessage?.paternalLeave;
          this.matrimonialLeaveSpend =
            res.replyMessage?.matrimonialLeave == null
              ? 0
              : res.replyMessage?.matrimonialLeave;
        },
        (error) => {
          console.log(error);
        }
      );
  }

  toggleEdit(field: string) {
    this.isEditing[field] = !this.isEditing[field];
  }

  onChange(field: string, newValue: any) {
    this[field] = newValue;

    // Check if any value has changed compared to the initialValues
    const allSame = Object.keys(this.initialValues).every(
      (key) => this[key] === this.initialValues[key]
    );

    if (!allSame) {
      this.checkIfSaveShouldBeEnabled();
    } else if (allSame) {
      this.saveButtonEnabled = false;
    }
  }

  resetForm() {
    this.casualLeave = this.initialValues.casualLeave;
    this.sickLeave = this.initialValues.sickLeave;
    this.earnedLeave = this.initialValues.earnedLeave;
    this.maternalLeave = this.initialValues.maternalLeave;
    this.paternalLeave = this.initialValues.paternalLeave;
    this.matrimonialLeave = this.initialValues.matrimonialLeave;
    this.pilgrimageLeave = this.initialValues.pilgrimageLeave;
    this.alternativeLeave = this.initialValues.alternativeLeave;

    // Disable editing after reset
    for (let key in this.isEditing) {
      this.isEditing[key] = false;
    }
    this.saveButtonEnabled = false;
  }

  // Close button action
  closeForm() {
    this.resetForm();
  }

  closeModal() {
    this.isModalOpen = false;
    this.resetForm();
  }

  checkIfSaveShouldBeEnabled() {
    this.saveButtonEnabled = Object.values(this.isEditing).some(
      (editState) => editState === true
    );
  }

  saveChanges() {
    // Add logic to save changes here
    this.isConfirmationVisible = true;
    this.isModalOpen = false;
  }

  confirmSave() {
    const updateBalance = {
      employeeId: this.employeeId,
      casualLeave: this.casualLeave,
      sickLeave: this.sickLeave,
      earnedLeave: this.earnedLeave,
              maternalLeave: this.maternalLeave,
              paternalLeave: this.paternalLeave,
              matrimonialLeave: this.matrimonialLeave,
              pilgrimageLeave: this.pilgrimageLeave,
              alternativeLeave: this.alternativeLeave,
            };
    this.leaveService.isLeaveBalanceHave(this.employeeId).subscribe(data => {
      if (data.replyMessage) {
        this.apiService
          .post(this.serviceUrl + '/update-leave-balance-by-emp-id', updateBalance).subscribe(
          (res: any) => {
            if (res.success) {
              this.alertService.showSuccessAlertMessage(
                'Leave balances updated successfully!'
              );
              // this.leaveShared.leaveUpdated();
              this.leaveShared.emitEmployeeId(this.employeeId);
            } else {
              this.alertService.showSuccessAlertMessage(
                res.message ||
                'Failed to update leave balances. Please try again.'
              );
            }
          },
          (error) => {
            this.alertService.showErrorAlert(error.replyMessage);
          });
      } else {
        this.alertService.showWarningAlert('Leave balance not been save yet, do you want to save?').then((result) => {
          if (result.isConfirmed) {
            this.leaveService.saveLeaveBalance(updateBalance).subscribe(resp => {
                this.alertService.showSuccessAlertMessage(resp.replyMessage);
                this.leaveShared.emitEmployeeId(this.employeeId);
              },
              (error) => {
                this.alertService.showErrorAlert(error.replyMessage);
              });
          } else {
            this.isModalOpen = true;
          }
        });
      }
    });
    // Send data to the backend API

    this.isConfirmationVisible = false;
  }

  cancelSave() {
    this.isConfirmationVisible = false;
    this.openModal();
  }

  toggleConfirmButton(event: Event) {
    this.isConfirmChecked = (event?.target as HTMLInputElement)?.checked;
  }
}
