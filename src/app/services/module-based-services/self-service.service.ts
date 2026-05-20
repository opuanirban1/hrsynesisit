import { Injectable } from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {AlertService} from '../shared-services/alert.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';
import {HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SelfServiceService {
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

  getSelfServiceRequiredField(employeeId: number, serviceApplicationType: any) {
    const params = new HttpParams()
      .set('employeeId', employeeId)
      .set('serviceApplicationType', serviceApplicationType);
    const url = `${this.serviceUrl}${ API_URLS.SELF_SERVICE.REQUIRED_FIELD}`;
    return this.apiService.get(url, params);
  }

  getSelfServiceApplication(applicationId: number) {
    const params = new HttpParams()
      .set('applicationId', applicationId);
    const url = `${this.serviceUrl}${ API_URLS.SELF_SERVICE.APPLICATION_BY_ID}`;
    return this.apiService.get(url, params);
  }

  saveEmploymentCertification(selfServiceRequest): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.SELF_SERVICE.SAVE_EMPLOYMENT_CERTIFICATION}`;
    return this.apiService.post(url, selfServiceRequest);
  }

  saveNoObjectionCertificate(selfServiceRequest): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.SELF_SERVICE.SAVE_NO_OBJECTION_CERTIFICATE}`;
    return this.apiService.post(url, selfServiceRequest);
  }

  saveEmployeeResignationRequest(selfServiceRequest): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.SELF_SERVICE.employee_resignation_request}`;
    return this.apiService.post(url, selfServiceRequest);
  }

  getApplicationCount() {
    const url = `${this.serviceUrl}${API_URLS.SELF_SERVICE.SELF_SERVICE_APPLICATION_COUNT}`;
    return this.apiService.get(url);
  }

}
