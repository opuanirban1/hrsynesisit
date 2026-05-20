import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {AlertService} from '../shared-services/alert.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {
  AddressInfo,
  BankInfo,
  EducationInformation, ExperienceInformation, NomineeInformation,
  TrainingAndCertificateInfo,
} from '../../pages/employees/employee-info-request/model';

@Injectable({
  providedIn: 'root',
})
export class EmployeeRequestService {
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

  saveEmployeeBasicInformation(employee): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EMPLOYEE_BASIC_INFO}`;
    return this.apiService.post(url, employee);
  }

  saveNomineeInformation(nomineeInformation: NomineeInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.SAVE_NOMINEE_INFORMATION}`;
    return this.apiService.post(url, nomineeInformation);
  }

  approveNomineeInformation(nomineeInformation: NomineeInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.APPROVE_NOMINEE_INFORMATION}`;
    return this.apiService.post(url, nomineeInformation);
  }

  getNomineeInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_NOMINEE_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  approveEmployeeBasicInformation(employee): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EMPLOYEE_BASIC_INFO_APPROVE}`;
    return this.apiService.post(url, employee);
  }
  rejectEmployeeBasicInformation(employeeInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.REJECT_NOMINEE_INFORMATION}`;
    return this.apiService.post(url, employeeInfo);
  }

  getEmployeeBasicInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_EMPLOYEE_BASIC_INFO}`;
    return this.apiService.get(url, params);
  }

  getEmployeeBasicInformationForList(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_EMPLOYEE_BASIC_INFO_FOR_LIST}`;
    return this.apiService.get(url, params);
  }

  saveExperienceInformation(experienceInformation: ExperienceInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EXPERIENCE_INFORMATION}`;
    return this.apiService.post(url, experienceInformation);
  }

  approveExperienceInformation(experienceInformation: ExperienceInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EXPERIENCE_INFORMATION_APPROVE}`;
    return this.apiService.post(url, experienceInformation);
  }

  getExperienceInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_EXPERIENCE_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  saveEducationInformation(educationInformation: EducationInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EDUCATION_INFORMATION}`;
    return this.apiService.post(url, educationInformation);
  }

  approveEducationInformation(educationInformation: EducationInformation): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EDUCATION_INFORMATION_APPROVE}`;
    return this.apiService.post(url, educationInformation);
  }

  getEducationInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_EDUCATION_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  saveAddressInformation(addressInformation: AddressInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.ADDRESS_INFORMATION}`;
    return this.apiService.post(url, addressInformation);
  }

  approveAddressInformation(addressInformation: AddressInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.ADDRESS_INFORMATION_APPROVE}`;
    return this.apiService.post(url, addressInformation);
  }

  getAddressInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_ADDRESS_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  saveTrainingAndCertificate(trainingAndCertificate: TrainingAndCertificateInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.TRAINING_AND_CERTIFICATE}`;
    return this.apiService.post(url, trainingAndCertificate);
  }

  approveTrainingAndCertificate(trainingAndCertificate: TrainingAndCertificateInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.TRAINING_AND_CERTIFICATE_APPROVE}`;
    return this.apiService.post(url, trainingAndCertificate);
  }

  approve(informationForApproveDto): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.APPROVE}`;
    return this.apiService.post(url, informationForApproveDto);
  }

  getTrainingAndCertificate(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_TRAINING_AND_CERTIFICATE}`;
    return this.apiService.get(url, params);
  }

  saveBank(bankInfo: BankInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.BANK_INFORMATION}`;
    return this.apiService.post(url, bankInfo);
  }

  approveBank(bankInfo: BankInfo): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.REQUEST.BANK_INFORMATION_APPROVE}`;
    return this.apiService.post(url, bankInfo);
  }

  getBank(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.GET_BANK_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  getEmployeeDetailsInformation(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EMPLOYEE_DETAILS_INFO}`;
    return this.apiService.get(url, params);
  }

  getEmployeeProfileDetails(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.REQUEST.EMPLOYEE_PROFILE_DETAILS}`;
    return this.apiService.get(url, params);
  }

}
