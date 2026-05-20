import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {Observable} from 'rxjs';
import {API_URLS} from '../../constants/api-urls';
import {HttpParams} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class DashboardNewService {
  serviceUrl: string = '';

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

  }

  getAbsentCount(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ABSENT_COUNT}`;
    return this.apiService.get(url, params);
  }

  getWorkLocationCount(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.WORK_LOCATION_COUNT}`;
    return this.apiService.get(url, params);
  }

  getAverageWorkLocationCount(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.WORK_AVERAGE_LOCATION_COUNT}`;
    return this.apiService.get(url, params);
  }

  getAttendanceHourCount(employeeId: number, selectedValue: number): Observable<any> {
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId);
    }
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ATTENDANCE_HOUR_COUNT}`;
    return this.apiService.get(url, params);
  }

  getIsDepartmentHodOrSupervisor(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.DEPARTMENT.IS_DEPARTMENT_OR_SUPERVISOR}`;
    return this.apiService.get(url, params);
  }

  getPerformanceEvaluationAccess(viewedEmployeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('viewedEmployeeId', viewedEmployeeId);
    const url = `${this.serviceUrl}${API_URLS.DEPARTMENT.PERFORMANCE_EVALUATION_ACCESS}`;
    return this.apiService.get(url, params);
  }

  getAttendanceInTimeCount(employeeId: number, selectedValue: number): Observable<any> {
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId);
    }
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.IN_TIME_COUNT}`;
    return this.apiService.get(url, params);
  }

  getLeaveAvailableSpend(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.LEAVE.LEAVE_AVAILABLE_SPEND}`;
    return this.apiService.get(url, params);
  }

  getDailyAttendance(employeeId: number, selectedValue: number): Observable<any> {
    // const params = new HttpParams()
    //   .set('employeeId', employeeId);
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId);
    }
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.DAILY_ATTENDANCE_CHART_ADMIN}`;
    return this.apiService.get(url, params);
  }

  getAverageWorkingHours(employeeId: number, selectedValue: number): Observable<any> {
    // const params = new HttpParams()
    //   .set('employeeId', employeeId);
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId);
    }
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.AVERAGE_WORKING_HOURS}`;
    return this.apiService.get(url, params);
  }

  getArrivalPattern(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ARRIVAL_PATTERN}`;
    return this.apiService.get(url, params);
  }

  getAttendanceSummary(employeeId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ATTENDANCE_SUMMARY}`;
    return this.apiService.get(url, params);
  }

  getAttendanceStatusList(employeeId: number, attendanceStatus: string): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId)
      .set('attendanceStatus', attendanceStatus);
    const url = `${this.serviceUrl}${API_URLS.ATTENDANCE.ATTENDANCE_LIST_INFORMATION}`;
    return this.apiService.get(url, params);
  }

  getMonthlyLeaveDistribution(employeeId: number, selectedValue: number): Observable<any> {
    // const params = new HttpParams()
    //   .set('employeeId', employeeId);
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId);
    }
    const url = `${this.serviceUrl}${API_URLS.LEAVE.MONTHLY_LEAVE_DISTRIBUTION}`;
    return this.apiService.get(url, params);
  }

  getTopEmployee(employeeId: number, sortOrder: string, selectedValue: number): Observable<any> {
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('sortOrder', sortOrder)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('sortOrder', sortOrder);
    }
    const url = `${this.serviceUrl}${API_URLS.LEAVE.GET_TOP_EMPLOYEE}`;
    return this.apiService.get(url, params);
  }

  getTopEmployeesV2(employeeId: number, sortOrder: string, selectedValue: number): Observable<any> {
    let params: HttpParams;
    if (selectedValue !== null) {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('sortOrder', sortOrder)
        .set('month', selectedValue);
    } else {
      params = new HttpParams()
        .set('employeeId', employeeId)
        .set('sortOrder', sortOrder);
    }
    const url = `${this.serviceUrl}${API_URLS.LEAVE.GET_TOP_EMPLOYEE_V2}`;
    return this.apiService.get(url, params);
  }

  getTeamReport(teamName: string): Observable<any> {
    const params = new HttpParams()
      .set('teamName', teamName);
    const url = `${this.serviceUrl}${API_URLS.PROJECT.GET_TEAM_REPORT}`;
    return this.apiService.get(url);
  }

  getTeamReportDetails(projectName: string): Observable<any> {
    const params = new HttpParams()
      .set('projectName', projectName);
    const url = `${this.serviceUrl}/get-team-report-details`;
    return this.apiService.get(url, params);
  }
}
