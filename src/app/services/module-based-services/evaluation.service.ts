import {Injectable} from '@angular/core';
import {ApiService} from '../shared-services/api.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {AlertService} from '../shared-services/alert.service';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {Observable} from "rxjs";
import {map} from "rxjs/operators";
import {API_URLS} from "../../constants/api-urls";
import {Evaluation} from "../../dto/Evaluation";
import {HttpParams} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class EvaluationService {
  serviceUrl: string = '';
  options: any;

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

  private generateHeaders(): Headers {
    const headers = new Headers();
    headers.append('Content-Type', 'multipart/form-data');
    return headers;
  }

  saveEvaluation(item: Evaluation): Observable<any> {
    return this.apiService.post(this.serviceUrl + API_URLS.EVALUATION.ADD, item);
  }

  saveFile(file: File, evaluatorId: number, evaluationId: number,
           folderName: string, attachmentType?: string): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.ADD_FILE}`;
    this.options = ({
      headers: this.generateHeaders(),
    });
    const formData: FormData = new FormData();
    const metadata = {};

    formData.append('file', file, file.name);
    formData.append('folderName', folderName);
    formData.append('attachmentType', attachmentType);
    formData.append('evaluationId', evaluationId.toString());
    formData.append('evaluatorId', evaluatorId.toString());


    return this.apiService.post(url, formData, this.options);

  }

  search(empId: number, year: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', empId)
      .set('year', year);
    const url = this.serviceUrl + API_URLS.EVALUATION.GET_BY_ID;
    return this.apiService.get(url, params);
  }

  // Cycle Management Methods
  createCycle(cycleData: any): Observable<any> {
    return this.apiService.post(this.serviceUrl + API_URLS.EVALUATION.CYCLE.CREATE, cycleData);
  }

  updateCycle(cycleId: number, cycleData: any): Observable<any> {
    return this.apiService.put(this.serviceUrl + API_URLS.EVALUATION.CYCLE.UPDATE + '/' + cycleId, cycleData);
  }

  deleteCycle(cycleId: number): Observable<any> {
    return this.apiService.delete(this.serviceUrl + API_URLS.EVALUATION.CYCLE.DELETE + '/' + cycleId);
  }

  getAllCycles(): Observable<any> {
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.CYCLE.GET_ALL);
  }

  getEvaluationMetadata(): Observable<any> {
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.CYCLE.METADATA);
  }

  getDepictDefaults(): Observable<any> {
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.CYCLE.DEPICT_DEFAULTS);
  }

  updatePhaseActivation(cycleId: number, data: { goalSettingActive?: boolean; evaluationPhaseActive?: boolean }): Observable<any> {
    return this.apiService.put(this.serviceUrl + API_URLS.EVALUATION.CYCLE.PHASE_ACTIVATION + '/' + cycleId + '/phase-activation', data);
  }

  getProjectList(): Observable<any> {
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.PROJECT_LIST);
  }

  getCycleById(cycleId: number): Observable<any> {
    const params = new HttpParams().set('id', cycleId.toString());
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.CYCLE.GET_BY_ID, params);
  }

  /** GET /cycle/preview-employees - list employees by joining date range (before creating cycle). */
  previewEmployeesByJoiningDate(joiningDateFrom: string, joiningDateTo: string): Observable<any> {
    const params = new HttpParams()
      .set('joiningDateFrom', joiningDateFrom)
      .set('joiningDateTo', joiningDateTo);
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/preview-employees`;
    return this.apiService.get(url, params);
  }

  /** GET /cycle/preview-employees-by-month - list employees by joining month range (1-12). Year is not used. */
  previewEmployeesByJoiningMonth(joiningMonthFrom: number, joiningMonthTo: number): Observable<any> {
    const params = new HttpParams()
      .set('joiningMonthFrom', joiningMonthFrom.toString())
      .set('joiningMonthTo', joiningMonthTo.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/preview-employees-by-month`;
    return this.apiService.get(url, params);
  }

  getEmployeesInCycle(cycleId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/employees`;
    return this.apiService.get(url);
  }

  excludeEmployeeFromCycle(cycleId: number, employeeId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/employees/${employeeId}/exclude`;
    return this.apiService.post(url, {});
  }

  removeExcludeFromCycle(cycleId: number, employeeId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/employees/${employeeId}/exclude`;
    return this.apiService.delete(url);
  }

  includeEmployeeInCycle(cycleId: number, employeeId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/employees/${employeeId}/include`;
    return this.apiService.post(url, {});
  }

  removeIncludeFromCycle(cycleId: number, employeeId: number): Observable<any> {
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/employees/${employeeId}/include`;
    return this.apiService.delete(url);
  }

  /** Uses GET /cycle; maps response to canAccess, hasActiveCycle, isSupervisor, isHod for menu. */
  canAccessPerformanceManagement(): Observable<any> {
    return this.getAllCycles().pipe(
      map((res: any) => {
        const m = res?.replyMessage;
        if (!m) return res;
        if (m.cycles != null) {
          const cycles = m.cycles || [];
          const activeCycle = cycles.find((c: any) => c.isActive);
          return {
            ...res,
            replyMessage: {
              canAccess: true,
              hasActiveCycle: cycles.some((c: any) => c.isActive),
              isSupervisor: !!m.isSupervisor,
              isHod: !!m.isHod,
              cycleId: m.cycleId ?? activeCycle?.id
            }
          };
        }
        return res;
      })
    );
  }

  /** GET /cycle/{cycleId}/evaluation?employeeId=&checkEligibility=true */
  getEvaluationWithEligibility(employeeId: number, cycleId: number): Observable<any> {
    const params = new HttpParams()
      .set('employeeId', employeeId.toString())
      .set('checkEligibility', 'true');
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.CYCLE.GET_EVALUATION}/${cycleId}/evaluation`;
    return this.apiService.get(url, params);
  }

  getEmployeeInfoForEvaluation(employeeId: number): Observable<any> {
    if (!employeeId || employeeId <= 0 || isNaN(employeeId)) {
      throw new Error('Valid employee ID is required');
    }
    const params = new HttpParams().set('employeeId', employeeId.toString());
    const url = this.serviceUrl + API_URLS.EVALUATION.GET_EMPLOYEE_INFO;
    return this.apiService.get(url, params);
  }

  // Functional Performance Methods
  saveFunctionalPerformance(functionalPerformanceData: any, loggedInUserId: number): Observable<any> {
    const params = new HttpParams().set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.SAVE}?${params.toString()}`;
    return this.apiService.post(url, functionalPerformanceData);
  }

  getFunctionalPerformance(employeeId: number, cycleId?: number): Observable<any> {
    let params = new HttpParams().set('employeeId', employeeId.toString());
    if (cycleId) {
      params = params.set('cycleId', cycleId.toString());
    }
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.GET, params);
  }

  updateFunctionalPerformance(evaluationId: number, functionalPerformanceData: any, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.UPDATE}?${params.toString()}`;
    return this.apiService.put(url, functionalPerformanceData);
  }

  deleteFunctionalPerformance(evaluationId: number): Observable<any> {
    const params = new HttpParams().set('evaluationId', evaluationId.toString());
    return this.apiService.delete(
      this.serviceUrl + API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.DELETE,
      undefined,
      params
    );
  }

  updateHodRemarks(evaluationId: number, hodRemarksData: any, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.HOD_REMARKS}?${params.toString()}`;
    return this.apiService.put(url, hodRemarksData);
  }

  revertSelfScoring(evaluationId: number, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.REVERT_SELF_SCORING}?${params.toString()}`;
    return this.apiService.put(url, {});
  }

  hodRevertToSupervisor(evaluationId: number, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.HOD_REVERT_TO_SUPERVISOR}?${params.toString()}`;
    return this.apiService.put(url, {});
  }

  hrRevertToHod(evaluationId: number, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.HR_REVERT_TO_HOD}?${params.toString()}`;
    return this.apiService.put(url, {});
  }

  hrRevertToEmployee(evaluationId: number, loggedInUserId: number): Observable<any> {
    const params = new HttpParams()
      .set('evaluationId', evaluationId.toString())
      .set('loggedInUserId', loggedInUserId.toString());
    const url = `${this.serviceUrl}${API_URLS.EVALUATION.FUNCTIONAL_PERFORMANCE.HR_REVERT_TO_EMPLOYEE}?${params.toString()}`;
    return this.apiService.put(url, {});
  }

  getSupervisorDashboard(supervisorId: number, cycleId?: number): Observable<any> {
    let params = new HttpParams().set('supervisorId', supervisorId.toString());
    if (cycleId) {
      params = params.set('cycleId', cycleId.toString());
    }
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.SUPERVISOR_DASHBOARD, params);
  }

  getHodDashboard(hodId: number, cycleId?: number): Observable<any> {
    let params = new HttpParams().set('hodId', hodId.toString());
    if (cycleId) {
      params = params.set('cycleId', cycleId.toString());
    }
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.HOD_DASHBOARD, params);
  }

  getHrDashboard(cycleId: number): Observable<any> {
    const params = new HttpParams().set('cycleId', cycleId.toString());
    return this.apiService.get(this.serviceUrl + API_URLS.EVALUATION.HR_DASHBOARD, params);
  }
}
