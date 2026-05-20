import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {AlertService} from '../shared-services/alert.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {API_URLS} from '../../constants/api-urls';
import {Observable} from 'rxjs';
import {HttpParams} from '@angular/common/http';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  serviceUrl: string = '';

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private http: HttpClient
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

  }

  updateAttendance(item): Observable<any> {
    return this.apiService.post(this.serviceUrl + API_URLS.ATTENDANCE.UPDATE_ATTENDANCE, item);
  }

  getMonthlyReport(year: string, month: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.MONTHLY_ATTENDANCE}month=${month}&year=${year}`;
    return this.apiService.get(url);
  }

  updateAttendanceRequest(value: any) {
    return this.apiService.post(this.serviceUrl + API_URLS.ATTENDANCE.UPDATE_REQUEST, value);
  }

  attendanceRequest(value: any) {
    return this.apiService.post(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_REQUEST, value);
  }

  getUpdateAttendanceRequestList(isMyTeam: boolean) {
    const params = new HttpParams()
      .set('isMyTeam', isMyTeam);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.REQUEST_LIST}`;
    return this.apiService.get(url, params);
  }

  getUpdateAttendanceRequestListBySupervisor(id) {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.REQUEST_LIST}/${id}`;
    return this.apiService.get(url);
  }

  getAttendanceRequestList(id) {
    const params = new HttpParams()
      .set('employeeId', id);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ATTENDANCE_REQUEST_LIST}`;
    return this.apiService.get(url, params);
  }

  getDailyAttendanceFilter(attendanceDate: any, isMyTeam: boolean) {
    const params = new HttpParams()
      .set('attendanceDate', attendanceDate)
      .set('isMyTeam', isMyTeam);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.DAILY_ATTENDANCE_FILTER}`;
    return this.apiService.get(url, params);
  }

  getMonthlyJobCard(employeeId: number, month: number, year: string): Observable<any> {
    const params = new HttpParams()
      .set('employeeID', employeeId)
      .set('month', month)
      .set('year', year);

    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.JOB_CARD}`;
    return this.apiService.get(url, params);
  }

  getAttendanceById(id) {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.GET_BY_ID}`;
    const params = new HttpParams()
      .set('id', id);
    return this.apiService.get(url, params);
  }

  getAttendanceByEmployeeId(employeeId) {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.GET_BY_EMPLOYEE_ID}`;
    const params = new HttpParams()
      .set('employeeId', employeeId);
    return this.apiService.get(url, params);
  }

  attendanceApprove(attendanceApproveRequest): Observable<any> {
    const url = this.serviceUrl + API_URLS.ATTENDANCE.REQUEST_APPROVE;
    return this.apiService.post(url, attendanceApproveRequest);
  }

  attendanceApproveBulk(attendanceApproveRequestList): Observable<any> {
    const url = this.serviceUrl + API_URLS.ATTENDANCE.REQUEST_APPROVE_BULK;
    return this.apiService.post(url, attendanceApproveRequestList);
  }

  backup(date) {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.BACKUP}/${date}`;
    return this.apiService.get(url);
  }

  getCallCenterAttendance(
    employeeId?: number,
    fromDate?: string,
    toDate?: string,
    shift?: string,
    month?: string,
    userUniqueId?: string,
    center?: string): Observable<any> {
    let url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE}`;
    let params = new HttpParams();

    if (employeeId) {
      params = params.set('employeeId', employeeId.toString());
    }
    if (fromDate) {
      params = params.set('fromDate', fromDate);
    }
    if (toDate) {
      params = params.set('toDate', toDate);
    }
    if (shift) {
      params = params.set('shift', shift);
    }
    if (month) {
      params = params.set('month', month);
    }
    if (userUniqueId) {
      params = params.set('userUniqueId', userUniqueId);
    }
    if (center) {
      params = params.set('center', center);
    }

    return this.apiService.get(url, params);
  }

  getCallCenterAttendanceById(ids: string): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_BY_IDS}`;
    const params = new HttpParams().set('ids', ids);
    return this.apiService.get(url, params);
  }

  updateCallCenterAttendance(data: any[]): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.UPDATE_CALL_CENTER_ATTENDANCE}`;
    return this.apiService.post(url, data);
  }

  updateCallCenterAttendanceById(id: number, data: any): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.UPDATE_CALL_CENTER_ATTENDANCE}/${id}`;
    return this.apiService.put(url, data);
  }

  getCallCenterUsers(): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_USERS}`;
    return this.apiService.get(url);
  }

  saveCallCenterAttendance(attendanceData: any): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_SAVE}`;
    return this.apiService.post(url, attendanceData);
  }

  getCallCenterProfiles(center?: string): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_PROFILES}`;
    let params = new HttpParams();

    if (center) {
      params = params.set('center', center);
    }

    return this.apiService.get(url, params);
  }

  updateCallCenterProfileStatus(id: number, status: boolean): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_PROFILE_STATUS_UPDATE}/${id}/${status}`;
    return this.apiService.put(url, null);
  }

  downloadCallCenterAttendance(
    employeeId?: number,
    fromDate?: string,
    toDate?: string,
    shift?: string,
    month?: string,
    userUniqueId?: string,
    center?: string
  ): Observable<any> {
    let url = `${this.serviceUrl}${API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_DATA_DOWNLOAD}`;
    let params = new HttpParams();

    if (employeeId) {
      params = params.set('employeeId', employeeId.toString());
    }
    if (fromDate) {
      params = params.set('fromDate', fromDate);
    }
    if (toDate) {
      params = params.set('toDate', toDate);
    }
    if (shift) {
      params = params.set('shift', shift);
    }
    if (month) {
      params = params.set('month', month);
    }
    if (userUniqueId) {
      params = params.set('userUniqueId', userUniqueId);
    }
    if (center) {
      params = params.set('center', center);
    }

    return this.apiService.get(url, params);
  }

  getLandCallCenterAttendanceSummary(
    ccUserId: number | null,
    fromDate: string,
    toDate: string,
    userUniqueId?: string | null
  ): Observable<any> {
    let url = `${this.serviceUrl}${API_URLS.ATTENDANCE.LAND_CALL_CENTER_ATTENDANCE_SUMMARY}`;
    let params = new HttpParams()
      .set('fromDate', fromDate)
      .set('toDate', toDate);

    if (ccUserId && ccUserId > 0) {
      params = params.set('ccUserId', ccUserId.toString());
    }

    if (userUniqueId && userUniqueId.trim()) {
      params = params.set('userUniqueId', userUniqueId);
    }

    return this.apiService.get(url, params);
  }

  getLandCallCenterAttendanceDetails(
    ccUserId: number,
    attDate: string
  ): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.LAND_CALL_CENTER_ATTENDANCE_DETAILS}`;
    const params = new HttpParams()
      .set('ccUserId', ccUserId.toString())
      .set('attDate', attDate);

    return this.apiService.get(url, params);
  }

  updateLandCallCenterAttendance(
    id: number,
    inTime: string,
    outTime: string
  ): Observable<any> {
    const url = `${this.serviceUrl}/land-call-center-attendance`;
    const body = {
      id: id,
      inTime: inTime,
      outTime: outTime
    };

    return this.apiService.put(url, body);
  }

  getOutstationLocation(attendanceId: number): Observable<any> {
    const params = new HttpParams()
      .set('attendanceId', attendanceId);
    const url = `${this.serviceUrl}${API_URLS.OUTSTATION.GET_OUTSTATION_REQUEST}`;
    return this.apiService.get(url, params);
  }

  saveOutstationAttendance(requestData: any): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.OUTSTATION.SAVE_OUTSTATION}`;
    return this.apiService.post(url, requestData);
  }

  getDailyInOutTimes(employeeId: number, fromDate: string, toDate: string): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId.toString())
      .set('fromDate', fromDate)
      .set('toDate', toDate);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.DAILY_IN_OUT_TIMES}`;
    return this.apiService.get(url, params);
  }
}
