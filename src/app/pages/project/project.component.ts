import {Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef} from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
import {Router} from '@angular/router';
import {ApiService} from '../../services/shared-services/api.service';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {AuthenticationService} from '../../authentication/authentication.service';
import {ProjectService} from '../../services/module-based-services/project.service';
import {LocalDataSource} from 'ng2-smart-table';
import {ProjectStatusComponent} from './project-status/project-status.component';
import {API_URLS} from '../../constants/api-urls';
import {Observable, of} from 'rxjs';
import {map, startWith} from 'rxjs/operators';

@Component({
  selector: 'ngx-project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
})
export class ProjectComponent implements OnInit {
  projectForm: FormGroup;
  hideCreateProject = true;
  source: any = new LocalDataSource();
  projectMembers = [];
  selectedProject = null;
  selectedProjectId: number = null;
  availableEmployees: any[] = [];
  filteredEmployeeOptions: Observable<any[]>;
  selectedEmployeeId: number = null;
  serviceUrl: string = '';
  selectedProjectDetails: any = null;
  showProjectDetails: boolean = false;
  employeeSearchText: string = '';

  @ViewChild('employeeInput', {static: false}) employeeInput: ElementRef;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.projectForm = this.fb.group({
      id: [''],
      name: [''],
      onGoing: [true],
      startDate: [''],
      endDate: [''],
    });
    this.getProjectList();
    this.loadEmployees();
  }

  private getProjectList() {
    this.projectService.getProjectList().subscribe(value => {
        this.source = value.replyMessage;
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting project list');
      });
  }

  onClickClose() {
    this.hideCreateProject = true;
    this.onMemberPanelClose();
  }

  onCreatePress() {
    this.hideCreateProject = false;
    this.projectForm.reset({
      id: '',
      name: '',
      onGoing: true,
      startDate: '',
      endDate: '',
    });
    this.selectedProjectId = null;
    this.projectMembers = [];
    this.selectedProject = null;
  }

  getProjectByID(value: any) {
    console.log(value);
    if (value.toString().length >= 5) {
      this.projectService.getProjectByID(value.toString()).subscribe(item => {
        console.log(item);
        if (item.replyMessage) {
          this.projectForm.patchValue({
            id: item.replyMessage.id,
            name: item.replyMessage.name,
            onGoing: item.replyMessage.onGoing,
            startDate: new Date(item.replyMessage.startDate),
            endDate: item.replyMessage.endDate ? new Date(item.replyMessage.endDate) : '',
          });
        } else {
          this.projectForm.patchValue({
            name: '',
            onGoing: true,
            startDate: '',
            endDate: '',
          });
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting project by ID');
      })
    } else {
      this.projectForm.patchValue({
        name: '',
        onGoing: true,
        startDate: '',
        endDate: '',
      });
    }
  }

  onSubmit() {
    if (this.projectForm.get('name').value === null || this.projectForm.get('name').value === '') {
      this.alertService.showSuccessAlertMessage('Name cannot be empty');
      return;
    }
    if (this.projectForm.get('startDate').value === null || this.projectForm.get('startDate').value === '') {
      this.alertService.showSuccessAlertMessage('Start Date cannot be empty');
      return;
    }
    
    const value = this.projectForm.value;
    value.startDate = new Date(value.startDate + 1);
    
    const projectId = this.projectForm.get('id').value;
    
    if (projectId && projectId !== '') {
      const currentProjectName = this.projectForm.get('name').value;
      
      this.projectService.updateProject(value).subscribe(response => {
        this.alertService.showSuccessAlertMessage('Project updated successfully');
        this.getProjectList();
        
        this.projectService.getMembersByProjectId(projectId).subscribe(members => {
          this.projectMembers = members.replyMessage || [];
          this.selectedProject = currentProjectName;
        }, error => {
          console.error('Failed to reload members:', error);
        });
      }, error => {
        this.alertService.showErrorAlert('Error occurred while updating project');
      });
      
    } else {
      this.projectService.saveProject(value).subscribe(response => {
        this.alertService.showSuccessAlertMessage('Project saved successfully');
        this.hideCreateProject = true;
        this.selectedProjectId = null;
        this.projectMembers = [];
        this.selectedProject = null;
        this.getProjectList();
        this.projectForm.reset({
          id: '',
          name: '',
          onGoing: true,
          startDate: '',
          endDate: '',
        });
      }, error => {
        this.alertService.showErrorAlert('Error occurred while saving project');
      });
    }
  }

  getProjectMembers(id, name) {
    this.selectedProjectId = id;
    this.projectService.getMembersByProjectId(id).subscribe(members => {
      console.log(members);
      if (members.replyMessage?.length === 0) {
        this.alertService.showSuccessAlertMessage('No member assigned to project');
        this.projectMembers = [];
      } else {
        this.projectMembers = members.replyMessage;
      }
      this.selectedProject = name;
    }, error => {
      this.alertService.showErrorAlert('Error occurred while getting project members');
    });
  }

  showProjectDetailsAndMembers(project: any) {
    this.hideCreateProject = true;
    this.selectedProjectDetails = project;
    this.selectedProjectId = project.id;
    this.showProjectDetails = true;
    
    this.projectService.getMembersByProjectId(project.id).subscribe(members => {
      if (members.replyMessage?.length === 0) {
        this.projectMembers = [];
      } else {
        this.projectMembers = members.replyMessage;
      }
      this.selectedProject = project.name;
    }, error => {
      this.alertService.showErrorAlert('Error occurred while getting project members');
    });
  }

  closeProjectDetails() {
    this.showProjectDetails = false;
    this.selectedProjectDetails = null;
    this.selectedEmployeeId = null;
    this.projectMembers = [];
    this.selectedProject = null;
  }

  onMemberPanelClose() {
    this.projectMembers = [];
    this.selectedProject = null;
    this.selectedProjectId = null;
    this.selectedEmployeeId = null;
    this.employeeSearchText = '';
    if (this.employeeInput) this.employeeInput.nativeElement.value = '';
  }

  editProject(project: any) {
    this.showProjectDetails = false;
    this.selectedProjectDetails = null;
    this.hideCreateProject = false;
    this.selectedProjectId = project.id;
    
    this.projectForm.patchValue({
      id: project.id,
      name: project.name,
      onGoing: project.onGoing,
      startDate: project.startDate ? new Date(project.startDate) : '',
      endDate: project.endDate ? new Date(project.endDate) : '',
    });
    
    this.projectService.getMembersByProjectId(project.id).subscribe(members => {
      this.projectMembers = members.replyMessage || [];
      this.selectedProject = project.name;
    }, error => {
      this.alertService.showErrorAlert('Error occurred while getting project members');
    });
  }

  loadEmployees() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.availableEmployees = res.replyMessage || [];
          this.filteredEmployeeOptions = of(this.availableEmployees);
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch employee data');
      }
    );
  }

  filterEmployees(value: string): any[] {
    const filterValue = value ? value.toLowerCase() : '';
    if (!filterValue) {
      return this.availableEmployees;
    }
    return this.availableEmployees.filter(employee => {
      const nameMatch = employee.name && employee.name.toLowerCase().includes(filterValue);
      const idMatch = employee.id && employee.id.toString().includes(filterValue);
      return nameMatch || idMatch;
    });
  }

  getFilteredEmployeeOptions(value: string): Observable<any[]> {
    return of(value).pipe(
      map(filterString => this.filterEmployees(filterString))
    );
  }

  onEmployeeSearchChange() {
    const searchValue = this.employeeInput?.nativeElement?.value || '';
    this.filteredEmployeeOptions = this.getFilteredEmployeeOptions(searchValue);
  }

  onEmployeeSelectionChange(event: any) {
    this.filteredEmployeeOptions = this.getFilteredEmployeeOptions(event);
  }

  storeEmployeeNameAndID(employee: any) {
    if (employee) {
      this.selectedEmployeeId = employee.id;
      this.employeeSearchText = employee.name;
    }
  }

  addMemberToProject() {
    if (!this.selectedProjectId) {
      this.alertService.showSuccessAlertMessage('Please select a project first');
      return;
    }
    if (!this.selectedEmployeeId) {
      this.alertService.showSuccessAlertMessage('Please select an employee to add');
      return;
    }
    
    const isAlreadyMember = this.projectMembers.some(member => member.id === this.selectedEmployeeId);
    if (isAlreadyMember) {
      this.alertService.showSuccessAlertMessage('Employee is already a member of this project');
      return;
    }
    
    this.projectService.addMemberToProject(this.selectedProjectId, this.selectedEmployeeId).subscribe(
      (response) => {
        this.alertService.showSuccessAlertMessage('Member added successfully');
        this.selectedEmployeeId = null;
        this.employeeSearchText = '';
        if (this.employeeInput) {
          this.employeeInput.nativeElement.value = '';
        }
        this.getProjectMembers(this.selectedProjectId, this.selectedProject);
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while adding member to project');
      }
    );
  }

  removeMemberFromProject(employeeId: number, employeeName: string) {
    if (!this.selectedProjectId) {
      this.alertService.showSuccessAlertMessage('Please select a project first');
      return;
    }
    
    if (confirm(`Are you sure you want to remove ${employeeName} from this project?`)) {
      this.projectService.removeMemberFromProject(this.selectedProjectId, employeeId).subscribe(
        (response) => {
          this.alertService.showSuccessAlertMessage('Member removed successfully');
          this.getProjectMembers(this.selectedProjectId, this.selectedProject);
        },
        (error) => {
          this.alertService.showErrorAlert('Error occurred while removing member from project');
        }
      );
    }
  }

  updateProjectMembers(employeeIds: number[]) {
    if (!this.selectedProjectId) {
      this.alertService.showSuccessAlertMessage('Please select a project first');
      return;
    }
    
    this.projectService.updateProjectMembers(this.selectedProjectId, employeeIds).subscribe(
      (response) => {
        this.alertService.showSuccessAlertMessage('Project members updated successfully');
        this.getProjectMembers(this.selectedProjectId, this.selectedProject);
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while updating project members');
      }
    );
  }
}