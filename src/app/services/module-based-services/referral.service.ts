import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';
import { ReferralRequest } from '../../pages/self-service/referral/referral.model';

@Injectable({
  providedIn: 'root'
})
export class ReferralService {
  private serviceUrl = '';

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  saveReferral(payload: ReferralRequest): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REFERRAL.SAVE}`;
    return this.apiService.post(url, payload);
  }

  listReferrals(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REFERRAL.LIST}`;
    return this.apiService.get(url);
  }

  getReferralById(id: number): Observable<any> {
    const params = new HttpParams().set('id', id.toString());
    const url = `${this.serviceUrl}${API_URLS.REFERRAL.GET_BY_ID}?${params.toString()}`;
    return this.apiService.get(url);
  }

  updateReferralStatus(referralId: number, status: string, remarks?: string): Observable<any> {
    let params = new HttpParams()
      .set('id', referralId.toString())
      .set('status', status);
    
    if (remarks) {
      params = params.set('remarks', remarks);
    }

    const url = `${this.serviceUrl}${API_URLS.REFERRAL.UPDATE_STATUS}?${params.toString()}`;
    return this.apiService.put(url, {});
  }
}
