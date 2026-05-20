import {Component, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {LocalDataSource} from 'ng2-smart-table';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {ApiService} from '../../services/shared-services/api.service';
import Swal from 'sweetalert2';
import {LinkComponent} from './link/link.component';
import {CustomEditorComponent} from './custom-editor/custom-editor.component';
import {EmployeeStatusComponent} from './employee-status/employee-status.component';
import {ActionsComponent} from './actions/actions.component';
import { saveAs } from '@progress/kendo-file-saver';
import { FileType } from '../attendance/attendance.model';
import { API_URLS } from '../../constants/api-urls';

@Component({
  selector: 'ngx-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss'],
})
export class EmployeesComponent implements OnInit {
  serviceUrl: string;
  source: LocalDataSource = new LocalDataSource();
  countEmployee = 0;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private router: Router,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getUsers();
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      fullName: {
        title: 'Name',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LinkComponent,
      },
      id: {
        title: 'Emp.ID',
        type: 'string',
        filter: false,
        sort: false,
      },
      department: {
        title: 'Department',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CustomEditorComponent,
      },
      designation: {
        title: 'Designation',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CustomEditorComponent,
      },
      employmentType: {
        title: 'Type',
        type: 'string',
        filter: false,
        sort: false,
      },
      phoneNumber: {
        title: 'Contact Number',
        type: 'string',
        filter: false,
        sort: false,
      },
      currentEmployee: {
        title: 'Status',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: EmployeeStatusComponent,
      },
      actions: {
        title: 'Actions',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: ActionsComponent,
      },
    },
    pager: {
      perPage: 10,
    },
  };

  getUsers() {
    this.apiService.get(this.serviceUrl + '/employee').subscribe(
      (x) => {
        this.countEmployee = x.extraInfo;
        this.source.load(x.replyMessage);
      },
      (error) => {
      },
    );
  }

  onSearch(query: string = '') {
    if (query.trim().length > 0) {
      this.source.setFilter([
        {
          field: 'fullName',
          search: query,
        },
      ], false);
    }
  }

  createUser() {
    this.router.navigate(['/pages/employees/create-employee']);
  }

  downloadExcel() {
    this.apiService.get(this.serviceUrl + API_URLS.EMPLOYEE.EXCEL_REPORT).subscribe(
      (response: any) => {
        if (response && response.success) {
          const fileName = 'employees';
          this.downloadFile(FileType.EXCEL_XLSX, response.replyMessage, fileName);
        } else {
          Swal.fire('Error', 'Failed to download Excel file', 'error');
        }
      },
      (error) => {
        Swal.fire('Error', 'Failed to download Excel file', 'error');
      }
    );
  }

  downloadFile(fileType: FileType, file: string, fileName: string) {
    if (file !== null) {
      let input = 'data:application/excel;base64,';
      fileName = fileName + '.xlsx';
      
      fetch(input + file)
        .then(function (resp) {
          return resp.blob();
        })
        .then(function (blob) {
          saveAs(blob, fileName);
        });
    }
  }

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
