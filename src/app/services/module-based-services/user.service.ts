import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {AlertService} from '../shared-services/alert.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {ApiService} from '../shared-services/api.service';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';
import {HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UserService {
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

  saveUser(user): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.USER.REGISTER}`;
    return this.apiService.post(url, user);
  }


  resetPassword(item): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.USER.RESET_PASSWORD}`;
    return this.apiService.post(url, item);
  }

  saveUserRoleInfo(userRoleInfo: any): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.USER.SAVE_USER_ROLE}`;
    return this.apiService.post(url, userRoleInfo);
  }
}
