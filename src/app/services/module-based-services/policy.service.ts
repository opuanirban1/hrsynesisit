import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class PolicyService {
  serviceUrl: string = '';
  options: any;

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  private generateHeaders(): Headers {
    const headers = new Headers();
    headers.append('Content-Type', 'multipart/form-data');
    return headers;
  }

  savePolicy(policyData: { category?: string; applicableFrom?: string; policyType?: string }) {
    return this.apiService.post(
      this.serviceUrl + API_URLS.POLICY.ADD,
      policyData
    );
  }

  savePolicys(policyList: any[]): Observable<any> {
    return this.apiService.post(
      this.serviceUrl + API_URLS.POLICY.ADD,
      policyList
    );
  }

  getCategoryList() {
    return this.apiService.get(this.serviceUrl + API_URLS.POLICY.CATEGORY);
  }

  getPolicyList(policyType: string = 'POLICY') {
    const url = `${this.serviceUrl}${API_URLS.POLICY.GET}?policyType=${policyType}`;
    return this.apiService.get(url);
  }


  updatePolicy(policyList: any[]) {
    return this.apiService.put(
      this.serviceUrl + API_URLS.POLICY.ADD,
      policyList
    );
  }

  deleteAll() {
    return this.apiService.get(this.serviceUrl + API_URLS.POLICY.DELETE_ALL);
  }

  deleteById(id) {
    const url = `${this.serviceUrl}${API_URLS.POLICY.DELETE_ALL}/${id}`;
    return this.apiService.get(url);
  }

  find(category: string) {
    const url = `${this.serviceUrl}${API_URLS.POLICY.FIND_BY_CATEGORY}/${category}`;
    return this.apiService.get(url);
  }

  findByPolicyType(policyType: string) {
    const params = new HttpParams()
      .set('policyType', policyType);
    const url = `${this.serviceUrl}${API_URLS.POLICY.FIND_BY_POLICY_TYPE}`;
    return this.apiService.get(url, params);
  }

  saveFile(
    file: File,
    policyId: any,
    folderName: string,
    attachmentType?: string
  ): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.POLICY.FILE}`;
    this.options = {
      headers: this.generateHeaders(),
    };
    const formData: FormData = new FormData();
    const metadata = {};

    formData.append('file', file, file.name);
    formData.append('folderName', folderName);
    formData.append('attachmentType', attachmentType);
    formData.append('id', policyId);

    return this.apiService.post(url, formData, this.options);
  }

  getPolicyById(id) {
    const url = `${this.serviceUrl}${API_URLS.POLICY.GET_BY_ID}/${id}`;
    return this.apiService.get(url);
  }

  UpdateFile(
    file: File,
    policyId: any,
    folderName: string,
    attachmentType: string,
    category: string,
    applicableFrom: any,
    policyType?: string,
  ): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.POLICY.UPDATE_FILE}`;
    this.options = {
      headers: this.generateHeaders(),
    };
    const formData: FormData = new FormData();

    formData.append('file', file, file.name);
    formData.append('folderName', folderName);
    formData.append('attachmentType', attachmentType);
    formData.append('id', policyId);
    formData.append('category', category);
    formData.append('applicableFrom', applicableFrom);
    if (policyType) {
      formData.append('policyType', policyType);
    }

    return this.apiService.put(url, formData, this.options);
  }
}
