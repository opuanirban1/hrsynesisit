import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {AlertService} from '../shared-services/alert.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class LeaveService {
  serviceUrl: string = '';

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

  }

  /** submit leave applictaion**/
  submitLeaveApplication(value): Observable<any> {

    let fromDate = new Date(value.applicableFrom);
    fromDate = new Date(fromDate.getTime() + Math.abs(fromDate.getTimezoneOffset() * 60000));

    let toDate = new Date(value.applicableTo);
    toDate = new Date(toDate.getTime() + Math.abs(toDate.getTimezoneOffset() * 60000));


    const leaveTypeRequest = {
      employeeId: value.employeeId,
      employeeName: value.employeeName,
      leaveTypeId: value.leaveType,
      applicableFrom: fromDate,
      applicableTo: toDate,
      noOfDays: value.noOfDays,
      casualLeaveType: value.casualLeaveType,
      casualLeaveHalfTime: value.casualLeaveHalfTime,
      casualLeaveDate: value.casualLeaveDate,
      applicableDates: value.applicableDates,
      file: value.file,
      fileType: value.fileType,
      fileName: value.fileName,
      remarks: value.remarks,
      id: value.id,
    };

    const url = `${this.serviceUrl}${API_URLS.LEAVE.SUBMIT_LEAVE_APPLICATION}`;
    return this.apiService.post(url, leaveTypeRequest);
  }

  /** submit leave applictaion**/
  submitAllLeaveApplication(value): Observable<any> {

    // let fromDate = new Date(value.applicableFrom);
    // fromDate = new Date(fromDate.getTime() + Math.abs(fromDate.getTimezoneOffset() * 60000));
    //
    // let toDate = new Date(value.applicableTo);
    // toDate = new Date(toDate.getTime() + Math.abs(toDate.getTimezoneOffset() * 60000));


    const leaveTypeRequest = {
      employeeId: value.employeeId,
      employeeName: value.employeeName,
      leaveTypeId: value.leaveType,
      applicableFrom: value.applicableFrom,
      applicableTo: value.applicableTo,
      noOfDays: 1,
      casualLeaveType: value.casualLeaveType,
      casualLeaveHalfTime: value.casualLeaveHalfTime,
      casualLeaveDate: value.casualLeaveDate,
      applicableDates: value.applicableDates,
      remarks: value.remarks,
    };

    const url = `${this.serviceUrl}${API_URLS.LEAVE.SUBMIT_ALL_LEAVE_APPLICATION}`;
    return this.apiService.post(url, leaveTypeRequest);
  }

  getLeaveApplication() {
    const url = `${this.serviceUrl}${API_URLS.LEAVE.SUBMIT_LEAVE_APPLICATION}`;
    return this.apiService.get(url);
  }

  getLeaveHistoryById(userId) {
    const url = `${this.serviceUrl}${API_URLS.LEAVE.LEAVE_APPLICATION_HISTORY}?employeeId=${userId}`;
    return this.apiService.get(url);
  }

  getLeaveType() {
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_LEAVE_TYPE}`;
    return this.apiService.get(url);
  }

  isLeaveBalanceHave(employeeId: any) {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = this.serviceUrl + `${API_URLS.LEAVE.IS_LEAVE_BALANCE}`;
    return this.apiService.get(url, params);
  }

  saveLeaveBalance(leaveBalance): Observable<any> {
    // const params = new HttpParams()
    //   .set('leaveApplicationId', id)
    //   .set('status', status)
    //   .set('employeeId', employeeId);
    const url = this.serviceUrl + API_URLS.LEAVE.SAVE_LEAVE_BALANCE;
    return this.apiService.post(url, leaveBalance);
  }

  leaveApprove(leaveApproveRequest): Observable<any> {
    // const params = new HttpParams()
    //   .set('leaveApplicationId', id)
    //   .set('status', status)
    //   .set('employeeId', employeeId);
    const url = this.serviceUrl + API_URLS.LEAVE.LEAVE_APPROVE;
    return this.apiService.post(url, leaveApproveRequest);
  }

  leaveCancel(leaveCancelRequest): Observable<any> {
    const url = this.serviceUrl + API_URLS.LEAVE.LEAVE_CANCEL;
    return this.apiService.post(url, leaveCancelRequest);
  }

  // getLeaveApplicationsBySupervisor(id: number): Observable<any> {
  //   const params = new HttpParams()
  //     .set('id', id);
  //   const url = this.serviceUrl + `${API_URLS.LEAVE.GET_BY_SUPERVISOR}`;
  //   return this.apiService.get(url, params);
  // }
  getLeaveApplicationsBySupervisor(id: number, status: any, isMyTeam: boolean): Observable<any> {
    const params = new HttpParams()
      .set('id', id)
      .set('status', status)
      .set('isMyTeam', isMyTeam);
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_BY_SUPERVISOR}`;
    return this.apiService.get(url, params);
  }

  getLeaveApplicationsByEmployee(id: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', id);
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_BY_EMPLOYEE}`;
    return this.apiService.get(url, params);
  }

  getLeaveBalanceByEmployeeId(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_LEAVE_BALANCE}`;
    return this.apiService.get(url, params);
  }

  getLeaveTypeBalanceByEmployeeId(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_LEAVE_TYPE_BALANCE}`;
    return this.apiService.get(url, params);
  }

  getAllLeaveApplications(): Observable<any> {
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_ALL_LEAVE_REQUEST}`;
    return this.apiService.get(url);
  }

  getAllLeaveApplicationsByParam(params?: {
    fromDate?: string;
    toDate?: string;
    employeeId?: string,
    leaveType?: string,
    leaveStatusId?: string
  }): Observable<any> {
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_ALL_LEAVE_REQUEST_BY_PARAM}`;
    const queryParams = new URLSearchParams();

    if (params?.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params?.toDate) queryParams.append('toDate', params.toDate);
    if (params?.employeeId) queryParams.append('employeeId', params.employeeId);
    if (params?.leaveType) queryParams.append('leaveType', params.leaveType);
    if (params?.leaveStatusId) queryParams.append('leaveStatusId', params.leaveStatusId);


    return this.apiService.get(`${url}?${queryParams.toString()}`);
  }

  getLeaveApplicationsReport(params?: {
    fromDate?: string;
    toDate?: string;
    employeeId?: string,
    leaveType?: string,
    leaveStatusId?: string
  }): Observable<any> {
    const url = this.serviceUrl + `${API_URLS.LEAVE.GET_LEAVE_HISTORY_REPORT}`;
    const queryParams = new URLSearchParams();

    if (params?.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params?.toDate) queryParams.append('toDate', params.toDate);
    if (params?.employeeId) queryParams.append('employeeId', params.employeeId);
    if (params?.leaveType) queryParams.append('leaveType', params.leaveType);
    if (params?.leaveStatusId) queryParams.append('leaveStatusId', params.leaveStatusId);

    return this.apiService.get(`${url}?${queryParams.toString()}`);
  }

  getLeaveApplicationById(id: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.LEAVE.GET_LEAVE_APPLICATION}?id=${id}`;
    return this.apiService.get(url);
  }

  updateLeaveApplication(id: number, leaveApplication: any): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.LEAVE.UPDATE_LEAVE_APPLICATION}?id=${id}`;
    return this.apiService.put(url, leaveApplication);
  }

  leaveApproveBulk(leaveApproveRequest): Observable<any> {
    const url = this.serviceUrl + API_URLS.LEAVE.LEAVE_APPROVE_BULK;
    return this.apiService.post(url, leaveApproveRequest);
  }
}
