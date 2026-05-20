import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../services/shared-services/api.service';
import {API_URLS} from '../../constants/api-urls';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {Observable, of} from 'rxjs';
import {EmployeeNameWithId} from '../../dto/api-response-dto/employee-name-with-id';
import {map} from 'rxjs/operators';

@Component({
  selector: 'ngx-departments',
  templateUrl: './departments.component.html',
  styleUrls: ['./departments.component.scss'],
})
export class DepartmentsComponent implements OnInit {
  serviceUrl: String;
  deparmentList = [];
  options: EmployeeNameWithId[];
  filteredOptions$: Observable<EmployeeNameWithId[]>;
  supervisorName: string = '';
  supervisorID: string = '';

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getAllDepartments();
    this.getEmployeeNames();
  }

  private getAllDepartments() {
    this.apiService.get(this.serviceUrl + API_URLS.DEPARTMENT.BASIC_URL).subscribe(
      (res) => {
        this.deparmentList = res.replyMessage;
        // console.log(this.deparmentList);
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while getting department');
      },
    );
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.options = res.replyMessage;
          this.filteredOptions$ = of(this.options);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.options) {
      this.options.forEach(option => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }


  onSelectionChange($event) {
    this.filteredOptions$ = this.getFilteredOptions($event);
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  onChange(value: any) {
    this.filteredOptions$ = this.getFilteredOptions(value);
  }

  storeNameAndID(event: EmployeeNameWithId) {
    this.supervisorName = event.name;
    this.supervisorID = event.id;
  }

  updateHOD(item: any) {
    if (!this.supervisorName || this.supervisorName === '') {
      this.alertService.showErrorAlert('No Name Found');
      return;
    } else {
      const url = `${this.serviceUrl}${API_URLS.DEPARTMENT.BASIC_URL}/${item.id}/${this.supervisorID}`;
      this.apiService.get(url).subscribe(value => {
        this.ngOnInit();
      }, error => {
        this.alertService.showErrorAlert('Error occurred while updating Department Headers');
      });

    }
  }
}
