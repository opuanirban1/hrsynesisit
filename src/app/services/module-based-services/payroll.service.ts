import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {AlertService} from '../shared-services/alert.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class PayrollService {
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

  getAllowanceType(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.GET_ALLOWANCE_TYPE}`;
    return this.apiService.get(url);
  }

  getAllowanceDependency(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.GET_ALLOWANCE_DEPENDANCY}`;
    return this.apiService.get(url);
  }

  getSalaryHeadList(head?: any, type?: any, dependency?: any): Observable<any> {
    const params = new HttpParams()
      .set('salaryHead', head)
      .set('allowanceType', type)
      .set('dependency', dependency);
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.GET_SALARY_HEAD}`;
    return this.apiService.get(url, params);
  }

  getAllSbu(): Observable<any> {
    return this.apiService.get(`${this.serviceUrl}${API_URLS.PAYROLL.GET_ALL_SBU}`);
  }

  getSubSbuById(id): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EMPLOYEE.GET_ALL_SUB_SBU}/${id}`;
    return this.apiService.get(url);
  }

  saveSalaryConfig(config): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.SAVE_SALARY_CONFIG}`;
    return this.apiService.post(url, config);
  }

  getCategorizedSalaryConfig(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.GET_CATEGORIZED_SALARY_CONFIG}`;
    return this.apiService.get(url);
  }

  getSalaryConfig(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.GET_SALARY_CONFIG}`;
    return this.apiService.get(url);
  }

  processSalary(month, year, type): Observable<any> {
    const params = new HttpParams()
      .set('month', month)
      .set('year', year)
      .set('type', type);
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.SALARY_PROCESS.PROCESS_SALARY}`;
    return this.apiService.get(url, params);
  }

  updateSalaryRecord(value): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.SALARY_PROCESS.UPDATE_SALARY}`;
    return this.apiService.post(url, value);
  }

  submitLoanRequest(value): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.LOAN.REQUEST}`;
    return this.apiService.post(url, value);
  }

  getAllLoanList(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.LOAN.GET_ALL_LOANS}`;
    return this.apiService.get(url);
  }

  getLoanBySalaryId(salaryId: number): Observable<any> {
    const params = new HttpParams()
      .set('id', salaryId);
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.LOAN.GET_BY_SALARY_ID}`;
    return this.apiService.get(url, params);
  }

  processBonus(value: any): Observable<any> {
    const date = new Date(value.cutOffDate.toString()).toISOString().slice(0, 10);
    const params = new HttpParams()
      .set('festival', value.festival)
      .set('cutOffDate', date);
    const url = `${this.serviceUrl}${API_URLS.PAYROLL.BONUS.PROCESS_BONUS}`;
    return this.apiService.get(url, params);

  }
}
