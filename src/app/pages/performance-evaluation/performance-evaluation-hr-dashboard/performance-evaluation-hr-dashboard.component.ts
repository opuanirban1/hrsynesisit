import { Component, OnInit, ViewChild, TemplateRef, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { EvaluationService } from '../../../services/module-based-services/evaluation.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { EmployeeService } from '../../../services/module-based-services/employee.service';
import { NbDialogService, NbDialogRef } from '@nebular/theme';
import { forkJoin } from 'rxjs';

export interface PerformanceBand {
  code: string;
  label: string;
  minScore: number | null; // null = no lower bound
  maxScore: number | null; // null = no upper bound
}

export interface DepictTrait {
  name: string;
  maxScore: number;
}

export interface DepictConfig {
  id?: number;
  categoryCode: string;
  categoryName: string;
  behavioralTraits: DepictTrait[];
  maxScore?: number; // auto-computed as sum of trait maxScores
  serialNumber?: number;
}

export interface EmployeeInCycleItem {
  id: number;
  fullName: string;
  joiningDate: string;
  departmentName: string | null;
  designationName: string | null;
  source?: string; // 'BY_RANGE' | 'INCLUDED'
}

export interface HrEmployeeEvaluationItem {
  employeeId: number;
  employeeName: string;
  designation: string | null;
  department: string | null;
  supervisorName: string | null;
  workflowStage: string;
  evaluationStatus: string;
  evaluationId: number | null;
  evaluationDate: string | null;
  isEligibleForCycle?: boolean;
  eligibilityMessage?: string;
  hrReverted?: boolean;
  hrRevertedToEmployee?: boolean;
}

export interface DepartmentStat {
  department: string;
  total: number;
  stageCounts: Record<string, number>;
  completionPct: number;
}

interface Cycle {
  id?: number;
  cycleName: string;
  evaluationStartDate: string;
  evaluationEndDate: string;
  joiningDateFrom?: string;
  joiningDateTo?: string;
  joiningMonthFrom?: number;
  joiningMonthTo?: number;
  phase: string; // HOLD or LIVE
  effectivePhase?: string; // HOLD | GOAL_SETTING | EVALUATION | BOTH (computed by backend)
  goalSettingActive?: boolean;
  evaluationPhaseActive?: boolean;
  goalSettingStartDate?: string;
  goalSettingEndDate?: string;
  evaluationPhaseStartDate?: string;
  evaluationPhaseEndDate?: string;
  year: number;
  isActive?: boolean;
  depictConfigs?: DepictConfig[];
  performanceBands?: PerformanceBand[];
  behavioralCompetencyBands?: PerformanceBand[];
  createdBy?: number;
  createdAt?: string;
  updatedBy?: number;
  updatedAt?: string;
  excludedEmployeeIds?: number[];
  includedEmployeeIds?: number[];
}

@Component({
  selector: 'ngx-performance-evaluation-hr-dashboard',
  templateUrl: './performance-evaluation-hr-dashboard.component.html',
  styleUrls: ['./performance-evaluation-hr-dashboard.component.scss']
})
export class PerformanceEvaluationHrDashboardComponent implements OnInit {

  cycles: Cycle[] = [];
  activeCycle: Cycle | null = null;
  loading = false;
  showCreateForm = false;
  editingCycle: Cycle | null = null;
  creatorNames: Map<number, string> = new Map(); // Map to store employee names by ID

  cycleForm: Cycle = this.getEmptyCycleForm();

  @ViewChild('createCycleModalTemplate') createCycleModalTemplate!: TemplateRef<any>;
  @ViewChild('confirmEmployeesModalTemplate') confirmEmployeesModalTemplate!: TemplateRef<any>;
  @ViewChild('deleteCycleModalTemplate') deleteCycleModalTemplate!: TemplateRef<any>;
  @ViewChild('trackingSection') trackingSectionRef!: ElementRef<HTMLElement>;
  createDialogRef: NbDialogRef<any> | null = null;
  confirmDialogRef: NbDialogRef<any> | null = null;
  archiveDialogRef: NbDialogRef<any> | null = null;

  cycleToArchive: Cycle | null = null;
  archiveConfirmText = '';

  /** For confirm (second) modal: preview list with remove/add */
  previewedEmployees: EmployeeInCycleItem[] = [];
  excludedIdsFromPreview: number[] = [];
  includedEmployees: EmployeeInCycleItem[] = [];
  allEmployeesForAdd: { id: number; fullName: string }[] = [];
  loadingPreview = false;
  selectedEmployeeIdToAdd: number | null = null;
  employeeSearchInput = '';

  /** After create: show employees in cycle (optional) */
  showEmployeesInModal = false;
  employeesInCycle: EmployeeInCycleItem[] = [];
  loadingEmployeesInCycle = false;
  createdCycleId: number | null = null;

  /** Edit mode: manage employees in the cycle being edited */
  editCycleEmployees: EmployeeInCycleItem[] = [];
  loadingEditCycleEmployees = false;
  editEmployeeSearchInput = '';
  showEditEmployeesSection = false;

  /** Evaluation tracking (HR dashboard) */
  selectedCycleIdForTracking: number | null = null;
  hrDashboardData: { employees: HrEmployeeEvaluationItem[]; stageCounts: Record<string, number>; cycleName?: string; phase?: string; year?: number } | null = null;
  loadingHrDashboard = false;
  employeeListSearchQuery = '';

  /** Employee summary modal */
  @ViewChild('employeeSummaryModalTemplate') employeeSummaryModalTemplate!: TemplateRef<any>;
  selectedEmpSummary: HrEmployeeEvaluationItem | null = null;
  empSummaryDialogRef: NbDialogRef<any> | null = null;
  loadingEmpSummary = false;
  empSummaryEvalData: any = null;

  readonly workflowStageOrder = [
    'NOT_STARTED',
    'EMPLOYEE_FILLS_UP',
    'EMPLOYEE_SUBMITTED',
    'SUPERVISOR_SCORED',
    'HOD_APPROVED'
  ];

  phases = [
    { value: 'HOLD', label: 'Hold' },
    { value: 'LIVE', label: 'Live' }
  ];

  cycleTypes = [
    { value: 'A', label: 'Cycle A (Jan-Dec)' },
    { value: 'B', label: 'Cycle B (Jul-Jun)' }
  ];

  monthOptions = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' },
    { value: 3, label: 'March' }, { value: 4, label: 'April' },
    { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' },
    { value: 9, label: 'September' }, { value: 10, label: 'October' },
    { value: 11, label: 'November' }, { value: 12, label: 'December' }
  ];

 
  userRole: string = '';
  
  loggedInUserEmployeeId: number | null = null;

  /** Set to false to re-enable the delete action on cycle cards. */
  readonly isCycleDeleteDisabled = false;

  constructor(
    private evaluationService: EvaluationService,
    private alertService: AlertService,
    private employeeService: EmployeeService,
    private dialogService: NbDialogService,
    private router: Router,
    private authService: AuthenticationService
  ) { }

  ngOnInit(): void {
    this.userRole = this.authService.getRole() || '';
    const user = this.authService.getUser() as any;
    this.loggedInUserEmployeeId = user?.id ?? null;
    this.loadCycles();
  }

  /**
   * HR users cannot change the DEPICT framework (category codes, traits, max scores) when updating an existing cycle.
   * Admins may still edit. Creating a new cycle (modal) is unchanged.
   */
  get isDepictFrameworkReadOnlyOnEdit(): boolean {
    return this.userRole === 'HR' && !!this.editingCycle;
  }

  loadCycles(): void {
    this.loading = true;
    this.evaluationService.getAllCycles().subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && response.replyMessage) {
          const msg = response.replyMessage;
          this.cycles = Array.isArray(msg) ? msg : (msg.cycles || []);
          this.activeCycle = this.cycles.find((c: Cycle) => c.isActive) || null;
          this.loadCreatorNames();
        } else {
          this.cycles = [];
          this.activeCycle = null;
        }
        this.loading = false;
      },
      (error) => {
        console.error('Error loading cycles:', error);
        this.alertService.showErrorAlert('Failed to load cycles');
        this.loading = false;
        this.cycles = [];
      }
    );
  }

  onCreateCycle(): void {
    this.editingCycle = null;
    this.resetForm();
    this.previewedEmployees = [];
    this.excludedIdsFromPreview = [];
    this.includedEmployees = [];
    this.confirmDialogRef = null;

    const openModal = () => {
      this.createDialogRef = this.dialogService.open(this.createCycleModalTemplate, {
        closeOnBackdropClick: false,
        closeOnEsc: true,
        hasScroll: true,
      });
      this.createDialogRef.onClose.subscribe(() => {
        this.createDialogRef = null;
        this.confirmDialogRef = null;
        this.showEmployeesInModal = false;
        this.employeesInCycle = [];
        this.loadCycles();
      });
    };

    this.evaluationService.getDepictDefaults().subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
          this.cycleForm.depictConfigs = response.replyMessage.map((d: any) => ({
            categoryCode: d.categoryCode ?? '',
            categoryName: d.categoryName ?? '',
            behavioralTraits: this.parseDepictTraits(d.behavioralTraits, d.maxScore),
            serialNumber: d.serialNumber
          }));
        }
        openModal();
      },
      () => { openModal(); }
    );
  }

  onEditCycle(cycle: Cycle): void {
    this.editingCycle = { ...cycle };
    const monthFrom = cycle.joiningMonthFrom ?? (cycle.joiningDateFrom ? new Date(cycle.joiningDateFrom).getMonth() + 1 : 1);
    const monthTo = cycle.joiningMonthTo ?? (cycle.joiningDateTo ? new Date(cycle.joiningDateTo).getMonth() + 1 : 12);
    this.cycleForm = {
      cycleName: cycle.cycleName,
      evaluationStartDate: cycle.evaluationStartDate,
      evaluationEndDate: cycle.evaluationEndDate,
      joiningMonthFrom: monthFrom,
      joiningMonthTo: monthTo,
      phase: cycle.phase,
      goalSettingActive: cycle.goalSettingActive ?? false,
      evaluationPhaseActive: cycle.evaluationPhaseActive ?? false,
      goalSettingStartDate: cycle.goalSettingStartDate ?? '',
      goalSettingEndDate: cycle.goalSettingEndDate ?? '',
      evaluationPhaseStartDate: cycle.evaluationPhaseStartDate ?? '',
      evaluationPhaseEndDate: cycle.evaluationPhaseEndDate ?? '',
      year: cycle.year,
      depictConfigs: (cycle.depictConfigs && cycle.depictConfigs.length > 0)
        ? cycle.depictConfigs.map(d => ({
            id: d.id,
            categoryCode: d.categoryCode ?? '',
            categoryName: d.categoryName ?? '',
            behavioralTraits: this.parseDepictTraits(d.behavioralTraits, d.maxScore),
            serialNumber: d.serialNumber
          }))
        : [],
      performanceBands: (cycle.performanceBands && cycle.performanceBands.length > 0)
        ? cycle.performanceBands.map(b => ({ ...b }))
        : this.getDefaultPerformanceBands(),
      behavioralCompetencyBands: (cycle.behavioralCompetencyBands && cycle.behavioralCompetencyBands.length > 0)
        ? cycle.behavioralCompetencyBands.map(b => ({ ...b }))
        : this.getDefaultBehavioralBands()
    };
    this.showCreateForm = true;
    // Load employees currently in this cycle for the edit-mode employee section
    this.editCycleEmployees = [];
    this.editEmployeeSearchInput = '';
    this.showEditEmployeesSection = false;
    if (cycle.id) {
      this.loadEmployeesForEditCycle(cycle.id);
      if (!this.allEmployeesForAdd.length) {
        this.loadAllEmployeesForAdd();
      }
    }
  }

  loadEmployeesForEditCycle(cycleId: number): void {
    this.loadingEditCycleEmployees = true;
    this.evaluationService.getEmployeesInCycle(cycleId).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
          this.editCycleEmployees = response.replyMessage;
        } else {
          this.editCycleEmployees = [];
        }
        this.loadingEditCycleEmployees = false;
      },
      (error) => {
        console.error('Error loading employees for edit cycle:', error);
        this.alertService.showErrorAlert(error?.error?.replyMessage || 'Failed to load employees');
        this.loadingEditCycleEmployees = false;
      }
    );
  }

  getFilteredEmployeesForEditAdd(): { id: number; fullName: string }[] {
    const inCycle = new Set(this.editCycleEmployees.map(e => e.id));
    const available = this.allEmployeesForAdd.filter(e => !inCycle.has(e.id));
    const q = (this.editEmployeeSearchInput || '').trim().toLowerCase();
    if (!q) return available;
    return available.filter(e => (e.fullName || '').toLowerCase().includes(q));
  }

  selectEmployeeForEditCycleAdd(emp: { id: number; fullName: string }): void {
    if (!this.editingCycle?.id) return;
    const cycleId = this.editingCycle.id;
    this.evaluationService.includeEmployeeInCycle(cycleId, emp.id).subscribe(
      (res: any) => {
        if (res?.isSuccess || res?.success) {
          this.editEmployeeSearchInput = '';
          this.loadEmployeesForEditCycle(cycleId);
        } else {
          this.alertService.showErrorAlert(res?.replyMessage || 'Failed to add employee');
        }
      },
      (err) => this.alertService.showErrorAlert(err?.error?.replyMessage || 'Failed to add employee')
    );
  }

  removeEmployeeFromEditCycle(emp: EmployeeInCycleItem): void {
    if (!this.editingCycle?.id) return;
    const cycleId = this.editingCycle.id;
    const obs = emp.source === 'INCLUDED'
      ? this.evaluationService.removeIncludeFromCycle(cycleId, emp.id)
      : this.evaluationService.excludeEmployeeFromCycle(cycleId, emp.id);
    obs.subscribe(
      (res: any) => {
        if (res?.isSuccess || res?.success) {
          this.loadEmployeesForEditCycle(cycleId);
        } else {
          this.alertService.showErrorAlert(res?.replyMessage || 'Failed to remove employee');
        }
      },
      (err) => this.alertService.showErrorAlert(err?.error?.replyMessage || 'Failed to remove employee')
    );
  }

  canChangePhase(cycle: Cycle): boolean {
    return cycle.createdBy != null &&
      this.loggedInUserEmployeeId != null &&
      cycle.createdBy === this.loggedInUserEmployeeId;
  }

  onPhaseChange(cycle: Cycle, newPhase: string): void {
    if (!cycle.id || cycle.phase === newPhase) return;
    if (!this.canChangePhase(cycle)) {
      this.alertService.showErrorAlert('Only the creator of this cycle can change the phase');
      return;
    }
    this.evaluationService.updateCycle(cycle.id, {
      cycleName: cycle.cycleName,
      evaluationStartDate: cycle.evaluationStartDate,
      evaluationEndDate: cycle.evaluationEndDate,
      joiningMonthFrom: cycle.joiningMonthFrom,
      joiningMonthTo: cycle.joiningMonthTo,
      phase: newPhase,
      goalSettingStartDate: cycle.goalSettingStartDate,
      goalSettingEndDate: cycle.goalSettingEndDate,
      evaluationPhaseStartDate: cycle.evaluationPhaseStartDate,
      evaluationPhaseEndDate: cycle.evaluationPhaseEndDate,
      year: cycle.year,
      depictConfigs: (cycle.depictConfigs || []).map(d => ({
        id: d.id,
        categoryCode: d.categoryCode,
        categoryName: d.categoryName,
        behavioralTraits: d.behavioralTraits,
        maxScore: this.getCategoryMaxScore(d),
        serialNumber: d.serialNumber
      })),
      excludedEmployeeIds: cycle.excludedEmployeeIds || [],
      includedEmployeeIds: cycle.includedEmployeeIds || []
    }).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success)) {
          cycle.phase = newPhase;
          if (this.activeCycle?.id === cycle.id) {
            this.activeCycle.phase = newPhase;
          }
          this.alertService.showSuccessAlert('updated', 'Cycle phase');
        } else {
          this.alertService.showErrorAlert(response?.replyMessage || 'Failed to update phase');
        }
      },
      (error) => {
        const errorMessage = this.extractErrorMessage(error, 'Failed to update phase');
        this.alertService.showErrorAlert(errorMessage);
      }
    );
  }

  onPhaseActivationChange(cycle: Cycle, field: 'goalSetting' | 'evaluation', event: Event): void {
    if (!cycle.id || cycle.phase !== 'LIVE') return;
    const checked = (event.target as HTMLInputElement).checked;
    const payload = field === 'goalSetting'
      ? { goalSettingActive: checked }
      : { evaluationPhaseActive: checked };
    this.evaluationService.updatePhaseActivation(cycle.id, payload).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success)) {
          if (field === 'goalSetting') cycle.goalSettingActive = checked;
          else cycle.evaluationPhaseActive = checked;
          if (response.replyMessage?.effectivePhase) {
            cycle.effectivePhase = response.replyMessage.effectivePhase;
          }
        } else {
          this.alertService.showErrorAlert(response?.replyMessage || 'Failed to update phase activation');
        }
      },
      (error) => {
        const errorMessage = this.extractErrorMessage(error, 'Failed to update phase activation');
        this.alertService.showErrorAlert(errorMessage);
      }
    );
  }

  onDeleteCycle(cycle: Cycle): void {
    if (this.isCycleDeleteDisabled || !cycle.id) {
      return;
    }
    this.cycleToArchive = cycle;
    this.archiveConfirmText = '';
    this.archiveDialogRef = this.dialogService.open(this.deleteCycleModalTemplate, {
      closeOnBackdropClick: false,
      closeOnEsc: true,
    });
  }

  closeArchiveModal(): void {
    this.archiveDialogRef?.close();
    this.archiveDialogRef = null;
    this.cycleToArchive = null;
    this.archiveConfirmText = '';
  }

  onConfirmArchiveCycle(): void {
    if (!this.cycleToArchive?.id || this.archiveConfirmText !== 'delete') {
      return;
    }
    this.loading = true;
    this.evaluationService.deleteCycle(this.cycleToArchive.id).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success)) {
          this.alertService.showSuccessAlert('deleted', 'Cycle');
          this.closeArchiveModal();
          this.loadCycles();
        } else {
          this.alertService.showErrorAlert(response?.replyMessage || 'Failed to archive cycle');
        }
        this.loading = false;
      },
      (error: any) => {
        const errorMessage = this.extractErrorMessage(error, 'Failed to archive cycle');
        this.alertService.showErrorAlert(errorMessage);
        this.loading = false;
      }
    );
  }

  onCycleTypeChange(): void {
    // Auto-fill evaluation dates and joining month range based on cycle type
    const year = this.cycleForm.year;
    if (this.cycleForm.cycleName === 'A') {
      this.cycleForm.evaluationStartDate = `${year}-01-01`;
      this.cycleForm.evaluationEndDate = `${year}-12-31`;
      this.cycleForm.joiningMonthFrom = 7;  // July
      this.cycleForm.joiningMonthTo = 12;   // December
    } else if (this.cycleForm.cycleName === 'B') {
      this.cycleForm.evaluationStartDate = `${year}-07-01`;
      this.cycleForm.evaluationEndDate = `${year + 1}-06-30`;
      this.cycleForm.joiningMonthFrom = 1;  // January
      this.cycleForm.joiningMonthTo = 6;   // June
    }
  }

  buildCyclePayload(): Cycle {
    return {
      ...this.cycleForm,
      depictConfigs: (this.cycleForm.depictConfigs || []).map(c => ({
        ...c,
        maxScore: this.getCategoryMaxScore(c)
      }))
    };
  }

  saveCycle(): void {
    if (!this.validateForm()) {
      return;
    }

    const payload = this.buildCyclePayload();
    this.loading = true;
    if (this.editingCycle && this.editingCycle.id) {
      // Update existing cycle
      this.evaluationService.updateCycle(this.editingCycle.id, payload).subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success)) {
            this.alertService.showSuccessAlert('updated', 'Cycle');
            this.loadCycles();
            this.cancelForm();
          } else {
            this.alertService.showErrorAlert(response?.replyMessage || 'Failed to update cycle');
          }
          this.loading = false;
        },
        (error) => {
          console.error('Error updating cycle:', error);
          const errorMessage = this.extractErrorMessage(error, 'Failed to update cycle');
          this.alertService.showErrorAlert(errorMessage);
          this.loading = false;
        }
      );
    } else {
      // Create from inline form (no exclude/include)
      payload.excludedEmployeeIds = [];
      payload.includedEmployeeIds = [];
      this.evaluationService.createCycle(payload).subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success)) {
            this.alertService.showSuccessAlert('created', 'Cycle');
            this.loadCycles();
            this.cancelForm();
          } else {
            this.alertService.showErrorAlert(response?.replyMessage?.message || response?.replyMessage || 'Failed to create cycle');
          }
          this.loading = false;
        },
        (error) => {
          console.error('Error creating cycle:', error);
          const errorMessage = this.extractErrorMessage(error, 'Failed to create cycle');
          this.alertService.showErrorAlert(errorMessage);
          this.loading = false;
        }
      );
    }
  }

  /** Opens the confirm (second) modal with employee list. Call after user clicks Create cycle in first modal. */
  openConfirmEmployeesModal(): void {
    if (!this.validateForm()) return;
    if (this.cycleForm.joiningMonthFrom == null || this.cycleForm.joiningMonthTo == null) {
      this.alertService.showErrorAlert('Please set Joining Month From and To');
      return;
    }
    this.loadingPreview = true;
    this.excludedIdsFromPreview = [];
    this.includedEmployees = [];
    this.employeeSearchInput = '';
    this.evaluationService.previewEmployeesByJoiningMonth(
      this.cycleForm.joiningMonthFrom,
      this.cycleForm.joiningMonthTo
    ).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
          this.previewedEmployees = (response.replyMessage as EmployeeInCycleItem[]).map(e => ({ ...e, source: e.source || 'BY_RANGE' }));
          this.loadAllEmployeesForAdd();
          this.confirmDialogRef = this.dialogService.open(this.confirmEmployeesModalTemplate, {
            closeOnBackdropClick: false,
            closeOnEsc: true,
            hasScroll: true,
          });
          this.confirmDialogRef.onClose.subscribe(() => {
            this.confirmDialogRef = null;
          });
        } else {
          this.previewedEmployees = [];
          this.alertService.showErrorAlert('No preview data returned');
        }
        this.loadingPreview = false;
      },
      (error) => {
        console.error('Error previewing employees:', error);
        this.alertService.showErrorAlert(error.error?.replyMessage || error.error?.message || 'Failed to load employees');
        this.loadingPreview = false;
      }
    );
  }

  /** Confirm in second modal: create cycle with current exclude/include and close both modals. */
  confirmAndCreateCycle(): void {
    this.cycleForm.excludedEmployeeIds = [...this.excludedIdsFromPreview];
    this.cycleForm.includedEmployeeIds = this.includedEmployees.map(e => e.id);
    const payload = this.buildCyclePayload();
    this.loading = true;
    this.evaluationService.createCycle(payload).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success)) {
          this.alertService.showSuccessAlert('created', 'Cycle');
          if (this.confirmDialogRef) {
            this.confirmDialogRef.close();
            this.confirmDialogRef = null;
          }
          if (this.createDialogRef) {
            this.createDialogRef.close();
            this.createDialogRef = null;
          }
          this.loadCycles();
        } else {
          this.alertService.showErrorAlert(response?.replyMessage?.message || response?.replyMessage || 'Failed to create cycle');
        }
        this.loading = false;
      },
      (error) => {
        console.error('Error creating cycle:', error);
        const errorMessage = this.extractErrorMessage(error, 'Failed to create cycle');
        this.alertService.showErrorAlert(errorMessage);
        this.loading = false;
      }
    );
  }

  closeConfirmModal(): void {
    if (this.confirmDialogRef) {
      this.confirmDialogRef.close();
      this.confirmDialogRef = null;
    }
  }

  /** Load preview by joining month range (before creating cycle). */
  loadPreviewEmployees(): void {
    if (this.cycleForm.joiningMonthFrom == null || this.cycleForm.joiningMonthTo == null) {
      this.alertService.showErrorAlert('Please set Joining Month From and To first');
      return;
    }
    this.loadingPreview = true;
    this.excludedIdsFromPreview = [];
    this.includedEmployees = [];
    this.evaluationService.previewEmployeesByJoiningMonth(
      this.cycleForm.joiningMonthFrom,
      this.cycleForm.joiningMonthTo
    ).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
          this.previewedEmployees = (response.replyMessage as EmployeeInCycleItem[]).map(e => ({ ...e, source: e.source || 'BY_RANGE' }));
          this.loadAllEmployeesForAdd();
        } else {
          this.previewedEmployees = [];
        }
        this.loadingPreview = false;
      },
      (error) => {
        console.error('Error previewing employees:', error);
        this.alertService.showErrorAlert(error.error?.replyMessage || error.error?.message || 'Failed to load preview');
        this.loadingPreview = false;
      }
    );
  }

  private loadAllEmployeesForAdd(): void {
    this.employeeService.getAllEmployee().subscribe(
      (res: any) => {
        const list = res?.replyMessage ?? res;
        this.allEmployeesForAdd = Array.isArray(list) ? list.map((e: any) => ({ id: e.id, fullName: e.fullName || e.name || `Employee ${e.id}` })) : [];
      },
      () => { this.allEmployeesForAdd = []; }
    );
  }

  /** Effective list before create: preview minus excluded + included. */
  getEffectivePreviewList(): EmployeeInCycleItem[] {
    const excluded = new Set(this.excludedIdsFromPreview);
    const fromPreview = this.previewedEmployees.filter(e => !excluded.has(e.id));
    const includedIds = new Set(this.includedEmployees.map(e => e.id));
    const added = this.includedEmployees;
    return [...fromPreview.filter(e => !includedIds.has(e.id)), ...added];
  }

  /** Employees available in dropdown for "Add to cycle" (not already in effective list). */
  getEmployeesAvailableToAdd(): { id: number; fullName: string }[] {
    if (this.showEmployeesInModal && this.employeesInCycle.length >= 0) {
      const inList = new Set(this.employeesInCycle.map(e => e.id));
      return this.allEmployeesForAdd.filter(e => !inList.has(e.id));
    }
    const inList = new Set(this.getEffectivePreviewList().map(e => e.id));
    return this.allEmployeesForAdd.filter(e => !inList.has(e.id));
  }

  /** Filtered employees for search field (by name). */
  getFilteredEmployeesForAdd(): { id: number; fullName: string }[] {
    const available = this.getEmployeesAvailableToAdd();
    const q = (this.employeeSearchInput || '').trim().toLowerCase();
    if (!q) return available;
    return available.filter(e => (e.fullName || '').toLowerCase().includes(q));
  }

  onEmployeeAutocompleteSelect(_event: any): void {
    // Selection handled by selectEmployeeToAdd on option click
  }

  selectEmployeeToAdd(emp: { id: number; fullName: string }): void {
    this.selectedEmployeeIdToAdd = emp.id;
    this.onAddEmployeeToCycle();
    this.employeeSearchInput = '';
    this.selectedEmployeeIdToAdd = null;
  }

  removeFromPreview(emp: EmployeeInCycleItem): void {
    this.excludedIdsFromPreview = [...this.excludedIdsFromPreview, emp.id];
  }

  removeIncluded(emp: EmployeeInCycleItem): void {
    this.includedEmployees = this.includedEmployees.filter(e => e.id !== emp.id);
  }

  onAddEmployeeToCycle(): void {
    if (!this.selectedEmployeeIdToAdd) return;
    const emp = this.allEmployeesForAdd.find(e => e.id === this.selectedEmployeeIdToAdd);
    if (emp && !this.includedEmployees.some(e => e.id === emp.id)) {
      this.includedEmployees = [...this.includedEmployees, {
        id: emp.id,
        fullName: emp.fullName,
        joiningDate: '',
        departmentName: null,
        designationName: null,
        source: 'INCLUDED'
      }];
      // If previously removed from preview, clear the exclusion — include wins
      this.excludedIdsFromPreview = this.excludedIdsFromPreview.filter(id => id !== emp.id);
    }
    this.selectedEmployeeIdToAdd = null;
  }

  loadEmployeesInCycle(cycleId: number): void {
    this.createdCycleId = cycleId;
    this.loadingEmployeesInCycle = true;
    this.evaluationService.getEmployeesInCycle(cycleId).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
          this.employeesInCycle = response.replyMessage;
          this.showEmployeesInModal = true;
          this.loadAllEmployeesForAdd();
        } else {
          this.employeesInCycle = [];
          this.showEmployeesInModal = true;
        }
        this.loadingEmployeesInCycle = false;
      },
      (error) => {
        console.error('Error loading employees in cycle:', error);
        this.alertService.showErrorAlert(error.error?.replyMessage || error.error?.message || 'Failed to load employees');
        this.loadingEmployeesInCycle = false;
      }
    );
  }

  removeFromCycleAfterCreate(emp: EmployeeInCycleItem): void {
    if (!this.createdCycleId) return;
    const obs = emp.source === 'INCLUDED'
      ? this.evaluationService.removeIncludeFromCycle(this.createdCycleId, emp.id)
      : this.evaluationService.excludeEmployeeFromCycle(this.createdCycleId, emp.id);
    obs.subscribe(
      (res: any) => {
        if (res?.isSuccess || res?.success) {
          this.loadEmployeesInCycle(this.createdCycleId!);
        } else {
          this.alertService.showErrorAlert(res?.replyMessage || 'Failed to remove');
        }
      },
      (err) => this.alertService.showErrorAlert(err?.error?.replyMessage || 'Failed to remove')
    );
  }

  addToCycleAfterCreate(): void {
    if (!this.selectedEmployeeIdToAdd || !this.createdCycleId) return;
    this.evaluationService.includeEmployeeInCycle(this.createdCycleId, this.selectedEmployeeIdToAdd).subscribe(
      (res: any) => {
        if (res?.isSuccess || res?.success) {
          this.selectedEmployeeIdToAdd = null;
          this.loadEmployeesInCycle(this.createdCycleId!);
          this.loadAllEmployeesForAdd();
        } else {
          this.alertService.showErrorAlert(res?.replyMessage || 'Failed to add');
        }
      },
      (err) => this.alertService.showErrorAlert(err?.error?.replyMessage || 'Failed to add')
    );
  }

  closeCreateModal(): void {
    if (this.createDialogRef) {
      this.createDialogRef.close();
      this.createDialogRef = null;
    }
    this.showEmployeesInModal = false;
    this.employeesInCycle = [];
    this.loadCycles();
  }

  cancelCreateModal(): void {
    if (this.createDialogRef) {
      this.createDialogRef.close();
      this.createDialogRef = null;
    }
    this.showEmployeesInModal = false;
    this.employeesInCycle = [];
  }

  validateForm(): boolean {
    if (!this.cycleForm.cycleName) {
      this.alertService.showErrorAlert('Please select cycle type');
      return false;
    }
    if (!this.cycleForm.evaluationStartDate || !this.cycleForm.evaluationEndDate) {
      this.alertService.showErrorAlert('Please select start and end dates');
      return false;
    }
    if (this.cycleForm.joiningMonthFrom == null || this.cycleForm.joiningMonthTo == null) {
      this.alertService.showErrorAlert('Joining month range is required: select both Joining Month From and To');
      return false;
    }
    if (this.cycleForm.joiningMonthFrom < 1 || this.cycleForm.joiningMonthFrom > 12 ||
        this.cycleForm.joiningMonthTo < 1 || this.cycleForm.joiningMonthTo > 12) {
      this.alertService.showErrorAlert('Joining months must be between 1 and 12');
      return false;
    }
    if (!this.cycleForm.phase) {
      this.alertService.showErrorAlert('Please select phase');
      return false;
    }
    if (!this.cycleForm.goalSettingStartDate || !this.cycleForm.goalSettingEndDate) {
      this.alertService.showErrorAlert('Please set the Goal Setting phase start and end dates');
      return false;
    }
    if (this.cycleForm.goalSettingStartDate > this.cycleForm.goalSettingEndDate) {
      this.alertService.showErrorAlert('Goal Setting start date must be before end date');
      return false;
    }
    if (!this.cycleForm.evaluationPhaseStartDate || !this.cycleForm.evaluationPhaseEndDate) {
      this.alertService.showErrorAlert('Please set the Evaluation phase start and end dates');
      return false;
    }
    if (this.cycleForm.evaluationPhaseStartDate > this.cycleForm.evaluationPhaseEndDate) {
      this.alertService.showErrorAlert('Evaluation phase start date must be before end date');
      return false;
    }
    if (!this.cycleForm.year) {
      this.alertService.showErrorAlert('Please enter year');
      return false;
    }
    if (!this.isDepictFrameworkReadOnlyOnEdit) {
      const depictError = this.validateDepictConfigs();
      if (depictError) {
        this.alertService.showErrorAlert(depictError);
        return false;
      }
    }
    return true;
  }

  cancelForm(): void {
    this.showCreateForm = false;
    this.editingCycle = null;
    this.editCycleEmployees = [];
    this.editEmployeeSearchInput = '';
    this.showEditEmployeesSection = false;
    this.resetForm();
  }

  resetForm(): void {
    this.cycleForm = this.getEmptyCycleForm();
  }

  private getEmptyCycleForm(): Cycle {
    const y = new Date().getFullYear();
    return {
      cycleName: '',
      evaluationStartDate: '',
      evaluationEndDate: '',
      joiningMonthFrom: 1,
      joiningMonthTo: 12,
      phase: 'HOLD',
      goalSettingActive: false,
      evaluationPhaseActive: false,
      goalSettingStartDate: '',
      goalSettingEndDate: '',
      evaluationPhaseStartDate: '',
      evaluationPhaseEndDate: '',
      year: y,
      depictConfigs: [],
      performanceBands: this.getDefaultPerformanceBands(),
      behavioralCompetencyBands: this.getDefaultBehavioralBands()
    };
  }

  getDefaultPerformanceBands(): PerformanceBand[] {
    return [
      { code: '1', label: 'Outstanding', minScore: 125, maxScore: null },
      { code: '2', label: 'Exceeds Expectations', minScore: 101, maxScore: 124 },
      { code: '3', label: 'Meets Expectations', minScore: 81, maxScore: 100 },
      { code: '4', label: 'Below Average', minScore: 61, maxScore: 80 },
      { code: '5', label: 'Unsatisfactory', minScore: null, maxScore: 60 }
    ];
  }

  getDefaultBehavioralBands(): PerformanceBand[] {
    return [
      { code: 'A', label: 'Role Model', minScore: 86, maxScore: 100 },
      { code: 'B', label: 'Highly Effective', minScore: 71, maxScore: 85 },
      { code: 'C', label: 'Acceptable', minScore: 56, maxScore: 70 },
      { code: 'D', label: 'Needs Improvement', minScore: 41, maxScore: 55 },
      { code: 'E', label: 'Unsatisfactory', minScore: null, maxScore: 40 }
    ];
  }

  addPerformanceBand(): void {
    if (!this.cycleForm.performanceBands) this.cycleForm.performanceBands = [];
    this.cycleForm.performanceBands.push({ code: '', label: '', minScore: null, maxScore: null });
  }

  removePerformanceBand(index: number): void {
    if (this.cycleForm.performanceBands && this.cycleForm.performanceBands.length > 1) {
      this.cycleForm.performanceBands.splice(index, 1);
    }
  }

  addBehavioralBand(): void {
    if (!this.cycleForm.behavioralCompetencyBands) this.cycleForm.behavioralCompetencyBands = [];
    this.cycleForm.behavioralCompetencyBands.push({ code: '', label: '', minScore: null, maxScore: null });
  }

  removeBehavioralBand(index: number): void {
    if (this.cycleForm.behavioralCompetencyBands && this.cycleForm.behavioralCompetencyBands.length > 1) {
      this.cycleForm.behavioralCompetencyBands.splice(index, 1);
    }
  }

  resetPerformanceBands(): void {
    this.cycleForm.performanceBands = this.getDefaultPerformanceBands();
  }

  resetBehavioralBands(): void {
    this.cycleForm.behavioralCompetencyBands = this.getDefaultBehavioralBands();
  }

  getMonthLabel(monthValue: number | undefined): string {
    if (monthValue == null) return '';
    const m = this.monthOptions.find(o => o.value === monthValue);
    return m ? m.label : '';
  }

  addDepictCategory(): void {
    const configs = this.cycleForm.depictConfigs ?? [];
    if (configs.length >= 6) return;
    configs.push({
      categoryCode: '',
      categoryName: '',
      behavioralTraits: [{ name: '', maxScore: 0 }]
    });
    this.cycleForm.depictConfigs = configs;
  }

  removeDepictCategory(index: number): void {
    const configs = this.cycleForm.depictConfigs;
    if (!configs || index < 0 || index >= configs.length) return;
    configs.splice(index, 1);
  }

  /** Parse behavioralTraits from backend — handles both old (string[]) and new ({name,maxScore}[]) formats. */
  parseDepictTraits(raw: any, categoryMaxScore?: number): DepictTrait[] {
    if (!Array.isArray(raw) || raw.length === 0) {
      return [{ name: '', maxScore: 0 }];
    }
    if (typeof raw[0] === 'string') {
      const scores = this.distributeAsIntegers(Math.round(categoryMaxScore ?? 0), raw.length);
      return raw.map((name: string, i: number) => ({ name, maxScore: scores[i] }));
    }
    const rawScores = raw.map((t: any) => t.maxScore ?? 0);
    const target = Math.round(rawScores.reduce((s: number, v: number) => s + v, 0));
    const rounded = this.roundToIntegers(rawScores, target);
    return raw.map((t: any, i: number) => ({ name: t.name || '', maxScore: rounded[i] }));
  }

  getCategoryMaxScore(config: DepictConfig): number {
    return (config.behavioralTraits ?? []).reduce((sum, t) => sum + (t.maxScore ?? 0), 0);
  }

  getDepictTotal(): number {
    const configs = this.cycleForm.depictConfigs;
    if (!configs) return 0;
    return configs.reduce((sum, c) => sum + this.getCategoryMaxScore(c), 0);
  }

  addTrait(configIndex: number): void {
    const configs = this.cycleForm.depictConfigs;
    if (!configs || configIndex < 0 || configIndex >= configs.length) return;
    if (!configs[configIndex].behavioralTraits) configs[configIndex].behavioralTraits = [];
    configs[configIndex].behavioralTraits.push({ name: '', maxScore: 0 });
  }

  removeTrait(configIndex: number, traitIndex: number): void {
    const configs = this.cycleForm.depictConfigs;
    if (!configs || configIndex < 0 || configIndex >= configs.length) return;
    if (configs[configIndex].behavioralTraits && configs[configIndex].behavioralTraits.length > 1) {
      configs[configIndex].behavioralTraits.splice(traitIndex, 1);
    }
  }

  private distributeAsIntegers(total: number, count: number): number[] {
    if (count === 0) return [];
    const base = Math.floor(total / count);
    const extra = total - base * count;
    return Array.from({ length: count }, (_, i) => i < extra ? base + 1 : base);
  }

  private roundToIntegers(values: number[], target: number): number[] {
    const floored = values.map(v => Math.floor(v));
    const diff = target - floored.reduce((s, v) => s + v, 0);
    values
      .map((v, i) => ({ i, frac: v - floored[i] }))
      .sort((a, b) => b.frac - a.frac)
      .slice(0, diff)
      .forEach(r => floored[r.i]++);
    return floored;
  }

  validateDepictConfigs(): string | null {
    const configs = this.cycleForm.depictConfigs;
    if (!configs || configs.length !== 6) {
      return 'Exactly 6 DEPICT categories are required. Use "Add category" to add each one.';
    }
    const seenCodes = new Set<string>();
    const total = this.getDepictTotal();
    if (Math.abs(total - 70) > 0.01) {
      return `Total DEPICT max score must equal 70 (current: ${total})`;
    }
    for (let i = 0; i < configs.length; i++) {
      const c = configs[i];
      const code = (c.categoryCode ?? '').trim();
      const name = (c.categoryName ?? '').trim();
      if (!code) {
        return `Row ${i + 1}: Category code is required`;
      }
      if (!name) {
        return `Row ${i + 1}: Category name is required`;
      }
      if (seenCodes.has(code)) {
        return `Duplicate category code: ${code}`;
      }
      seenCodes.add(code);
      if (!c.behavioralTraits || c.behavioralTraits.length === 0) {
        return `Row ${i + 1} (${code} - ${name}): at least one behavioral trait is required`;
      }
      for (let ti = 0; ti < c.behavioralTraits.length; ti++) {
        const t = c.behavioralTraits[ti];
        if (!t.name || !t.name.trim()) {
          return `Row ${i + 1} (${code} - ${name}), trait ${ti + 1}: trait name is required`;
        }
        if (!t.maxScore || t.maxScore <= 0) {
          return `Row ${i + 1} (${code} - ${name}), trait "${t.name}": max score must be greater than 0`;
        }
        if (!Number.isInteger(t.maxScore)) {
          return `Row ${i + 1} (${code} - ${name}), trait "${t.name}": max score must be a whole number`;
        }
      }
    }
    return null;
  }

  getDepictSummary(cycle: Cycle): string {
    const configs = cycle.depictConfigs;
    if (!configs || configs.length === 0) return 'DEPICT: Not configured';
    const total = configs.reduce((s, c) => s + this.getCategoryMaxScore(c), 0);
    return `DEPICT: ${configs.length}/6 categories, ${total} marks total`;
  }

  getPhaseLabel(phase: string): string {
    const phaseObj = this.phases.find(p => p.value === phase);
    return phaseObj ? phaseObj.label : phase;
  }

  getEffectivePhaseLabel(cycle: Cycle): string {
    if (!cycle.effectivePhase || cycle.effectivePhase === 'HOLD') return 'Hold';
    if (cycle.effectivePhase === 'GOAL_SETTING') return 'Goal Setting';
    if (cycle.effectivePhase === 'EVALUATION') return 'Evaluation';
    if (cycle.effectivePhase === 'BOTH') return 'Goal Setting & Evaluation';
    return cycle.effectivePhase;
  }

  getCycleStatusDisplay(cycle: Cycle): string {
    const phaseLabel = this.getPhaseLabel(cycle.phase);
    if (cycle.phase === 'LIVE' && cycle.effectivePhase && cycle.effectivePhase !== 'HOLD') {
      return `${phaseLabel} (${this.getEffectivePhaseLabel(cycle)})`;
    }
    return phaseLabel;
  }

  getCycleTypeLabel(cycleName: string): string {
    const typeObj = this.cycleTypes.find(t => t.value === cycleName);
    return typeObj ? typeObj.label : cycleName;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  }

  loadCreatorNames(): void {
    // Get unique creator IDs
    const creatorIds = [...new Set(this.cycles
      .map(c => c.createdBy)
      .filter(id => id !== null && id !== undefined)
    )] as number[];

    if (creatorIds.length === 0) {
      return;
    }

    // Fetch employee information for all creators in parallel
    const requests = creatorIds.map(id => 
      this.employeeService.getEmployeeById(id)
    );

    forkJoin(requests).subscribe(
      (responses: any[]) => {
        responses.forEach((response, index) => {
          const employeeId = creatorIds[index];
          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            const employee = response.replyMessage;
            // Try different possible name fields
            const name = employee.fullName || employee.name || 
                        `${employee.firstName || ''} ${employee.lastName || ''}`.trim() ||
                        employee.employeeName ||
                        `Employee ${employeeId}`;
            this.creatorNames.set(employeeId, name);
          } else {
            this.creatorNames.set(employeeId, `Employee ${employeeId}`);
          }
        });
      },
      (error) => {
        console.error('Error loading creator names:', error);
        // Set default names if fetch fails
        creatorIds.forEach(id => {
          if (!this.creatorNames.has(id)) {
            this.creatorNames.set(id, `Employee ${id}`);
          }
        });
      }
    );
  }

  getCreatorName(createdBy?: number): string {
    if (!createdBy) {
      return 'Unknown';
    }
    return this.creatorNames.get(createdBy) || `Employee ${createdBy}`;
  }

  onCycleSelectedForTracking(cycleId: number | null): void {
    this.selectedCycleIdForTracking = cycleId;
    this.hrDashboardData = null;
    this.employeeListSearchQuery = '';
    if (cycleId) {
      this.loadHrDashboard(cycleId);
    }
  }

  /** Open a cycle's evaluation tracking when user clicks the cycle card. */
  openCycleForTracking(cycle: Cycle): void {
    if (!cycle?.id) return;
    this.onCycleSelectedForTracking(cycle.id);
    this.trackingSectionRef?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Back from tracking view: clear selected cycle and show cycle cards. */
  onBackFromTracking(): void {
    this.onCycleSelectedForTracking(null);
  }

  loadHrDashboard(cycleId: number): void {
    this.loadingHrDashboard = true;
    this.evaluationService.getHrDashboard(cycleId).subscribe(
      (response: any) => {
        if (response && (response.isSuccess || response.success) && response.replyMessage) {
          const data = response.replyMessage;
          this.hrDashboardData = {
            employees: data.employees || [],
            stageCounts: data.stageCounts || {},
            cycleName: data.cycleName,
            phase: data.phase,
            year: data.year
          };
        } else {
          this.hrDashboardData = null;
        }
        this.loadingHrDashboard = false;
      },
      (error) => {
        console.error('Error loading HR dashboard:', error);
        this.alertService.showErrorAlert(error?.error?.replyMessage || 'Failed to load evaluation tracking');
        this.loadingHrDashboard = false;
        this.hrDashboardData = null;
      }
    );
  }

  getWorkflowStageLabel(stage: string): string {
    const labels: Record<string, string> = {
      NOT_STARTED: 'Not Started',
      EMPLOYEE_FILLS_UP: 'Employee Fills Up',
      EMPLOYEE_SUBMITTED: 'Employee Submitted',
      SUPERVISOR_SCORED: 'Supervisor Scored',
      HOD_APPROVED: 'HOD Approved'
    };
    return labels[stage] || stage;
  }

  getWorkflowStageClass(stage: string): string {
    const classes: Record<string, string> = {
      NOT_STARTED: 'stage-not-started',
      EMPLOYEE_FILLS_UP: 'stage-employee',
      EMPLOYEE_SUBMITTED: 'stage-submitted',
      SUPERVISOR_SCORED: 'stage-supervisor',
      HOD_APPROVED: 'stage-hod-approved'
    };
    return classes[stage] || '';
  }

  openEmployeeSummaryModal(emp: HrEmployeeEvaluationItem): void {
    this.selectedEmpSummary = emp;
    this.empSummaryEvalData = null;
    this.empSummaryDialogRef = this.dialogService.open(this.employeeSummaryModalTemplate, {
      closeOnBackdropClick: true,
      closeOnEsc: true,
      hasScroll: true,
    });
    this.empSummaryDialogRef.onClose.subscribe(() => {
      this.empSummaryDialogRef = null;
      this.selectedEmpSummary = null;
      this.empSummaryEvalData = null;
    });
    if (emp.evaluationId) {
      this.loadingEmpSummary = true;
      this.evaluationService.getFunctionalPerformance(emp.employeeId, this.selectedCycleIdForTracking ?? undefined)
        .subscribe(
          (response: any) => {
            if (response && (response.isSuccess || response.success) && response.replyMessage) {
              this.empSummaryEvalData = this.computeEmpSummary(response.replyMessage);
            }
            this.loadingEmpSummary = false;
          },
          () => { this.loadingEmpSummary = false; }
        );
    }
  }

  private computeEmpSummary(data: any): any {
    let functionalScore = 0;
    let kraCount = 0;
    let kpiCount = 0;

    (data.kraItems || []).forEach((kra: any) => {
      kraCount++;
      const kpis: any[] = kra.kpis || [];
      kpiCount += kpis.length;
      kpis.forEach((kpi: any) => {
        const selfKA = kpi.kaBySelf || 0;
        const supervisorKA = kpi.kaBySupervisor || 0;
        const kpiWeightage = kpi.weightage != null
          ? kpi.weightage
          : (kra.weightage && kpis.length ? Math.round(kra.weightage / kpis.length) : 0);
        if (!kpiWeightage) return;
        const selfScore = (selfKA * kpiWeightage) / 100;
        const supervisorScore = (supervisorKA * kpiWeightage) / 100;
        functionalScore += supervisorKA > 0 ? (selfScore + supervisorScore) / 2 : selfScore;
      });
    });

    let behavioralScore = 0;
    (data.depictItems || []).forEach((item: any) => { behavioralScore += item.score || 0; });
    (data.additionalCompetencies || []).forEach((item: any) => { behavioralScore += item.score || 0; });

    let performanceRating = '';
    let kpiRatingLabel = '';
    if (functionalScore >= 125)      { performanceRating = '1'; kpiRatingLabel = 'Outstanding'; }
    else if (functionalScore >= 101) { performanceRating = '2'; kpiRatingLabel = 'Exceeds Expectations'; }
    else if (functionalScore >= 81)  { performanceRating = '3'; kpiRatingLabel = 'Meets Expectations'; }
    else if (functionalScore >= 61)  { performanceRating = '4'; kpiRatingLabel = 'Below Average'; }
    else                             { performanceRating = '5'; kpiRatingLabel = 'Unsatisfactory'; }

    let behavioralGrade = '';
    let behavioralGradeLabel = '';
    if (behavioralScore >= 86)      { behavioralGrade = 'A'; behavioralGradeLabel = 'Role Model'; }
    else if (behavioralScore >= 71) { behavioralGrade = 'B'; behavioralGradeLabel = 'Highly Effective'; }
    else if (behavioralScore >= 56) { behavioralGrade = 'C'; behavioralGradeLabel = 'Acceptable'; }
    else if (behavioralScore >= 41) { behavioralGrade = 'D'; behavioralGradeLabel = 'Needs Improvement'; }
    else                            { behavioralGrade = 'E'; behavioralGradeLabel = 'Unsatisfactory'; }

    const finalRating = (performanceRating && behavioralGrade) ? `${performanceRating}-${behavioralGrade}` : '–';

    const recommendationType = data.recommendation?.type ?? null;
    return { functionalScore, behavioralScore, kraCount, kpiCount, recommendationType, performanceRating, kpiRatingLabel, behavioralGrade, behavioralGradeLabel, finalRating };
  }

  closeEmployeeSummaryModal(): void {
    this.empSummaryDialogRef?.close();
  }

  onSummaryViewFull(): void {
    if (!this.selectedEmpSummary) return;
    const emp = this.selectedEmpSummary;
    this.empSummaryDialogRef?.close();
    this.viewEvaluationAsHr(emp);
  }

  getWorkflowStageIndex(stage: string | undefined): number {
    return this.workflowStageOrder.indexOf(stage ?? '');
  }

  viewEvaluationAsHr(item: HrEmployeeEvaluationItem): void {
    if (item.isEligibleForCycle === false) {
      this.alertService.showWarningAlert(item.eligibilityMessage || 'Employee not eligible for this cycle.');
      return;
    }
    if (!this.selectedCycleIdForTracking) return;
    this.router.navigate(['/pages/performance-evaluation'], {
      queryParams: { employeeId: item.employeeId, cycleId: this.selectedCycleIdForTracking }
    });
  }

  revertingEmpId: number | null = null;

  revertToHod(emp: HrEmployeeEvaluationItem): void {
    if (!emp.evaluationId) return;
    const userId = this.loggedInUserEmployeeId;
    if (!userId) return;
    this.revertingEmpId = emp.employeeId;
    this.evaluationService.hrRevertToHod(emp.evaluationId, userId).subscribe(
      () => {
        this.revertingEmpId = null;
        this.empSummaryDialogRef?.close();
        this.alertService.showSuccessAlertMessage('Evaluation reverted to HOD for re-review.');
        if (this.selectedCycleIdForTracking) {
          this.loadHrDashboard(this.selectedCycleIdForTracking);
        }
      },
      (err) => {
        this.revertingEmpId = null;
        this.alertService.showErrorAlert(err?.error?.replyMessage || err?.message || 'Failed to revert to HOD.');
      }
    );
  }

  revertToEmployee(emp: HrEmployeeEvaluationItem): void {
    if (!emp.evaluationId) return;
    const userId = this.loggedInUserEmployeeId;
    if (!userId) return;
    this.revertingEmpId = emp.employeeId;
    this.evaluationService.hrRevertToEmployee(emp.evaluationId, userId).subscribe(
      () => {
        this.revertingEmpId = null;
        this.empSummaryDialogRef?.close();
        this.alertService.showSuccessAlertMessage('Evaluation reverted to employee for re-scoring.');
        if (this.selectedCycleIdForTracking) {
          this.loadHrDashboard(this.selectedCycleIdForTracking);
        }
      },
      (err) => {
        this.revertingEmpId = null;
        this.alertService.showErrorAlert(err?.error?.replyMessage || err?.message || 'Failed to revert to employee.');
      }
    );
  }

  getStageCount(stage: string): number {
    if (!this.hrDashboardData?.stageCounts) return 0;
    return this.hrDashboardData.stageCounts[stage] ?? 0;
  }

  getDepartmentStats(): DepartmentStat[] {
    const employees = this.hrDashboardData?.employees;
    if (!employees || employees.length === 0) return [];

    const map = new Map<string, Record<string, number>>();
    for (const emp of employees) {
      const dept = emp.department || 'Unknown';
      if (!map.has(dept)) map.set(dept, {});
      const counts = map.get(dept)!;
      counts[emp.workflowStage] = (counts[emp.workflowStage] || 0) + 1;
    }

    const stats: DepartmentStat[] = [];
    map.forEach((stageCounts, department) => {
      const total = Object.values(stageCounts).reduce((s, v) => s + v, 0);
      const completed = stageCounts['HOD_APPROVED'] || 0;
      stats.push({
        department,
        total,
        stageCounts,
        completionPct: total > 0 ? Math.round((completed / total) * 100) : 0
      });
    });

    return stats.sort((a, b) => b.total - a.total);
  }

  readonly pieStages = [
    { stage: 'NOT_STARTED',       label: 'Not Started',    color: '#c5cee0' },
    { stage: 'EMPLOYEE_FILLS_UP', label: 'Emp. Fills Up',  color: '#3366ff' },
    { stage: 'EMPLOYEE_SUBMITTED',label: 'Submitted',      color: '#0095ff' },
    { stage: 'SUPERVISOR_SCORED', label: 'Supervisor',     color: '#ffaa00' },
    { stage: 'HOD_APPROVED',      label: 'HOD Approved',   color: '#00d68f' },
  ];

  getPieSegments(): Array<{ stage: string; label: string; count: number; color: string; dashArray: string; dashOffset: number; percentage: number }> {
    const total = this.pieStages.reduce((s, ps) => s + this.getStageCount(ps.stage), 0);
    if (total === 0) return [];

    const r = 50;
    const circumference = 2 * Math.PI * r; // ~314.159
    let accumulated = 0;

    return this.pieStages
      .map(ps => {
        const count = this.getStageCount(ps.stage);
        const arcLen = (count / total) * circumference;
        const dashOffset = circumference / 4 - accumulated;
        const result = {
          stage: ps.stage,
          label: ps.label,
          count,
          color: ps.color,
          dashArray: `${arcLen} ${circumference - arcLen}`,
          dashOffset,
          percentage: Math.round((count / total) * 100)
        };
        accumulated += arcLen;
        return result;
      })
      .filter(s => s.count > 0);
  }

  /** Filtered employee list for the tracking table (by search query). */
  getFilteredEmployeeList(): HrEmployeeEvaluationItem[] {
    if (!this.hrDashboardData?.employees) return [];
    const q = (this.employeeListSearchQuery || '').trim().toLowerCase();
    if (!q) return this.hrDashboardData.employees;
    return this.hrDashboardData.employees.filter(emp => {
      const name = (emp.employeeName || '').toLowerCase();
      const designation = (emp.designation || '').toLowerCase();
      const department = (emp.department || '').toLowerCase();
      const supervisor = (emp.supervisorName || '').toLowerCase();
      return name.includes(q) || designation.includes(q) || department.includes(q) || supervisor.includes(q);
    });
  }

  /**
   * Extracts a user-friendly error message from an HTTP error response.
   * Prefers the backend message (e.g. "Unauthorized: Only HR Admin can update cycles").
   */
  private extractErrorMessage(error: any, defaultMessage: string): string {
    if (!error) {
      return defaultMessage;
    }

    // error.error may be the raw body (object or string)
    let errorBody = error.error;

    // If body is a string (e.g. JSON not parsed), try to parse it
    if (typeof errorBody === 'string') {
      try {
        errorBody = errorBody.length ? JSON.parse(errorBody) : {};
      } catch {
        return errorBody.trim() || defaultMessage;
      }
    }

    if (!errorBody || typeof errorBody !== 'object') {
      errorBody = {};
    }

    // Backend ErrorResponse: { isSuccess: false, replyMessage: "..." }
    const replyMsg = errorBody.replyMessage ?? errorBody.reply_message;
    if (replyMsg !== undefined && replyMsg !== null) {
      const msg = replyMsg;
      return typeof msg === 'string' ? msg : (msg?.message || String(msg));
    }

    // Spring / standard message field
    if (errorBody.message) {
      return errorBody.message;
    }

    if (errorBody.error_description) {
      return errorBody.error_description;
    }

    if (errorBody.error?.message) {
      return errorBody.error.message;
    }

    if (Array.isArray(errorBody) && errorBody.length > 0) {
      return errorBody.map((e: any) => e.message || e.defaultMessage || String(e)).join(', ');
    }

    if (typeof error === 'string') {
      return error;
    }

    // Only use generic status messages when the server sent no message
    const status = error?.status;
    if (status) {
      const statusMessages: Record<number, string> = {
        400: 'Invalid request. Please check your input and try again.',
        401: 'You need to sign in to perform this action.',
        403: 'You do not have permission to perform this action.',
        404: 'The requested item was not found.',
        409: 'This action conflicts with existing data. Please check and try again.',
        500: 'Something went wrong on the server. Please try again later.',
        502: 'Service is temporarily unavailable. Please try again later.',
        503: 'Service is temporarily unavailable. Please try again later.'
      };
      if (statusMessages[status]) {
        return statusMessages[status];
      }
    }

    return defaultMessage;
  }
}
