import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {Router} from '@angular/router';
import {Observable, of} from 'rxjs';
import {API_URLS} from '../../../constants/api-urls';
import {Employee, ResignationApplication, SelfServiceApplication} from '../self-service.model';
import {FileType} from '../../leave/leave.model';
import {saveAs} from '@progress/kendo-file-saver';

@Component({
  selector: 'ngx-self-service-resignation',
  templateUrl: './self-service-resignation.component.html',
  styleUrls: ['./self-service-resignation.component.scss']
})
export class SelfServiceResignationComponent implements OnInit {
  employees: Employee[] = [];
  applications: ResignationApplication[] = [];
  searchForm: FormGroup;
  employeeName: string = '';
  filteredOptions: Observable<Employee[]>;
  userId: number;
  showDetailsModal: boolean = false;
  selectedApplication: ResignationApplication | null = null;
  isAdmin: boolean = false;
  statusOptions = ['PENDING', 'APPROVE', 'REJECT'];
  selectedStatus: string = 'PENDING';

  // New properties for approval/rejection
  showApproveModal: boolean = false;
  showRejectModal: boolean = false;
  approvalRemarks: string = '';
  rejectRemarks: string = '';
  currentApplicationId: number;

  // New properties for user roles
  isLineManager: boolean = false;
  isHR: boolean = false;
  isHOD: boolean = false;

  // New properties for download
  showDownloadModal: boolean = false;
  registrationNumber: string = '';
  currentDownloadApp: ResignationApplication | null = null;
  selectedDocType: string = '';
  toDate: Date = new Date();
  userRole: string;
  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private authService: AuthenticationService,
    private router: Router
  ) {
    const user = this.authService.getUser();
    this.userId = user ? +user.id : 0;
    this.searchForm = this.fb.group({
      employeeName: ['']
    });

    // Check if user has admin role
    this.userRole = this.authService.getRole();
    this.isAdmin = this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN' || this.userRole === 'HR';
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

  loadEmployees() {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.EMPLOYEE_NAMES}`;
    const user = this.authService.getUser();
    const employeeId = user ? user.id : null;
    const params: any = {};
    if (employeeId) {
      params.employeeId = employeeId;
    }

    if (this.employees && this.employees.length > 0) {
      this.filteredOptions = of(this.employees);
      return;
    }

    this.http.get<any>(url, { params })
      .subscribe({
        next: (response) => {
          if (response && response.success && Array.isArray(response.replyMessage)) {
            this.employees = response.replyMessage;
            this.filteredOptions = of(this.employees);
          }
        },
        error: (error) => {
          console.error('Error loading employees:', error);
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
    let params: any = {
      employee_id: this.userId.toString(),
      application_type: 'Resignation_Letter'
    };

    if (this.selectedStatus) {
      params.approval_status = this.selectedStatus;
    }

    this.http.get<any>(url, { params })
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

  getResignationInfoReport() {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.APPLICATIONS_REPORT}`;
    let params: any = {
      employee_id: this.userId.toString(),
      application_type: 'Resignation_Letter'
    };

    if (this.selectedStatus) {
      params.approval_status = this.selectedStatus;
    }

    this.http.get<any>(url, { params })
      .subscribe({
        next: (response) => {
          if (response.success && response.replyMessage) {
            // Update role flags
            this.downloadExlFile(FileType.EXCEL, response.replyMessage, 'Resignation_Applications_Report_' + new Date().toISOString().slice(0, 10));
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

  showDetails(application: ResignationApplication) {
    this.selectedApplication = application;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedApplication = null;
  }

  openApproveModal(applicationId: number) {
    this.currentApplicationId = applicationId;
    this.approvalRemarks = '';
    this.showApproveModal = true;
  }

  closeApproveModal() {
    this.showApproveModal = false;
    this.approvalRemarks = '';
  }

  openRejectModal(applicationId: number) {
    this.currentApplicationId = applicationId;
    this.rejectRemarks = '';
    this.showRejectModal = true;
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.rejectRemarks = '';
  }

  confirmApprove() {
    if (this.approvalRemarks.trim()) {
      this.updateApplicationStatus('APPROVE', this.approvalRemarks.trim());
      this.closeApproveModal();
    }
  }

  confirmReject() {
    if (this.rejectRemarks.trim()) {
      this.updateApplicationStatus('REJECT', this.rejectRemarks.trim());
      this.closeRejectModal();
    }
  }
  edit(application: SelfServiceApplication) {
    sessionStorage.setItem('applicationId', String(application.id));
    this.router.navigate(['/pages/self-service/save']);
  }
  updateApplicationStatus(status: string, remarks: string) {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.RESIGNATION_APPROVAL}`;

    const params = {
      applicationId: this.currentApplicationId.toString(),
      status: status,
      remarks: remarks,
      isLineManager: this.isLineManager,
      isHR: this.isHR,
      isHOD: this.isHOD
    };

    this.http.get<any>(url, { params })
      .subscribe({
        next: (response) => {
          if (response.success) {
            // Update the local status after successful API call
            const appIndex = this.applications.findIndex(app => app.id === this.currentApplicationId);
            if (appIndex !== -1) {
              const app = this.applications[appIndex];
              app.approvalStatus = status;

              // Update remarks based on user role
              if (this.isLineManager) {
                app.lineManagerRemark = remarks;
                app.approvedByLineManager = this.userId;
                app.approvedByLineManagerAt = new Date().toISOString();
              } else if (this.isHR) {
                app.hrRemark = remarks;
                app.approvedByHr = this.userId;
                app.approvedByHrAt = new Date().toISOString();
              } else if (this.isHOD) {
                app.hodRemark = remarks;
                app.approvedByHod = this.userId;
                app.approvedByHodAt = new Date().toISOString();
              }
            }
          } else {
            // Show error message from API in alert
            window.alert(response.replyMessage || 'Failed to update application status');
            console.error('Failed to update application status:', response);
          }
        },
        error: (error) => {
          window.alert(error.error?.replyMessage || 'Error updating application status');
          console.error('Error updating application status:', error);
        }
      });
  }

  openDownloadOptionsModal(app: ResignationApplication) {
    this.currentDownloadApp = app;
    this.selectedDocType = '';
    this.registrationNumber = '';
    this.showDownloadModal = true;
  }

  closeDownloadModal() {
    this.showDownloadModal = false;
    this.registrationNumber = '';
    this.selectedDocType = '';
    this.currentDownloadApp = null;
  }

  downloadWithRegistration() {
    if (this.registrationNumber.trim() && this.currentDownloadApp && this.selectedDocType) {
      this.downloadDocument(
        this.currentDownloadApp.id,
        this.selectedDocType,
        this.registrationNumber.trim()
      );
      this.closeDownloadModal();
    }
  }

  downloadDocument(applicationId: number, applicationType: string, registrationNumber: string) {
    const url = `${environment.api_url}${API_URLS.SELF_SERVICE.APPLICATION_DOWNLOAD}`;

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
            this.downloadFile(response.replyMessage, `${applicationType}_${registrationNumber || 'document'}.docx`);
          } else {
            console.error('Failed to download document:', response);
          }
        },
        error: (error) => {
          console.error('Error downloading document:', error);
        }
      });
  }
  downloadExlFile(fileType: FileType, file, fileName) {
    if (file !== null) {
      let input: string;
      if (fileType === FileType.CSV) {
        input = 'data:application/csv;base64,';
        fileName = fileName + '.csv';
      } else if (fileType === FileType.PDF) {
        input = 'data:application/pdf;base64,';
        fileName = fileName + '.pdf';
      } else if (fileType === FileType.EXCEL) {
        input = 'data:application/excel;base64,';
        // fileName = fileName + '.xls';
        fileName = fileName + '.xls';
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = 'data:application/excel;base64,';
        // fileName = fileName + '.xls';
        fileName = fileName + '.xlsx';
      } else {
        return;
      }
      fetch(input + file)
        .then(function (resp) {
          return resp.blob();
        })
        .then(function (blob) {
          saveAs(blob, fileName);
        });
    }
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
