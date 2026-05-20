import {Component, OnInit} from '@angular/core';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {Router} from '@angular/router';
import {LinkComponent} from '../link/link.component';
import {CustomEditorComponent} from '../custom-editor/custom-editor.component';
import Swal from 'sweetalert2';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {CustomDetailsComponent} from '../custom-details/custom-details.component';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {EmployeeStatusComponent} from '../employee-status/employee-status.component';
import {StatusComponent} from '../status/status.component';

@Component({
  selector: 'ngx-employee-info-request-list',
  templateUrl: './employee-info-request-list.component.html',
  styleUrls: ['./employee-info-request-list.component.scss']
})
export class EmployeeInfoRequestListComponent implements OnInit {
  serviceUrl: string;
  source: LocalDataSource = new LocalDataSource();
  countEmployee = 0;
  userRole: string = '';
  countEmployeeChangeRequest: any = 0;
  selectedStatus: string = 'PENDING';
  currentSearchQuery: string = '';
  allData: any[] = []; // Store all original data
  approvalPermission: string[] = [];
  statusOptions = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVE', label: 'Approved' },
    { value: 'REJECT', label: 'Rejected' },
    { value: 'VERIFY', label: 'Verified' }
  ];

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private router: Router,
    private employeeService: EmployeeService,
    private authService: AuthenticationService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
    this.approvalPermission = this.authService.getApprovalPermission();
  }

  ngOnInit(): void {
    this.setDefaultStatusBasedOnPermissions();
    this.getUsers();
    this.getEmployeeChangeRequestCount();

  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      employeeName: {
        title: 'Name',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkComponent,
      },
      employeeId: {
        title: 'Emp.ID',
        type: 'string',
        filter: false,
        sort: false,
      },
      departmentName: {
        title: 'Department',
        type: 'string',
        filter: false,
        sort: false,
      },
      designationName: {
        title: 'Designation',
        type: 'string',
        filter: false,
        sort: false,
      },
      employmentType: {
        title: 'Type',
        type: 'string',
        filter: false,
        sort: false,
      },
      // officialEmail: {
      //   title: "Email",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      phoneNumber: {
        title: 'Contact Number',
        type: 'string',
        filter: false,
        sort: false,
      },
      approveStatus: {
        title: 'Status',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: StatusComponent,
      },
      actions: {
        title: 'Actions',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CustomDetailsComponent,
      },
    },
    pager: {
      perPage: 10,
    },
  };

  getEmployeeChangeRequestCount() {
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      this.employeeService.getEmployeeChangeRequestCount().subscribe(
        (x) => {
          this.countEmployeeChangeRequest = x.replyMessage;
        },
        (error) => {
        },
      );
    }
  }

  getUsers() {
    this.employeeService.getEmployeeChangeRequest().subscribe(
      (x) => {
        this.countEmployee = x.extraInfo;
  
        this.allData = x.replyMessage;
        this.source.load(x.replyMessage);

        this.source.load(this.allData);
       
        this.applyStatusFilter();
      },
      (error) => {
      },
    );
  }

  onStatusFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    const filters: any[] = [];

    // Add status filter if not 'ALL'
    if (this.selectedStatus !== 'ALL') {
      filters.push({
        field: 'approveStatus',
        search: this.selectedStatus,
      });
    }

    // Add name search filter if query exists
    if (this.currentSearchQuery.trim().length > 0) {
      filters.push({
        field: 'employeeName',
        search: this.currentSearchQuery,
      });
    }

    // Apply filters if any exist, otherwise show all data
    if (filters.length > 0) {
      this.source.setFilter(filters, true);
    } else {
      // No filters - show all data by clearing any existing filters
      this.source.setFilter([], true);
    }
  }

  applyStatusFilter() {
    this.applyFilters();
  }

  setDefaultStatusBasedOnPermissions(): void {
    const hasVerify = this.approvalPermission.includes('VERIFY');
    const hasApprove = this.approvalPermission.includes('APPROVE');

    if (hasVerify && hasApprove) {
      this.selectedStatus = 'PENDING';
      this.statusOptions = [
        { value: 'PENDING', label: 'Pending' },
        { value: 'VERIFY', label: 'Verified' },
        { value: 'ALL', label: 'All' },
        { value: 'APPROVE', label: 'Approved' },
        { value: 'REJECT', label: 'Rejected' }
      ];
    } else if (hasVerify) {
      this.selectedStatus = 'PENDING';
      this.statusOptions = [
        { value: 'PENDING', label: 'Pending' },
        { value: 'ALL', label: 'All' },
        { value: 'VERIFY', label: 'Verified' },
        { value: 'APPROVE', label: 'Approved' },
        { value: 'REJECT', label: 'Rejected' }
      ];
    } else if (hasApprove) {
      this.selectedStatus = 'VERIFY';
      this.statusOptions = [
        { value: 'VERIFY', label: 'Verified' },
        { value: 'ALL', label: 'All' },
        { value: 'PENDING', label: 'Pending' },
        { value: 'APPROVE', label: 'Approved' },
        { value: 'REJECT', label: 'Rejected' }
      ];
    }
  }

  onSearch(query: string = '') {
    this.currentSearchQuery = query;
    this.applyFilters();
  }

  createUser() {
    // this.router.navigate(['/pages/employees/create']);
    this.router.navigate(['/pages/employees/create-employee']);
  }


  // onDeleteConfirm(event): void {
  //   console.log(event)
  //   // this.dialogService.open(DialogNamePromptComponent, { context: 'pass data in template' })
  //   //   .onClose.subscribe();
  //   if (window.confirm("Are you sure you want to delete?")) {
  //     this.apiService.delete(this.serviceUrl + "/employee/" + event.data.id ).subscribe(res => {
  //       console.log(res)
  //       this.getUsers();
  //     }, error => {
  //       console.log(error)
  //     })
  //   } else {
  //     event.confirm.reject();
  //   }
  // }

  onDeleteConfirm(event): void {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Confirm',
      confirmButtonColor: '#58FB89',
      cancelButtonText: 'Cancel',
      cancelButtonColor: '#FF5858',
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + '/employee/' + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              Swal.fire('Successfully deleted Employee data', '', 'success');
              this.ngOnInit();
            } else {
              Swal.fire('Failed to delete Employee data', '', 'error');
              event.confirm.reject();
            }
          },
          (error) => {
            console.log(error);
          },
        );

      }
    });

  }
}
