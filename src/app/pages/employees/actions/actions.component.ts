import {Component, Input, OnInit} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import Swal from 'sweetalert2';
import {ApiService} from '../../../services/shared-services/api.service';
import {AuthenticationService} from '../../../authentication/authentication.service';

@Component({
  selector: 'ngx-action-cpmonents',
  templateUrl: './actions.component.html',
  styleUrls: ['./actions.component.scss']
})
export class ActionsComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;
  userRole: string = '';
  constructor(
    private http: HttpClient,
    private router: Router,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private apiService: ApiService,
    private authService: AuthenticationService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
  }

  preview() {
    // console.log('Navigating to PreviewEmployeeComponent with ID:', this.rowData.id);
    sessionStorage.setItem('employeeInfoRequestId', this.rowData.id);
    this.router.navigate(['/pages/employees/preview-employee']);

  }

  edit() {
    // localStorage.setItem('employeeInfoRequestId', this.rowData.id);
    this.router.navigate(['/pages/employees/' + this.rowData.id]);
    // this.router.navigate(['/pages/employees/employee-info-request']);
  }

  saveUserRole() {
    localStorage.setItem('saveUserRole', this.rowData.id);
    this.router.navigate(['/pages/employees/save-user-role']);
    // this.router.navigate(['/pages/employees/employee-info-request']);
  }

  delete() {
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
        this.apiService.delete(this.serviceUrl + '/employee/' + this.rowData.id).subscribe(
          (res) => {
            if (res.success) {
              Swal.fire('Successfully deleted Employee data', '', 'success');
              location.reload();
            } else {
              Swal.fire('Failed to delete Employee data', '', 'error');
            }
          },
          (error) => {
            this.alertService.showSuccessAlertMessage('Something went wrong');
          },
        );

      }
    });
  }
}
