import {Component, Input, OnInit} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {ApiService} from '../../../services/shared-services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-custom-details',
  templateUrl: './custom-details.component.html',
  styleUrls: ['./custom-details.component.scss']
})
export class CustomDetailsComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;

  constructor(
    private http: HttpClient,
    private router: Router,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private apiService: ApiService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
  }

  edit() {
    localStorage.setItem('employeeInfoRequestId', this.rowData.employeeId);
    // this.router.navigate(['/pages/employees/' + this.rowData.id]);
    this.router?.navigate(['/pages/employees/employee-request-info', this.rowData.employeeId]);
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
