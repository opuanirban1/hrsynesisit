import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NbDialogService } from '@nebular/theme';
import { EvaluationService } from '../../../services/module-based-services/evaluation.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { forkJoin, of } from 'rxjs';
import { switchMap, catchError, map } from 'rxjs/operators';
import { HodEvaluationModalComponent } from '../hod-evaluation-modal/hod-evaluation-modal.component';

interface EmployeeEvaluationStatus {
  employeeId: number;
  employeeName: string;
  designation: string;
  department: string;
  evaluationStatus: string;
  evaluationId: number | null;
  evaluationDate: string | null;
  isEligibleForCycle?: boolean;
  eligibilityMessage?: string;
  eligibleForNextCycle?: boolean;
  nextCycleMessage?: string;
  hodReverted?: boolean;
  hrReverted?: boolean;
}

interface SupervisorDashboardData {
  supervisorId: number;
  supervisorName: string;
  cycleId: number;
  cycleName: string;
  phase: string;
  year: number;
  employees: EmployeeEvaluationStatus[];
}

@Component({
  selector: 'ngx-performance-evaluation-supervisor-dashboard',
  templateUrl: './performance-evaluation-supervisor-dashboard.component.html',
  styleUrls: ['./performance-evaluation-supervisor-dashboard.component.scss']
})
export class PerformanceEvaluationSupervisorDashboardComponent implements OnInit {

  dashboardData: SupervisorDashboardData | null = null;
  employees: EmployeeEvaluationStatus[] = [];
  loading = false;
  userId: any = null;
  errorMessage: string | null = null;
  isHod = false;

  /** True when the user is HOD AND also a direct supervisor of some employees. */
  isSupervisorAlso = false;

  supervisorDashboardData: SupervisorDashboardData | null = null;
  hodDashboardData: SupervisorDashboardData | null = null;
  supervisorEmployees: EmployeeEvaluationStatus[] = [];
  hodEmployees: EmployeeEvaluationStatus[] = [];
  supervisorSearchQuery = '';
  hodSearchQuery = '';

  // Legacy summary counts (used when single-role view)
  totalEmployees = 0;
  completedCount = 0;
  draftCount = 0;
  notStartedCount = 0;

  employeeListSearchQuery = '';

  constructor(
    private evaluationService: EvaluationService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private router: Router,
    private dialogService: NbDialogService
  ) {
    this.userId = this.authService.getUser();
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    if (!this.userId?.id) {
      this.errorMessage = 'Unable to identify logged-in user.';
      return;
    }

    this.loading = true;
    this.errorMessage = null;
    this.employeeListSearchQuery = '';
    this.supervisorSearchQuery = '';
    this.hodSearchQuery = '';
    this.isSupervisorAlso = false;
    this.supervisorEmployees = [];
    this.hodEmployees = [];

    this.evaluationService.canAccessPerformanceManagement().pipe(
      switchMap((accessRes: any) => {
        const msg = accessRes?.replyMessage;
        this.isHod = !!msg?.isHod;
        const cycleId = msg?.cycleId;

        if (this.isHod) {
          const hod$ = this.evaluationService.getHodDashboard(this.userId.id, cycleId);
          const sup$ = this.evaluationService.getSupervisorDashboard(this.userId.id, cycleId).pipe(
            catchError(() => of(null))
          );
          return forkJoin([hod$, sup$]);
        }

        return this.evaluationService.getSupervisorDashboard(this.userId.id, cycleId).pipe(
          map(res => [null, res])
        );
      })
    ).subscribe(
      (results: any[]) => {
        const [hodRes, supRes] = results;

        if (this.isHod) {
          // Process HOD data
          if (hodRes && (hodRes.isSuccess || hodRes.success) && hodRes.replyMessage) {
            const data = hodRes.replyMessage;
            this.hodDashboardData = {
              supervisorId: data.hodId,
              supervisorName: data.hodName,
              cycleId: data.cycleId,
              cycleName: data.cycleName,
              phase: data.phase,
              year: data.year,
              employees: data.employees || []
            };
            this.hodEmployees = this.hodDashboardData.employees;
            this.dashboardData = this.hodDashboardData;
          }

          // Process supervisor data (HOD may also be a direct supervisor)
          if (supRes && (supRes.isSuccess || supRes.success) && supRes.replyMessage) {
            const data = supRes.replyMessage;
            this.supervisorDashboardData = {
              supervisorId: data.supervisorId ?? data.hodId,
              supervisorName: data.supervisorName ?? data.hodName,
              cycleId: data.cycleId,
              cycleName: data.cycleName,
              phase: data.phase,
              year: data.year,
              employees: data.employees || []
            };
            this.supervisorEmployees = this.supervisorDashboardData.employees;
            this.isSupervisorAlso = this.supervisorEmployees.length > 0;
          }

          // Single-role fallback: set legacy arrays for non-tabbed view
          if (!this.isSupervisorAlso) {
            this.employees = this.hodEmployees;
            this.calculateSummary();
          }
        } else {
          // Pure supervisor
          if (supRes && (supRes.isSuccess || supRes.success) && supRes.replyMessage) {
            const data = supRes.replyMessage;
            this.dashboardData = {
              supervisorId: data.supervisorId ?? data.hodId,
              supervisorName: data.supervisorName ?? data.hodName,
              cycleId: data.cycleId,
              cycleName: data.cycleName,
              phase: data.phase,
              year: data.year,
              employees: data.employees || []
            };
            this.employees = this.dashboardData.employees;
            this.calculateSummary();
          } else {
            this.errorMessage = supRes?.replyMessage || 'Failed to load dashboard data.';
            this.employees = [];
          }
        }

        this.loading = false;
      },
      (error) => {
        console.error('Error loading dashboard:', error);
        const errorMsg = error?.error?.replyMessage || error?.error?.message || error?.message || 'Failed to load dashboard.';
        this.errorMessage = errorMsg;
        this.loading = false;
        this.employees = [];
      }
    );
  }

  calculateSummary(): void {
    this.totalEmployees = this.employees.length;
    this.completedCount = this.employees.filter(e => e.evaluationStatus === 'SUBMITTED').length;
    this.draftCount = this.employees.filter(e => e.evaluationStatus === 'DRAFT').length;
    this.notStartedCount = this.employees.filter(e => e.evaluationStatus === 'NOT_STARTED').length;
  }

  getSummary(list: EmployeeEvaluationStatus[]) {
    return {
      total: list.length,
      completed: list.filter(e => e.evaluationStatus === 'SUBMITTED').length,
      draft: list.filter(e => e.evaluationStatus === 'DRAFT').length,
      notStarted: list.filter(e => e.evaluationStatus === 'NOT_STARTED').length,
    };
  }

  getCompletionPct(list: EmployeeEvaluationStatus[]): number {
    if (list.length === 0) return 0;
    const done = list.filter(e => e.evaluationStatus === 'SUBMITTED').length;
    return Math.round((done / list.length) * 100);
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'SUBMITTED': return 'Submitted';
      case 'DRAFT': return 'Draft';
      case 'NOT_STARTED': return 'Not Started';
      default: return status;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SUBMITTED': return 'status-submitted';
      case 'DRAFT': return 'status-draft';
      case 'NOT_STARTED': return 'status-not-started';
      default: return '';
    }
  }

  /**
   * @param asHod - true when called from HOD tab (open HOD modal), false for supervisor tab (navigate to form)
   */
  viewEvaluation(employee: EmployeeEvaluationStatus, asHod: boolean): void {
    if (employee.isEligibleForCycle === false) {
      const msg = employee.eligibilityMessage || 'This employee is not eligible for this cycle.';
      const nextMsg = employee.nextCycleMessage ? ` ${employee.nextCycleMessage}` : '';
      this.alertService.showWarningAlert(msg + nextMsg);
      return;
    }

    const cycleId = this.hodDashboardData?.cycleId ?? this.supervisorDashboardData?.cycleId ?? this.dashboardData?.cycleId;

    if (asHod) {
      this.dialogService.open(HodEvaluationModalComponent, {
        context: {
          employeeId: employee.employeeId,
          cycleId,
          employeeName: employee.employeeName,
          evaluationStatus: employee.evaluationStatus
        },
        dialogClass: 'hod-evaluation-dialog',
        closeOnBackdropClick: false
      }).onClose.subscribe((saved) => {
        if (saved) {
          this.loadDashboard();
        }
      });
    } else {
      const queryParams: any = { employeeId: employee.employeeId };
      if (cycleId) {
        queryParams.cycleId = cycleId;
      }
      this.router.navigate(['/pages/performance-evaluation'], { queryParams });
    }
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  }

  getCompletionPercentage(): number {
    if (this.totalEmployees === 0) return 0;
    return Math.round((this.completedCount / this.totalEmployees) * 100);
  }

  getFilteredEmployeeList(): EmployeeEvaluationStatus[] {
    if (!this.employees.length) return [];
    const q = (this.employeeListSearchQuery || '').trim().toLowerCase();
    if (!q) return this.employees;
    return this.employees.filter(emp => {
      const name = (emp.employeeName || '').toLowerCase();
      const designation = (emp.designation || '').toLowerCase();
      const department = (emp.department || '').toLowerCase();
      const status = this.getStatusLabel(emp.evaluationStatus).toLowerCase();
      return name.includes(q) || designation.includes(q) || department.includes(q) || status.includes(q);
    });
  }

  getFilteredSupervisorList(): EmployeeEvaluationStatus[] {
    const q = (this.supervisorSearchQuery || '').trim().toLowerCase();
    if (!q) return this.supervisorEmployees;
    return this.supervisorEmployees.filter(emp => {
      const name = (emp.employeeName || '').toLowerCase();
      const designation = (emp.designation || '').toLowerCase();
      const department = (emp.department || '').toLowerCase();
      const status = this.getStatusLabel(emp.evaluationStatus).toLowerCase();
      return name.includes(q) || designation.includes(q) || department.includes(q) || status.includes(q);
    });
  }

  getFilteredHodList(): EmployeeEvaluationStatus[] {
    const q = (this.hodSearchQuery || '').trim().toLowerCase();
    if (!q) return this.hodEmployees;
    return this.hodEmployees.filter(emp => {
      const name = (emp.employeeName || '').toLowerCase();
      const designation = (emp.designation || '').toLowerCase();
      const department = (emp.department || '').toLowerCase();
      const status = this.getStatusLabel(emp.evaluationStatus).toLowerCase();
      return name.includes(q) || designation.includes(q) || department.includes(q) || status.includes(q);
    });
  }
}
