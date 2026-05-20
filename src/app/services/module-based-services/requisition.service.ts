import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';
import {RequisitionStatus} from '../../pages/self-service/requisition/requisition.model';

@Injectable({
  providedIn: 'root'
})
export class RequisitionService {
  private serviceUrl = '';

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  create(payload): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUISITION.CREATE}`;
    return this.apiService.post(url, payload);
  }

  getById(id: number) {
    const params = new HttpParams().set('id', id.toString());
    const url = `${this.serviceUrl}${API_URLS.REQUISITION.DETAIL}`;
    return this.apiService.get(url, params);
  }

  list(status?: RequisitionStatus): Observable<any> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    const url = `${this.serviceUrl}${API_URLS.REQUISITION.LIST}`;
    return this.apiService.get(url, params);
  }

  update(id: number, options: {
    approve?: boolean,
    status?: RequisitionStatus,
    notes?: string,
    reason?: string
  }): Observable<any> {
    let params = new HttpParams().set('id', id.toString());
    
    if (options.approve !== undefined) {
      params = params.set('approve', options.approve.toString());
    }
    if (options.status) {
      params = params.set('status', options.status);
    }
    if (options.notes !== undefined) {
      params = params.set('notes', options.notes);
    }
    if (options.reason) {
      params = params.set('reason', options.reason);
    }
    
    const url = `${this.serviceUrl}${API_URLS.REQUISITION.UPDATE}?${params.toString()}`;
    return this.apiService.post(url, {});
  }

  getProjectList(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUISITION.PROJECT_LIST}`;
    return this.apiService.get(url);
  }
}
