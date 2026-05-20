import {Component, Input, OnInit} from '@angular/core';
import {ApiService} from '../../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {FormControl, FormGroup} from '@angular/forms';
import {API_URLS} from '../../../../constants/api-urls';
import {Observable, of} from 'rxjs';
import {EmployeeNameWithId} from '../../../../dto/api-response-dto/employee-name-with-id';
import {map} from 'rxjs/operators';
import {ProjectService} from '../../../../services/module-based-services/project.service';

@Component({
  selector: 'ngx-supervisor',
  templateUrl: './supervisor.component.html',
  styleUrls: ['./supervisor.component.scss'],
})
export class SupervisorComponent implements OnInit {
  @Input('employeeId') employeeId: number;
  serviceUrl: string;
  supervisorName: string = '';
  functionalManagerName: string = '';
  supervisorID: string = '';
  functionalManagerId: number;
  options: EmployeeNameWithId[];
  filteredOptions$: Observable<EmployeeNameWithId[]>;
  filteredOptions: Observable<EmployeeNameWithId[]>;
  projectList = [];
  selectedProject = [];
  currentSupervisor = null;
  currentFunctionalManager = null;
  currentProjects = [];
  inputValue = '';

  supervisorForm = new FormGroup({
    employeeId: new FormControl(''),
    supervisorId: new FormControl(''),
    projectId: new FormControl(''),
  });

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private projectService: ProjectService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getEmployeeNames();
    this.getProjectList();
    this.getCurrentProjectsAndSupervisor();
  }

  private getCurrentProjectsAndSupervisor() {
    this.projectService.getProjectsByEmployeeId(this.employeeId).subscribe(value => {
      this.currentProjects = value.replyMessage;
      // if (this.currentProjects.length !== 0) {
      //   this.currentProjects.map(x => {
      //     this.selectedProject.push(x.project);
      //   });
      // }

    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting current projects');
    });

    this.projectService.getSupervisorByEmployeeId(this.employeeId).subscribe(value => {
      this.currentSupervisor = value.replyMessage?.supervisor;
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting current supervisor');
    });
    this.projectService.getFunctionalManagersByEmployeeId(this.employeeId).subscribe(value => {
      this.currentFunctionalManager = value.replyMessage?.functionalManager;
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting current supervisor');
    });
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.options = res.replyMessage;
          this.filteredOptions$ = of(this.options);
          this.filteredOptions = of(this.options);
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

  storeNameAndID(event: EmployeeNameWithId) {
    this.supervisorName = event.name;
    this.supervisorID = event.id;
  }

  storeNameID(event: EmployeeNameWithId) {
    this.functionalManagerName = event.name;
    this.functionalManagerId = +event.id;
  }


  onSelectionChange($event) {
    this.filteredOptions$ = this.getFilteredOptions($event);
  }

  onSelectionChange1($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  onChange(value: any) {
    this.filteredOptions$ = this.getFilteredOptions(value);
  }

  onChange1(value: any) {
    this.filteredOptions = this.getFilteredOptions(value);
  }

  onProjectSelect(value: any, item) {
    if (value) {
      this.selectedProject.push(item);
    } else {
      const index = this.selectedProject.findIndex((project) => project.id === item.id);
      console.log('index: ', index);
      this.selectedProject.splice(index, 1);
    }
    console.log('selected projects: ', this.selectedProject);
  }

  onSubmit() {
    const value = {
      employeeId: this.employeeId,
      supervisorId: this.supervisorID,
      projectList: this.selectedProject,
      functionalManagerId: this.functionalManagerId,
    };

    this.callApi(value);
  }


  private getProjectList() {
    this.projectService.getAllOnGoingProjects().subscribe(value => {
      this.projectList = value.replyMessage;
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while retrieving projects');
    });
  }


  removeSupervisor(id: number) {
    this.projectService.removeSupervisor(this.employeeId, id).subscribe(res => {
      this.alertService.showSuccessAlertMessage('Removed successfully');
      this.ngOnInit();
    }, error => {
      this.alertService.showErrorAlert('Error occurred while remove');

    });
  }

  removeProjects() {
    this.projectService.getRemoveProjects(this.employeeId).subscribe(res => {
      this.alertService.showSuccessAlertMessage('Removed successfully');
      this.ngOnInit();
    }, error => {
      this.alertService.showErrorAlert('Error occurred while remove');

    });
  }

  private callApi(value) {
    this.projectService.getAssignProjects(value).subscribe(res => {
      if (res.success) {
        // this.selectedProject = null;
        this.alertService.showSuccessAlertMessage('Request submitted successfully');
        this.ngOnInit();
        // this.resateForm();
      } else {
        this.alertService.showErrorAlert(res.replyMessage);
      }
    }, error => {
      this.alertService.showErrorAlert(error);

    });
  }

  resateForm() {
    this.getEmployeeNames();
    this.getCurrentProjectsAndSupervisor();
    // this.getFilteredOptions()
    this.employeeId = null;
    this.supervisorID = null;
    this.selectedProject = null;
    this.functionalManagerId = null;
    this.filteredOptions = null;
    this.filteredOptions$ = null;
  }
}
