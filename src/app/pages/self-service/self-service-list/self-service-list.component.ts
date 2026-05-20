import {Component, OnInit} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {API_URLS} from '../../../constants/api-urls';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {Employee, SelfServiceApplication} from '../self-service.model';
import {Router} from '@angular/router';


@Component({
  selector: 'ngx-self-service-list',
  templateUrl: './self-service-list.component.html',
  styleUrls: ['./self-service-list.component.scss']
})
export class SelfServiceListComponent implements OnInit {
  employees: Employee[] = [];
  applications: SelfServiceApplication[] = [];
  searchForm: FormGroup;
  employeeName: string = '';
  filteredOptions: Observable<Employee[]>;
  userId: number;
  regNumberInput: string = '';
  currentAppForDownload: SelfServiceApplication;
  showRegistrationModal: boolean = false;
  showRejectModal: boolean = false;
  rejectReason: string = '';
  currentRejectAppId: number;
  showApproveRejectButtons: boolean = false;
  isAdmin: boolean = false;
  isLineManager: boolean = false;
  isHR: boolean = false;
  isHOD: boolean = false;

  statusOptions = ['PENDING', 'APPROVE', 'REJECT'];
  typeOptions = ['Employment_Certificate', 'No_Objection_Certificate'];
  selectedStatus: string = 'PENDING';
  selectedType: string | null = null;
  isDetailsModalOpen: boolean = false;
  isRemarksModalOpen: boolean = false;
  selectedRemarks: string = '';
  durationForNoc: number;
  leaveType: string;
  relieverNameWithProject: string;

  constructor(
    private http: HttpClient,
    private authService: AuthenticationService,
    private fb: FormBuilder,
    private router: Router
  ) {
    const user = this.authService.getUser();
    this.userId = user ? +user.id : 0;
    this.searchForm = this.fb.group({
      employeeName: ['']
    });

    // Check if user has admin role
    const userRole = this.authService.getRole();
    this.isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN' || userRole === 'HR';
  }

  ngOnInit(): void {
    this.setupAutoComplete();
    this.loadApplications();
    this.loadEmployees();
  }

  setupAutoComplete() {
    this.filteredOptions = of(this.employees);
    this.searchForm.get('employeeName')?.valueChanges.subscribe(value => {
      this.filterEmployees(value || '');
    });
  }

  openDetailsModal(durationForNoc: number, leaveType: string, relieverNameWithProject: string) {
    this.durationForNoc = durationForNoc;
    this.leaveType = leaveType;
    this.relieverNameWithProject = relieverNameWithProject;
    this.isDetailsModalOpen = true;
  }

  closeDetailsModal() {
    this.isDetailsModalOpen = false;
    this.durationForNoc = null;
    this.leaveType = '';
    this.relieverNameWithProject = '';
  }

  openRemarksModal(remarks: string) {
    this.selectedRemarks = remarks;
    this.isRemarksModalOpen = true;
  }

  closeRemarksModal() {
    this.isRemarksModalOpen = false;
    this.selectedRemarks = '';
  }

  // This is a fallback method to set test data if the API fails
  setTestEmployeeData() {
    console.log('Setting test employee data as fallback');

    this.filteredOptions = of(this.employees);
  }

  loadEmployees() {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.EMPLOYEE_NAMES}`;

    const user = this.authService.getUser();
    const employeeId = user ? user.id : null;

    const params: any = {};
    if (employeeId) {
      params.employeeId = employeeId;
    }

    console.log('Loading employees with params:', params);

    if (this.employees && this.employees.length > 0) {
      console.log('Using already loaded employees:', this.employees);
      this.filteredOptions = of(this.employees);
      // Set button visibility based on employee count
      this.showApproveRejectButtons = this.employees.length > 1;
      return;
    }

    this.http.get<any>(url, {params})
      .subscribe({
        next: (response) => {
          if (response && response.success && Array.isArray(response.replyMessage) && response.replyMessage.length > 0) {
            this.employees = response.replyMessage;
            // console.log('Employees loaded:', this.employees);
            this.filteredOptions = of(this.employees);

            // Set button visibility based on employee count
            this.showApproveRejectButtons = this.employees.length > 1;
          }
        },
        error: (error) => {
          console.error('Error loading employees:', error);
          this.setTestEmployeeData();
        }
      });
  }

  filterEmployees(value: string) {
    const filterValue = value.toLowerCase();
    const filtered = this.employees.filter(emp =>
      emp.name.toLowerCase().includes(filterValue)
    );
    this.filteredOptions = of(filtered);
  }

  onChange() {
    this.filterEmployees(this.employeeName);
  }

  onSelectionChange(event: string) {
    const selectedEmployee = this.employees.find(emp => emp.name === event);
    if (selectedEmployee) {
      this.userId = parseInt(selectedEmployee.id);
      this.employeeName = selectedEmployee.name;
      this.searchApplications();
    }
  }

  searchApplications() {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.APPLICATIONS_LIST}`;
    let params: any = {};

    if (this.userId) {
      params.employee_id = this.userId.toString();
    }

    if (this.selectedStatus) {
      params.approval_status = this.selectedStatus;
    }

    if (this.selectedType) {
      params.application_type = this.selectedType;
    }

    this.http.get<any>(url, {params})
      .subscribe({
        next: (response) => {
          if (response.success && response.replyMessage) {
            // Update role flags
            this.isLineManager = response.replyMessage.isLineManager;
            this.isHR = response.replyMessage.isHR;
            this.isHOD = response.replyMessage.isHOD;
            
            // Update applications array
            this.applications = response.replyMessage.applications || [];
          } else {
            console.error('Failed to fetch applications:', response);
          }
        },
        error: (error) => {
          console.error('Error fetching applications:', error);
        }
      });
  }

  loadApplications() {
    this.searchApplications();
  }

  approveApplication(applicationId: number) {
    this.updateApplicationStatus(applicationId, 'APPROVE');
  }

  rejectApplication(applicationId: number) {
    this.currentRejectAppId = applicationId;
    this.showRejectModal = true;
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.rejectReason = '';
  }

  confirmReject() {
    if (this.rejectReason.trim()) {
      this.updateApplicationStatus(this.currentRejectAppId, 'REJECT', this.rejectReason.trim());
      this.closeRejectModal();
    }
  }

  updateApplicationStatus(applicationId: number, status: string, reason?: string) {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.APPLICATION_APPROVAL}`;

    const params: any = {
      applicationId: applicationId.toString(),
      status: status
    };

    if (reason) {
      params.reason = reason;
    }

    this.http.get<any>(url, {params})
      .subscribe({
        next: (response) => {
          if (response.success) {
            // Update the local status after successful API call
            const appIndex = this.applications.findIndex(app => app.id === applicationId);
            if (appIndex !== -1) {
              this.applications[appIndex].approvalStatus = status;
            }
          } else {
            console.error('Failed to update application status:', response);
          }
        },
        error: (error) => {
          console.error('Error updating application status:', error);
        }
      });
  }

  downloadApplication(app: SelfServiceApplication) {
    this.currentAppForDownload = app;

    // Check if registration number exists and is not empty
    if (!app.registrationNumber || app.registrationNumber === '') {
      this.showRegistrationModal = true;
    } else {
      this.downloadDocument(app.id, app.selfServiceApplicationType, app.registrationNumber);
    }
  }

  edit(application: SelfServiceApplication) {
    sessionStorage.setItem('applicationId', String(application.id));
    this.router.navigate(['/pages/self-service/save']);
  }

  proceedWithDownload() {
    if (this.regNumberInput && this.regNumberInput.trim() !== '') {
      // Store registration number in a local variable before closing modal
      const regNumber = this.regNumberInput.trim();

      // Close the modal
      this.closeRegistrationModal();

      // Use stored registration number to avoid it being reset
      this.downloadDocument(
        this.currentAppForDownload.id,
        this.currentAppForDownload.selfServiceApplicationType,
        regNumber
      );
    } else {
    }
  }

  closeRegistrationModal() {
    this.showRegistrationModal = false;
    // Clear the input after it's been used
    this.regNumberInput = '';
  }

  downloadDocument(applicationId: number, applicationType: string, registrationNumber: string) {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.APPLICATION_DOWNLOAD}`;

    // Create request body for POST
    const requestBody = {
      applicationId: applicationId,
      fileType: 'DOC',
      selfServiceApplicationType: applicationType,
      registrationNumber: registrationNumber
    };


    this.http.post<any>(url, requestBody)
      .subscribe({
        next: (response) => {
          if (response.success) {
            // Convert base64 to blob and download
            this.downloadFile(response.replyMessage, `${applicationType}_${registrationNumber}.docx`);
          } else {
          }
        },
        error: (error) => {
        }
      });
  }

  downloadFile(base64String: string, fileName: string) {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], {type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});

    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  }
}
