import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {AlertService} from '../shared-services/alert.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';
import {HttpHeaders, HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  serviceUrl: string = '';

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private router: Router,
    private dateService: NbDateService<Date>,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

  }

  saveProject(item): Observable<any> {
    return this.apiService.post(this.serviceUrl + API_URLS.PROJECT.COMMON_URL, item);
  }

  getProjectList(): Observable<any> {
    return this.apiService.get(this.serviceUrl + API_URLS.PROJECT.COMMON_URL);
  }

  getMembersByProjectId(value): Observable<any> {
    const params = new HttpParams()
      .set('id', value.toString());
    return this.apiService.get(this.serviceUrl + API_URLS.PROJECT.MEMBERS_BY_PROJECT_ID, params);
  }

  getProjectByID(value): Observable<any> {
    const params = new HttpParams()
      .set('id', value.toString());
    return this.apiService.get(this.serviceUrl + API_URLS.PROJECT.GET_BY_ID, params);
  }

  getAllOnGoingProjects() {
    const url = `${this.serviceUrl}${API_URLS.PROJECT.ON_GOING}`;
    return this.apiService.get(url);
  }

  getAssignProjects(value: {
    projectList: any[];
    employeeId: number;
    supervisorId: string;
    functionalManagerId: number
  }) {
    return this.apiService.post(this.serviceUrl + API_URLS.PROJECT.ASSIGN_PROJECTS, value);
  }

  getRemoveProjects(employeeId: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    return this.apiService.delete(this.serviceUrl + API_URLS.PROJECT.REMOVE_PROJECT, new HttpHeaders(), params);
  }

  removeSupervisor(employeeId: number, id: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId)
      .set('id', id);
    const url = `${this.serviceUrl}${API_URLS.PROJECT.REMOVE}`;
    return this.apiService.delete(url, new HttpHeaders(), params);
  }

  getSupervisorByEmployeeId(value) {
    const params = new HttpParams()
      .set('id', value.toString());
    const url = `${this.serviceUrl}${API_URLS.PROJECT.SUPERVISOR_BY_EMP}`;
    return this.apiService.get(url, params);
  }

  getFunctionalManagersByEmployeeId(id) {
    const params = new HttpParams()
      .set('id', id);
    const url = `${this.serviceUrl}${API_URLS.PROJECT.FUNCTIONAL_MANAGERS_BY_EMP}`;
    return this.apiService.get(url, params);
  }

  getProjectsByEmployeeId(value) {
    const params = new HttpParams()
      .set('id', value.toString());
    const url = `${this.serviceUrl}${API_URLS.PROJECT.PROJECTS_BY_EMP}`;
    return this.apiService.get(url, params);
  }

  getProjectsAndSupervisorByEmployeeId(employeeId) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.PROJECT.PROJECTS_AND_SUPERVISOR_BY_EMP}`;
    return this.apiService.get(url, params);
  }

  updateProject(project: any): Observable<any> {
    return this.apiService.put(this.serviceUrl + API_URLS.PROJECT.UPDATE, project);
  }

  addMemberToProject(projectId: number, employeeId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PROJECT.COMMON_URL}/members?projectId=${projectId}&employeeId=${employeeId}`;
    return this.apiService.post(url, {});
  }

  removeMemberFromProject(projectId: number, employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('projectId', projectId.toString())
      .set('employeeId', employeeId.toString());
    const url = `${this.serviceUrl}${API_URLS.PROJECT.COMMON_URL}/members`;
    return this.apiService.delete(url, new HttpHeaders(), params);
  }

  updateProjectMembers(projectId: number, employeeIds: number[]): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PROJECT.COMMON_URL}/members?projectId=${projectId}`;
    return this.apiService.put(url, employeeIds);
  }
}
