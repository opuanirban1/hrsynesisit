import { Component, OnInit, OnDestroy, HostListener, ViewChild } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { AlertService } from '../../services/shared-services/alert.service';
import Swal from 'sweetalert2';
import { NbDialogService } from '@nebular/theme';
import { GuidelineModalComponent } from './guideline-modal/guideline-modal.component';
import { SubmitConfirmationModalComponent, SubmitConfirmationContext } from './submit-confirmation-modal/submit-confirmation-modal.component';
import { EvaluationService } from '../../services/module-based-services/evaluation.service';
import { AuthenticationService } from '../../authentication/authentication.service';
import { DashboardNewService } from '../../services/module-based-services/dashboard-new.service';
import { EmployeeService } from '../../services/module-based-services/employee.service';
import { ActivatedRoute } from '@angular/router';
import { NbTabsetComponent, NbTabComponent } from '@nebular/theme';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

pdfMake.vfs = pdfFonts.pdfMake.vfs;

interface EmployeeInfo {
  name: string;
  employeeId: string;
  lineManager: string;
  employeeDesignation: string;
  managerDesignation: string;
  employeeDepartment: string;
  managerDepartment: string;
  dateOfJoining: Date | null;
  confirmationDate: Date | null;
  projectName: string;
  reviewDate: Date | null;
  remarks: string;
}

interface KPIItem {
  kpiId: number;
  kpiSettings: string;
  target: string;
  weightage: number;
  selfAchievements: string;
  selfKA: number;
  selfScore: number;
  supervisorKA: number;
  supervisorScore: number;
  supervisorComment: string;
}

interface KRAItem {
  slNo: number;
  kra: string;
  kpis: KPIItem[];
  isExpanded: boolean;
}

interface TraitRating {
  name: string;
  rating: number; // 1-5, 0 = not yet rated
  score: number;  // rating * 2
}

interface DEPICTValue {
  slNo: number;
  category: string;
  traits: TraitRating[];
  selectedRating?: number;
  score: number;  // average of trait scores
  total: number;
  remarks: string;
}

interface AdditionalCompetency {
  slNo: number;
  competency: string;
  expectedOutcome: string;
  score: number;
  remarks: string;
}

interface PerformanceSummary {
  functionalScore: number;
  behavioralScore: number;
  performanceRating: string;   // numeric: "1"–"5"
  kpiRatingLabel: string;      // "Outstanding", "Exceeds Expectations", etc.
  behavioralGrade: string;     // letter: "A"–"E"
  behavioralGradeLabel: string; // "Role Model", "Highly Effective", etc.
  finalCombinedRating: string; // "1-A" format
}

interface LineManagerComments {
  employeeStrength: string;
  developmentArea: string;
  behavioralIssues: boolean | null;
  discussionSummary: string;
}

interface Recommendation {
  types: string[];
  newPosition: string;
  incrementAmount: number | null;
  tenure: string;
  effectiveDate: Date | null;
  remarks: string;
}

interface ApprovalSignature {
  name: string;
  designation: string;
  department: string;
  signatureDate: Date | null;
  signatureImage?: string | null;
}

@Component({
  selector: 'ngx-performance-evaluation',
  templateUrl: './performance-evaluation.component.html',
  styleUrls: ['./performance-evaluation.component.scss']
})
export class PerformanceEvaluationComponent implements OnInit, OnDestroy {

  employeeInfo: EmployeeInfo = {
    name: '',
    employeeId: '',
    lineManager: '',
    employeeDesignation: '',
    managerDesignation: '',
    employeeDepartment: '',
    managerDepartment: '',
    dateOfJoining: null,
    confirmationDate: null,
    projectName: '',
    reviewDate: null,
    remarks: ''
  };

  kraItems: KRAItem[] = [
    {
      slNo: 1,
      kra: '',
      kpis: [
        {
          kpiId: 1,
          kpiSettings: '',
          target: '',
          weightage: 0,
          selfAchievements: '',
          selfKA: 0,
          selfScore: 0,
          supervisorKA: 0,
          supervisorScore: 0,
          supervisorComment: ''
        }
      ],
      isExpanded: true
    }
  ];

  depictValues: DEPICTValue[] = [];

  additionalCompetencies: AdditionalCompetency[] = [
    { slNo: 1, competency: '', expectedOutcome: '', score: 0, remarks: '' }
  ];

  performanceBands = [
    { code: '1', label: 'Outstanding', range: '≥ 125' },
    { code: '2', label: 'Exceeds Expectations', range: '101–124' },
    { code: '3', label: 'Meets Expectations', range: '81–100' },
    { code: '4', label: 'Below Average', range: '61–80' },
    { code: '5', label: 'Unsatisfactory', range: '< 60' }
  ];

  behavioralCompetencyBands = [
    { code: 'A', label: 'Role Model', range: '86–100' },
    { code: 'B', label: 'Highly Effective', range: '71–85' },
    { code: 'C', label: 'Acceptable', range: '56–70' },
    { code: 'D', label: 'Needs Improvement', range: '41–55' },
    { code: 'E', label: 'Unsatisfactory', range: '0–40' }
  ];

  performanceSummary: PerformanceSummary = {
    functionalScore: 0,
    behavioralScore: 0,
    performanceRating: '',
    kpiRatingLabel: '',
    behavioralGrade: '',
    behavioralGradeLabel: '',
    finalCombinedRating: ''
  };

  lineManagerComments: LineManagerComments = {
    employeeStrength: '',
    developmentArea: '',
    behavioralIssues: null,
    discussionSummary: ''
  };

  recommendation: Recommendation = {
    types: [],
    newPosition: '',
    incrementAmount: null,
    tenure: '',
    effectiveDate: null,
    remarks: ''
  };

  recommendedBy: ApprovalSignature = {
    name: '',
    designation: '',
    department: '',
    signatureDate: null
  };

  approvedBy: ApprovalSignature = {
    name: '',
    designation: '',
    department: '',
    signatureDate: null,
    signatureImage: null
  };

  acknowledgementDate: Date | null = null;
  appraiseeSignatureImage: string | null = null;

  validationErrors: Map<string, string[]> = new Map();
  tabCompletionStatus: Map<number, boolean> = new Map();
  overallProgress: number = 0;
  isSubmitting: boolean = false;
  isGeneratingPDF: boolean = false;
  formHasChanges: boolean = false;
  loggedInUserId: any = null;
  userRole: string = '';
  isRegularEmployee: boolean = false;
  isSupervisorOrHod: boolean = false;
  isSupervisorOfEmployee: boolean = false;
  supervisorCheckCompleted: boolean = false;
  targetEmployeeId: number | null = null;
  isViewingOtherEmployee: boolean = false;
  currentCycleId: number | null = null;
  isEligibleForCycle: boolean | null = null;
  eligibilityMessage: string | null = null;
  nextCycleMessage: string | null = null;
  evaluationStatus: string = 'DRAFT';
  evaluationId: number | null = null;
  hodApprovedAt: string | null = null;
  cyclePhase: string = '';
  isGoalSettingActive: boolean = false;
  isEvaluationActive: boolean = false;
  supervisorAlreadyScored: boolean = false; // snapshot from load — true only if scores existed on the server
  goalSettingEndDate: string | null = null;
  evaluationPhaseEndDate: string | null = null;
  kraDiscussionConfirmedByEmployee: boolean = false;
  kraDiscussionConfirmedBySupervisor: boolean = false;
  revertingSelfScoring = false;
  currentTabIndex = 0;
  @ViewChild('evalTabset') evalTabset: NbTabsetComponent | null = null;
  private destroy$ = new Subject<void>();
  private timeouts: NodeJS.Timeout[] = [];

  // Dropdown data
  departmentList: { id: number; departmentName: string }[] = [];
  designationList: { id: number; designationName: string }[] = [];
  projectList: { id: number; name: string }[] = [];

  // Supervisor lookup
  supervisorEmployeeIdInput: string = '';
  supervisorLookupLoading = false;
  supervisorNotInCycle = false;
  private supervisorLookupTimeout: any = null;

  constructor(
    private alertService: AlertService,
    private dialogService: NbDialogService,
    private evaluationService: EvaluationService,
    private authService: AuthenticationService,
    private dashboardNewService: DashboardNewService,
    private employeeService: EmployeeService,
    private route: ActivatedRoute
  ) {
    for (let i = 0; i < 5; i++) {
      this.tabCompletionStatus.set(i, false);
    }
    this.loggedInUserId = this.authService.getUser();
    this.userRole = this.authService.getRole();
  }

  ngOnInit(): void {
    this.calculateScores();
    this.calculateProgress();
    this.trackFormChanges();
    this.loadDropdownData();

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const queryEmployeeId = params['employeeId'] ? parseInt(params['employeeId'], 10) : null;
      const queryCycleId = params['cycleId'] ? parseInt(params['cycleId'], 10) : null;
      const hasValidCycleId = queryCycleId != null && !isNaN(queryCycleId) && queryCycleId > 0;

      if (queryEmployeeId && !isNaN(queryEmployeeId) && queryEmployeeId > 0) {
        this.targetEmployeeId = queryEmployeeId;
        this.isViewingOtherEmployee = this.loggedInUserId?.id !== queryEmployeeId;
        this.currentCycleId = hasValidCycleId ? queryCycleId : null;
        this.loadProjectsForEmployee(queryEmployeeId);

        if (this.isViewingOtherEmployee) {
          this.checkPerformanceEvaluationAccess(queryEmployeeId, () => {
            this.loadEmployeeInfo(queryEmployeeId.toString());
            this.loadFunctionalPerformance(queryEmployeeId, hasValidCycleId ? queryCycleId : undefined);
            this.checkEligibilityForCycle(queryEmployeeId, hasValidCycleId ? queryCycleId : null);
          });
        } else {
          this.checkPerformanceEvaluationAccess(queryEmployeeId);
          this.loadEmployeeInfo(queryEmployeeId.toString());
          this.loadFunctionalPerformance(queryEmployeeId, hasValidCycleId ? queryCycleId : undefined);
          this.checkEligibilityForCycle(queryEmployeeId, hasValidCycleId ? queryCycleId : null);
        }
      } else if (this.loggedInUserId && this.loggedInUserId.id) {
        this.targetEmployeeId = this.loggedInUserId.id;
        this.isViewingOtherEmployee = false;
        this.checkPerformanceEvaluationAccess(this.loggedInUserId.id);
        this.isEligibleForCycle = null;
        this.eligibilityMessage = null;
        this.nextCycleMessage = null;
        this.loadEmployeeInfo(this.loggedInUserId.id.toString());
        this.loadProjectsForEmployee(this.loggedInUserId.id);
        if (hasValidCycleId) {
          this.currentCycleId = queryCycleId;
          this.loadFunctionalPerformance(this.loggedInUserId.id, queryCycleId);
          this.checkEligibilityForCycle(this.loggedInUserId.id, queryCycleId);
        } else {
          this.evaluationService.getAllCycles()
            .pipe(takeUntil(this.destroy$))
            .subscribe((res: any) => {
              const msg = res?.replyMessage;
              const cycles = msg?.cycles ?? (Array.isArray(msg) ? msg : []);
              const active = cycles.find((c: any) => c.isActive === true);
              this.currentCycleId = active?.id ?? msg?.cycleId ?? null;
              const cycleIdToUse = this.currentCycleId ?? undefined;
              this.loadFunctionalPerformance(this.loggedInUserId.id, cycleIdToUse);
              this.checkEligibilityForCycle(this.loggedInUserId.id, this.currentCycleId);
            });
        }
      }
    });

    this.isRegularEmployee = this.userRole === 'EMPLOYEE' && !this.isSupervisorOrHod;
  }

  checkPerformanceEvaluationAccess(viewedEmployeeId: number, onComplete?: () => void): void {
    if (!viewedEmployeeId || viewedEmployeeId <= 0) {
      onComplete?.();
      return;
    }
    this.dashboardNewService.getPerformanceEvaluationAccess(viewedEmployeeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          this.supervisorCheckCompleted = true;
          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            const msg = response.replyMessage;
            this.isSupervisorOrHod = msg.isSupervisorOrHod === true;
            this.isSupervisorOfEmployee = msg.isSupervisorOfEmployee === true;
            this.isRegularEmployee = this.userRole === 'EMPLOYEE' && !this.isSupervisorOrHod;
          }
          onComplete?.();
        },
        (error) => {
          this.supervisorCheckCompleted = true;
          console.warn('Error checking performance evaluation access:', error);
          this.isSupervisorOrHod = false;
          this.isSupervisorOfEmployee = false;
          this.isRegularEmployee = this.userRole === 'EMPLOYEE';
          onComplete?.();
        }
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.timeouts.forEach(timeout => clearTimeout(timeout));
    this.timeouts = [];
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler(event: any): void {
    if (this.formHasChanges) {
      event.preventDefault();
      event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      return event.returnValue;
    }
  }

  trackFormChanges(): void {
  }

  openGuideline(): void {
    this.dialogService.open(GuidelineModalComponent, {
      closeOnBackdropClick: true,
      hasScroll: false,
      autoFocus: true,
    });
  }

  onSelfKAChange(kra: KRAItem, kpi: KPIItem): void {
    kpi.selfKA = Math.max(0, Math.round(kpi.selfKA));
    this.validateField('selfKA', kpi.selfKA);
    kpi.selfScore = (kpi.selfKA * kpi.weightage) / 100;
    this.calculateFunctionalScore();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  onSupervisorKAChange(kra: KRAItem, kpi: KPIItem): void {
    kpi.supervisorKA = Math.max(0, Math.round(kpi.supervisorKA));
    this.validateField('supervisorKA', kpi.supervisorKA);
    kpi.supervisorScore = (kpi.supervisorKA * kpi.weightage) / 100;
    this.calculateFunctionalScore();
    this.formHasChanges = true;
    this.calculateProgress();
    // Clear any stale difference warning while the user is still typing
    this.validationErrors.delete(`scoreDifference_${kra.slNo}_${kpi.kpiId}`);
  }

  onSupervisorKABlur(kra: KRAItem, kpi: KPIItem): void {
    this.validationErrors.delete(`scoreDifference_${kra.slNo}_${kpi.kpiId}`);
  }

  onTraitRatingChange(item: DEPICTValue, traitIndex: number, rating: number): void {
    if (!rating || rating < 1 || rating > 5) return;
    const trait = item.traits[traitIndex];
    if (!trait) return;
    trait.rating = rating;
    trait.score = rating * 2;
    // category score = average of all trait scores (only rated traits count)
    const rated = item.traits.filter(t => t.rating > 0);
    item.score = rated.length > 0
      ? rated.reduce((sum, t) => sum + t.score, 0) / rated.length
      : 0;

    this.calculateBehavioralScore();
    this.validateDEPICTValues();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  onDepictRatingChange(item: DEPICTValue, rating: number): void {
    if (!rating || rating < 1 || rating > 5) return;
    item.selectedRating = rating;
    // Apply the same rating to all traits so per-trait data stays consistent
    item.traits.forEach(t => {
      t.rating = rating;
      t.score = rating * 2;
    });
    // Score = proportional to total max (rating/5 * total)
    item.score = item.total > 0 ? (rating / 5) * item.total : rating * 2;
    this.calculateBehavioralScore();
    this.validateDEPICTValues();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  calculateFunctionalScore(): void {
    let totalSelfScore = 0;
    let totalSupervisorScore = 0;
    
    this.kraItems.forEach(kra => {
      kra.kpis.forEach(kpi => {
        totalSelfScore += kpi.selfScore;
        if (!this.isRegularEmployee) {
          totalSupervisorScore += kpi.supervisorScore;
        }
      });
    });

    if (this.isRegularEmployee) {
      this.performanceSummary.functionalScore = totalSelfScore;
    } else {
      this.performanceSummary.functionalScore = (totalSelfScore + totalSupervisorScore) / 2;
    }
    this.updatePerformanceRating();
    this.calculateFinalRating();
    this.validateKRAItems();
  }

  calculateBehavioralScore(): void {
    const depictScore = this.depictValues.reduce((sum, item) => sum + item.score, 0);
    const competencyScore = this.additionalCompetencies.reduce((sum, item) => sum + item.score, 0);
    this.performanceSummary.behavioralScore = depictScore + competencyScore;
    this.updateBehavioralGrade();
    this.calculateFinalRating();
  }

  updatePerformanceRating(): void {
    const score = this.performanceSummary.functionalScore;
    if (score >= 125) {
      this.performanceSummary.performanceRating = '1';
      this.performanceSummary.kpiRatingLabel = 'Outstanding';
    } else if (score >= 101) {
      this.performanceSummary.performanceRating = '2';
      this.performanceSummary.kpiRatingLabel = 'Exceeds Expectations';
    } else if (score >= 81) {
      this.performanceSummary.performanceRating = '3';
      this.performanceSummary.kpiRatingLabel = 'Meets Expectations';
    } else if (score >= 61) {
      this.performanceSummary.performanceRating = '4';
      this.performanceSummary.kpiRatingLabel = 'Below Average';
    } else {
      this.performanceSummary.performanceRating = '5';
      this.performanceSummary.kpiRatingLabel = 'Unsatisfactory';
    }
  }

  updateBehavioralGrade(): void {
    const score = this.performanceSummary.behavioralScore;
    if (score >= 86) {
      this.performanceSummary.behavioralGrade = 'A';
      this.performanceSummary.behavioralGradeLabel = 'Role Model';
    } else if (score >= 71) {
      this.performanceSummary.behavioralGrade = 'B';
      this.performanceSummary.behavioralGradeLabel = 'Highly Effective';
    } else if (score >= 56) {
      this.performanceSummary.behavioralGrade = 'C';
      this.performanceSummary.behavioralGradeLabel = 'Acceptable';
    } else if (score >= 41) {
      this.performanceSummary.behavioralGrade = 'D';
      this.performanceSummary.behavioralGradeLabel = 'Needs Improvement';
    } else {
      this.performanceSummary.behavioralGrade = 'E';
      this.performanceSummary.behavioralGradeLabel = 'Unsatisfactory';
    }
  }

  calculateFinalRating(): void {
    if (this.performanceSummary.performanceRating && this.performanceSummary.behavioralGrade) {
      this.performanceSummary.finalCombinedRating = `${this.performanceSummary.performanceRating}-${this.performanceSummary.behavioralGrade}`;
    } else {
      this.performanceSummary.finalCombinedRating = '';
    }
  }

  calculateScores(): void {
    this.calculateFunctionalScore();
    this.calculateBehavioralScore();
  }

  getTotalWeightage(): number {
    let total = 0;
    this.kraItems.forEach(kra => kra.kpis.forEach(kpi => { total += kpi.weightage; }));
    return total;
  }

  getTotalSelfScore(): number {
    let total = 0;
    this.kraItems.forEach(kra => {
      kra.kpis.forEach(kpi => {
        total += kpi.selfScore;
      });
    });
    return total;
  }

  getTotalSupervisorScore(): number {
    let total = 0;
    this.kraItems.forEach(kra => {
      kra.kpis.forEach(kpi => {
        total += kpi.supervisorScore;
      });
    });
    return total;
  }

  getTotalDEPICTScore(): number {
    return this.depictValues.reduce((sum, item) => sum + item.score, 0);
  }

  getTotalCompetencyScore(): number {
    return this.additionalCompetencies.reduce((sum, item) => sum + item.score, 0);
  }

  onRecommendationChange(type: string): void {
    this.toggleRecommendationType(type);
  }

  toggleRecommendationType(type: string): void {
    const idx = this.recommendation.types.indexOf(type);
    if (idx === -1) {
      this.recommendation.types = [...this.recommendation.types, type];
    } else {
      this.recommendation.types = this.recommendation.types.filter(t => t !== type);
    }
    this.formHasChanges = true;
    this.validateRecommendationFields();
    this.calculateProgress();
  }

  validateField(fieldName: string, value: any, fieldType?: string): boolean {
    const errors: string[] = [];
    
    switch (fieldName) {
      case 'name':
        if (!value || value.trim().length < 2) {
          errors.push('Name is required and must be at least 2 characters');
        }
        break;
      case 'employeeId':
        if (!value || value.trim().length === 0) {
          errors.push('Employee ID is required');
        } else if (!/^[A-Za-z0-9]+$/.test(value.trim())) {
          errors.push('Employee ID must be alphanumeric');
        }
        break;
      case 'lineManager':
        if (!value || String(value).trim().length === 0) {
          errors.push('Line Manager is required');
        }
        break;
      case 'reviewDate':
        if (value) {
          const reviewDate = new Date(value);
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          if (reviewDate > today) {
            errors.push('Review Date cannot be in the future');
          }
        }
        break;
      case 'confirmationDate':
        if (this.employeeInfo.dateOfJoining && value) {
          const joiningDate = new Date(this.employeeInfo.dateOfJoining);
          const confirmationDate = new Date(value);
          if (confirmationDate < joiningDate) {
            errors.push('Confirmation Date must be after Date of Joining');
          }
        }
        break;
      case 'weightage':
        if (value < 0 || value > 100) {
          errors.push('Weightage must be between 0 and 100');
        }
        break;
      case 'selfKA':
      case 'supervisorKA':
        if (value < 0) {
          errors.push('KA score must be 0 or greater');
        }
        break;
      case 'competencyScore':
        if (value < 0 || value > 10) {
          errors.push('Competency score must be between 0 and 10');
        }
        break;
    }

    if (errors.length > 0) {
      this.validationErrors.set(fieldName, errors);
      return false;
    } else {
      this.validationErrors.delete(fieldName);
      return true;
    }
  }

  validateEmployeeInfo(): boolean {
    let isValid = true;
    isValid = this.validateField('name', this.employeeInfo.name) && isValid;
    isValid = this.validateField('employeeId', this.employeeInfo.employeeId) && isValid;
    isValid = this.validateField('lineManager', this.employeeInfo.lineManager) && isValid;
    if (this.employeeInfo.confirmationDate && this.employeeInfo.dateOfJoining) {
      isValid = this.validateField('confirmationDate', this.employeeInfo.confirmationDate) && isValid;
    }
    return isValid;
  }

  validateKRAItems(): boolean {
    if (this.kraItems.length === 0) {
      this.validationErrors.set('kraItems', ['At least one KRA item is required']);
      return false;
    }

    let isValid = true;
    const totalWeightage = this.getTotalWeightage();

    if (totalWeightage !== 100) {
      this.validationErrors.set('weightageTotal', [`Total weightage must equal 100. Current total: ${totalWeightage}`]);
      isValid = false;
    } else {
      this.validationErrors.delete('weightageTotal');
    }

    this.kraItems.forEach((kra, kraIndex) => {
      this.validationErrors.delete(`kra_${kraIndex}`);

      if (kra.kpis.length === 0) {
        this.validationErrors.set(`kra_${kraIndex}_kpis`, ['At least one KPI is required for this KRA']);
        isValid = false;
      } else {
        this.validationErrors.delete(`kra_${kraIndex}_kpis`);
      }

      kra.kpis.forEach((kpi, kpiIndex) => {
        this.validationErrors.delete(`kpi_${kraIndex}_${kpiIndex}`);

        if (kpi.weightage < 0 || kpi.weightage > 100) {
          this.validationErrors.set(`weightage_${kraIndex}_${kpiIndex}`, ['Weightage must be between 0 and 100']);
          isValid = false;
        } else {
          this.validationErrors.delete(`weightage_${kraIndex}_${kpiIndex}`);
        }

        if (kpi.selfKA < 0) {
          this.validationErrors.set(`selfKA_${kraIndex}_${kpiIndex}`, ['Self KA must be 0 or greater']);
          isValid = false;
        } else {
          this.validationErrors.delete(`selfKA_${kraIndex}_${kpiIndex}`);
        }

        if (kpi.supervisorKA !== null && kpi.supervisorKA !== undefined && kpi.supervisorKA !== 0) {
          if (kpi.supervisorKA < 0) {
            this.validationErrors.set(`supervisorKA_${kraIndex}_${kpiIndex}`, ['Supervisor KA must be 0 or greater']);
            isValid = false;
          } else {
            this.validationErrors.delete(`supervisorKA_${kraIndex}_${kpiIndex}`);
          }
        } else {
          this.validationErrors.delete(`supervisorKA_${kraIndex}_${kpiIndex}`);
        }
      });
    });

    return isValid;
  }

  validateDEPICTValues(): boolean {
    let isValid = true;
    let completedCount = 0;

    this.depictValues.forEach((item, index) => {
      const allRated = item.traits.length > 0 && item.traits.every(t => t.rating >= 1 && t.rating <= 5);
      if (!allRated) {
        this.validationErrors.set(`depict_${index}`, ['Please rate all traits for this DEPICT value']);
        isValid = false;
      } else {
        this.validationErrors.delete(`depict_${index}`);
        completedCount++;
      }
    });

    if (completedCount < this.depictValues.length) {
      this.validationErrors.set('depictCompletion', [`${completedCount}/${this.depictValues.length} DEPICT values completed`]);
    } else {
      this.validationErrors.delete('depictCompletion');
    }

    return isValid;
  }

  validateAdditionalCompetencies(): boolean {
    let isValid = true;

    this.additionalCompetencies.forEach((item, index) => {
      if (item.score < 0) {
        this.validationErrors.set(`competency_${index}`, ['Score must be 0 or greater']);
        isValid = false;
      } else {
        this.validationErrors.delete(`competency_${index}`);
      }
    });

    const total = this.getTotalCompetencyScore();
    if (total > 30) {
      this.validationErrors.set('competency_total', ['Total Additional Competencies score cannot exceed 30']);
      isValid = false;
    } else {
      this.validationErrors.delete('competency_total');
    }

    return isValid;
  }

  validateRecommendationFields(): boolean {
    if (!this.recommendation.types || this.recommendation.types.length === 0) {
      return true;
    }

    const types = this.recommendation.types;
    let isValid = true;

    if (types.includes('promotion') && (!this.recommendation.newPosition || this.recommendation.newPosition.trim().length === 0)) {
      this.validationErrors.set('newPosition', ['New Position is required for promotion']);
      isValid = false;
    } else {
      this.validationErrors.delete('newPosition');
    }

    // remarks mandatory for promotion and pip; optional for increment
    if ((types.includes('promotion') || types.includes('pip')) &&
        (!this.recommendation.remarks || this.recommendation.remarks.trim().length === 0)) {
      this.validationErrors.set('recommendationRemarks', ['Remarks is required']);
      isValid = false;
    } else {
      this.validationErrors.delete('recommendationRemarks');
    }

    this.validationErrors.delete('tenure');

    return isValid;
  }

  validateApprovalSignatures(): boolean {
    let isValid = true;

    if (!this.recommendedBy.name || this.recommendedBy.name.trim().length === 0) {
      this.validationErrors.set('recommendedByName', ['Recommended By Name is required']);
      isValid = false;
    } else {
      this.validationErrors.delete('recommendedByName');
    }

    if (!this.recommendedBy.signatureDate) {
      this.validationErrors.set('recommendedByDate', ['Recommended By Date is required']);
      isValid = false;
    } else {
      this.validationErrors.delete('recommendedByDate');
    }

    if (!this.approvedBy.name || this.approvedBy.name.trim().length === 0) {
      this.validationErrors.set('approvedByName', ['Approved By Name is required']);
      isValid = false;
    } else {
      this.validationErrors.delete('approvedByName');
    }

    if (!this.approvedBy.signatureDate) {
      this.validationErrors.set('approvedByDate', ['Approved By Date is required']);
      isValid = false;
    } else {
      this.validationErrors.delete('approvedByDate');
    }

    return isValid;
  }

  validateAll(): boolean {
    const employeeValid = this.validateEmployeeInfo();
    const kraValid = this.validateKRAItems();
    const depictValid = true;
    const competencyValid = true;
    const recommendationValid = true;

    return employeeValid && kraValid && depictValid && competencyValid && recommendationValid;
  }

  validateFunctionalPerformance(): boolean {
    const employeeValid = this.validateEmployeeInfo();
    const kraValid = this.validateKRAItems();

    // Require discussion confirmation checkbox
    if (!this.isViewingOtherEmployee && !this.isGoalSettingPhase && !this.kraDiscussionConfirmedByEmployee) {
      this.validationErrors.set('kraDiscussionEmployee', ['Please confirm that you have discussed the KRAs and KPIs with your supervisor before submitting.']);
      return false;
    } else {
      this.validationErrors.delete('kraDiscussionEmployee');
    }

    if (this.isSupervisorOrHodViewingOther && !this.kraDiscussionConfirmedBySupervisor) {
      this.validationErrors.set('kraDiscussionSupervisor', ['Please confirm that you have discussed the KPIs and KRAs with your employee before submitting.']);
      return false;
    } else {
      this.validationErrors.delete('kraDiscussionSupervisor');
    }

    return employeeValid && kraValid;
  }

  getFieldError(fieldName: string): string {
    const errors = this.validationErrors.get(fieldName);
    return errors && errors.length > 0 ? errors[0] : '';
  }

  hasFieldError(fieldName: string): boolean {
    return this.validationErrors.has(fieldName);
  }

  /** Locked after the employee submits AND supervisor has scored — used for submit button disable and form-wide lock. */
  get isKraKpiLocked(): boolean {
    return this.evaluationStatus === 'SUBMITTED' && !this.isViewingOtherEmployee && this.hasSupervisorScores;
  }

  get isFormLocked(): boolean {
    return this.evaluationStatus === 'SUBMITTED';
  }

  /**
   * KRA/KPI structure (names, descriptions, add/remove buttons) is read-only when:
   * - Already submitted (isKraKpiLocked), OR
   * - In EVALUATION phase (employees can only score, not restructure)
   */
  get isKraStructureReadOnly(): boolean {
    if (this.isKraKpiLocked) return true;
    if (!this.isGoalSettingActive && !this.isEvaluationActive) return true; // HOLD
    // Lock KRA structure only in evaluation when goal setting is NOT also active
    if (this.isEvaluationActive && !this.isGoalSettingActive && !this.isViewingOtherEmployee) return true;
    return false;
  }

  /** True when the current phase blocks this user from saving entirely. */
  get isBlockedByPhase(): boolean {
    // Neither phase active = HOLD
    if (!this.isGoalSettingActive && !this.isEvaluationActive) return true;
    // Goal setting only (no overlap): supervisors/HOD cannot submit
    if (this.isGoalSettingActive && !this.isEvaluationActive && this.isViewingOtherEmployee) return true;
    return false;
  }

  get phaseBlockMessage(): string {
    if (!this.isGoalSettingActive && !this.isEvaluationActive) return 'This cycle is on hold. No submissions are permitted.';
    if (this.isGoalSettingActive && !this.isEvaluationActive && this.isViewingOtherEmployee) return 'During Goal Setting phase, only employees can set their KRAs and KPIs.';
    return '';
  }

  /** True only during pure Goal Setting (no overlap) for employee's own form — scoring not yet allowed. */
  get isGoalSettingPhase(): boolean {
    return this.isGoalSettingActive && !this.isEvaluationActive && !this.isViewingOtherEmployee;
  }

  /** Self-score input (selfKA) read-only condition. */
  get isSelfScoreReadOnly(): boolean {
    if (this.isFormLocked && this.hasSupervisorScores && !this.isViewingOtherEmployee) return true;
    if (this.isGoalSettingPhase) return true; // pure goal setting: scoring not yet open
    if (!this.isGoalSettingActive && !this.isEvaluationActive) return true; // HOLD
    if (this.isFunctionalTabReadOnly) return true;
    if (this.isSupervisorOrHodViewingOther) return true;
    return false;
  }

  /** Days remaining until the given ISO date string (inclusive of today). Returns null if date unavailable. */
  daysUntil(dateStr: string | null): number | null {
    if (!dateStr) return null;
    const end = new Date(dateStr);
    if (isNaN(end.getTime())) return null;
    end.setHours(23, 59, 59, 999);
    const diff = end.getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  get goalSettingDaysRemaining(): number | null {
    return this.daysUntil(this.goalSettingEndDate);
  }

  get evaluationDaysRemaining(): number | null {
    return this.daysUntil(this.evaluationPhaseEndDate);
  }

  get isFunctionalTabReadOnly(): boolean {
    return this.isViewingOtherEmployee && this.userRole === 'HR';
  }

  /** True when a supervisor/HOD is viewing someone else's evaluation — they can only score, not modify structure. */
  get isSupervisorOrHodViewingOther(): boolean {
    return this.isViewingOtherEmployee && this.isSupervisorOrHod;
  }

  get isSupervisorScoringReadOnly(): boolean {
    if (this.isFunctionalTabReadOnly) return true;
    // Supervisors can only score when evaluation phase is active (including overlap with goal setting)
    if (!this.isEvaluationActive) return true;
    const isSupervisorViewingOther = this.isViewingOtherEmployee && this.isSupervisorOrHod;
    // Lock supervisor inputs only if scores already existed when the form loaded (previously submitted)
    if (isSupervisorViewingOther && this.supervisorAlreadyScored) return true;
    if (!this.supervisorCheckCompleted && this.isViewingOtherEmployee && this.userRole !== 'HR') {
      return false;
    }
    return this.isFormLocked && !isSupervisorViewingOther;
  }

  get isSubmitDisabledByLock(): boolean {
    const isSupervisorViewingOther = this.isViewingOtherEmployee && this.isSupervisorOrHod;
    const isHrOrAdminViewingOther = this.isViewingOtherEmployee && ['HR', 'ADMIN', 'SUPER_ADMIN'].includes(this.userRole);
    const hodHasApproved = !!this.hodApprovedAt;
    if (isHrOrAdminViewingOther && !hodHasApproved) {
      return true;
    }
    // Supervisor cannot re-submit once scores already existed on load (previously submitted)
    if (isSupervisorViewingOther && this.supervisorAlreadyScored) {
      return true;
    }
    // During evaluation phase, allow employee to re-submit to add self-scores
    // even if previously submitted during goal setting, as long as supervisor hasn't scored yet
    if (this.isEvaluationActive && !this.isViewingOtherEmployee && !this.hasSupervisorScores) {
      return false;
    }
    return this.isFormLocked && !isSupervisorViewingOther && !isHrOrAdminViewingOther;
  }

  get isCommentsAndRecommendationsReadOnly(): boolean {
    return !(this.isViewingOtherEmployee && this.isSupervisorOrHod);
  }

  /** Supervisor can score Behavioral Assessment only during EVALUATION phase. HR/Admin view only. */
  get isBehavioralAssessmentReadOnly(): boolean {
    const isHrOrAdminViewingOther = this.isViewingOtherEmployee && ['HR', 'ADMIN', 'SUPER_ADMIN'].includes(this.userRole);
    if (isHrOrAdminViewingOther) return true;
    const isSupervisorOfViewedEmployee = this.isViewingOtherEmployee && this.isSupervisorOfEmployee;
    if (isSupervisorOfViewedEmployee) {
      if (!this.isEvaluationActive) return true;
      // Lock behavioral assessment only if supervisor already submitted scores before this session
      if (this.supervisorAlreadyScored) return true;
      return false;
    }
    return true;
  }

  get isHrWaitingForHodApproval(): boolean {
    const isHrOrAdminViewingOther = this.isViewingOtherEmployee && ['HR', 'ADMIN', 'SUPER_ADMIN'].includes(this.userRole);
    return isHrOrAdminViewingOther && !this.hodApprovedAt;
  }

  get isDepictReadOnly(): boolean {
    if (this.isRegularEmployee) return true;
    return this.isBehavioralAssessmentReadOnly;
  }

  get isAdditionalCompetencyReadOnly(): boolean {
    if (this.isRegularEmployee) {
      if (!this.isEvaluationActive) return true;
      return this.evaluationStatus === 'SUBMITTED' && this.hasSupervisorScores;
    }
    // Supervisors/HOD/HR can only view additional competencies — employee fills them
    return true;
  }

  // Competency name editable during goal setting only
  get isCompetencyNameReadOnly(): boolean {
    if (this.isRegularEmployee) {
      if (!this.isGoalSettingActive) return true;
      return this.evaluationStatus === 'SUBMITTED' && this.hasSupervisorScores;
    }
    return true;
  }

  // Expected outcome editable during evaluation only
  get isExpectedOutcomeReadOnly(): boolean {
    if (this.isRegularEmployee) {
      if (!this.isEvaluationActive) return true;
      return this.evaluationStatus === 'SUBMITTED' && this.hasSupervisorScores;
    }
    return true;
  }

  get showBehavioralTab(): boolean {
    if (this.isRegularEmployee) return true;
    return this.showSupervisorTabs;
  }

  /** Supervisor/HOD/HR tabs always visible for supervisors regardless of phase or evaluation status. */
  get showSupervisorTabs(): boolean {
    if (this.isRegularEmployee) return false;
    return true;
  }

  get hasSupervisorScores(): boolean {
    return this.kraItems.some(kra =>
      kra.kpis.some(kpi => (kpi.supervisorKA != null && kpi.supervisorKA > 0) || (kpi.supervisorScore != null && kpi.supervisorScore > 0))
    );
  }

  get showRevertButton(): boolean {
    return !!(
      this.isViewingOtherEmployee &&
      this.isSupervisorOrHod &&
      this.evaluationStatus === 'SUBMITTED' &&
      this.evaluationId &&
      !this.hasSupervisorScores
    );
  }

  /** Last visible tab index: regular employee = 2 (includes Behavioral tab); supervisor/HOD with submitted eval = 4. */
  get lastTabIndex(): number {
    if (this.isRegularEmployee) return 2;
    return this.showSupervisorTabs ? 4 : 1;
  }

  get isFirstTab(): boolean {
    return this.currentTabIndex === 0;
  }

  /** Disables the Next button on the Functional Performance tab until the discussion checkbox is ticked. */
  get isNextDisabledByDiscussion(): boolean {
    if (this.currentTabIndex !== 1) return false;
    if (!this.isViewingOtherEmployee && !this.isGoalSettingPhase) {
      return !this.kraDiscussionConfirmedByEmployee;
    }
    if (this.isSupervisorOrHodViewingOther) {
      return !this.kraDiscussionConfirmedBySupervisor;
    }
    return false;
  }

  get isLastTab(): boolean {
    return this.currentTabIndex === this.lastTabIndex;
  }

  onTabChange(tab: NbTabComponent): void {
    if (!this.evalTabset?.tabs) return;
    const idx = this.evalTabset.tabs.toArray().indexOf(tab);
    if (idx >= 0) this.currentTabIndex = idx;
  }

  /** Validate only the current tab; used before allowing Next. */
  validateCurrentTab(): boolean {
    switch (this.currentTabIndex) {
      case 0:
        return this.validateEmployeeInfo();
      case 1:
        return this.validateKRAItems();
      case 2:
        if (this.isRegularEmployee) {
          return this.validateAdditionalCompetencies();
        }
        return this.validateDEPICTValues() && this.validateAdditionalCompetencies();
      case 3:
        return true;
      case 4:
        return this.validateRecommendationFields();
      default:
        return true;
    }
  }

  goToNextTab(): void {
    if (!this.evalTabset?.tabs || this.currentTabIndex >= this.lastTabIndex) return;
    if (!this.validateCurrentTab()) {
      const tabMessages: Record<number, string> = {
        0: 'Please fill in all required employee information before proceeding.',
        1: 'Please fill up all KRA and KPI fields (name, weightage, target, self-achievement) before proceeding.',
        2: 'Please complete all behavioral assessment fields before proceeding.',
        4: 'Please complete the recommendation section before proceeding.',
      };
      this.alertService.showErrorAlert(tabMessages[this.currentTabIndex] ?? 'Please fix the errors on this tab before proceeding.');
      return;
    }
    this.currentTabIndex++;
    const tab = this.evalTabset.tabs.get(this.currentTabIndex);
    if (tab) this.evalTabset.selectTab(tab);
  }

  goToPreviousTab(): void {
    if (!this.evalTabset?.tabs || this.currentTabIndex <= 0) return;
    this.currentTabIndex--;
    const tab = this.evalTabset.tabs.get(this.currentTabIndex);
    if (tab) this.evalTabset.selectTab(tab);
  }

  revertSelfScoring(): void {
    if (!this.evaluationId || !this.loggedInUserId?.id) {
      this.alertService.showErrorAlert('Cannot revert: evaluation not found.');
      return;
    }
    this.revertingSelfScoring = true;
    this.evaluationService.revertSelfScoring(this.evaluationId, this.loggedInUserId.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          this.revertingSelfScoring = false;
          if (response && (response.isSuccess || response.success)) {
            this.alertService.showSuccessAlertMessage('Self-scoring reverted. Employee can edit again.');
            this.evaluationStatus = 'DRAFT';
            const empId = this.targetEmployeeId ?? this.loggedInUserId?.id;
            const cycleId = this.currentCycleId ?? undefined;
            if (empId) {
              this.loadFunctionalPerformance(empId, cycleId);
            }
          } else {
            this.alertService.showErrorAlert(response?.replyMessage || 'Failed to revert.');
          }
        },
        (error) => {
          this.revertingSelfScoring = false;
          const msg = error?.error?.replyMessage || error?.error?.message || error?.message || 'Failed to revert self-scoring.';
          this.alertService.showErrorAlert(msg);
        }
      );
  }

  calculateProgress(): void {
    let totalFields = 0;
    let completedFields = 0;


    if (this.employeeInfo.name && this.employeeInfo.name.trim().length >= 2) completedFields++;
    totalFields++;
    if (this.employeeInfo.employeeId && this.employeeInfo.employeeId.trim().length > 0) completedFields++;
    totalFields++;
    if (this.employeeInfo.lineManager && this.employeeInfo.lineManager.trim().length > 0) completedFields++;
    totalFields++;


    if (this.kraItems.length > 0) {
      this.kraItems.forEach(kra => {

        let kraFieldsCompleted = 0;
        let kraFieldsTotal = 1;

        if (kra.kra && kra.kra.trim().length > 0) kraFieldsCompleted++;
        

        completedFields += (kraFieldsCompleted / kraFieldsTotal);
        totalFields++;


        kra.kpis.forEach(kpi => {
          let kpiFieldsCompleted = 0;
          let kpiFieldsTotal = 6;

          if (kpi.kpiSettings && kpi.kpiSettings.trim().length > 0) kpiFieldsCompleted++;
          if (kpi.target && kpi.target.trim().length > 0) kpiFieldsCompleted++;
          if (kpi.weightage > 0) kpiFieldsCompleted++;
          if (kpi.selfAchievements && kpi.selfAchievements.trim().length > 0) kpiFieldsCompleted++;
          if (kpi.selfKA > 0) kpiFieldsCompleted++;
          if (kpi.supervisorKA > 0) kpiFieldsCompleted++;

          completedFields += (kpiFieldsCompleted / kpiFieldsTotal);
          totalFields++;
        });
      });
    }

    if (this.getTotalWeightage() === 100) completedFields++;
    totalFields++;


    const completedDEPICT = this.depictValues.filter(item =>
      item.traits.length > 0 && item.traits.every(t => t.rating >= 1 && t.rating <= 5)
    ).length;
    completedFields += completedDEPICT;
    totalFields += this.depictValues.length;
    

    const completedCompetencies = this.additionalCompetencies.filter(item => 
      item.score > 0
    ).length;
    completedFields += completedCompetencies;
    totalFields += this.additionalCompetencies.length;

    const hasKRAData = this.kraItems.some(kra =>
      (kra.kra && kra.kra.trim().length > 0) ||
      kra.kpis.some(kpi =>
        (kpi.kpiSettings && kpi.kpiSettings.trim().length > 0) ||
        kpi.weightage > 0 || kpi.selfKA > 0 || kpi.supervisorKA > 0
      )
    );
    const hasBehavioralData = this.depictValues.some(item => item.traits.some(t => t.rating >= 1)) ||
                              this.additionalCompetencies.some(item => item.score > 0);
    
    if (hasKRAData || hasBehavioralData) {
      completedFields++;
    }
    totalFields++;

    if (this.lineManagerComments.employeeStrength && this.lineManagerComments.employeeStrength.trim().length > 0) completedFields++;
    totalFields++;
    if (this.lineManagerComments.developmentArea && this.lineManagerComments.developmentArea.trim().length > 0) completedFields++;
    totalFields++;
    if (this.lineManagerComments.behavioralIssues !== null && this.lineManagerComments.behavioralIssues !== undefined) completedFields++;
    totalFields++;
    if (this.lineManagerComments.discussionSummary && this.lineManagerComments.discussionSummary.trim().length > 0) completedFields++;
    totalFields++;

    if (this.recommendation.types && this.recommendation.types.length > 0) {
      const types = this.recommendation.types;
      completedFields++;
      if (this.recommendation.effectiveDate) completedFields++;
      totalFields++;

      if (types.includes('promotion') && this.recommendation.newPosition && this.recommendation.newPosition.trim().length > 0) completedFields++;
      if (types.includes('promotion')) totalFields++;

      if (types.includes('increment') && this.recommendation.incrementAmount !== null && this.recommendation.incrementAmount !== undefined) completedFields++;
      if (types.includes('increment')) totalFields++;

      if ((types.includes('promotion') || types.includes('pip')) && this.recommendation.remarks && this.recommendation.remarks.trim().length > 0) completedFields++;
      if (types.includes('promotion') || types.includes('pip')) totalFields++;
    }
    totalFields++;

    this.overallProgress = totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0;

    this.tabCompletionStatus.set(0, this.validateEmployeeInfo());
    this.tabCompletionStatus.set(1, this.validateKRAItems());
    this.tabCompletionStatus.set(2, this.validateDEPICTValues() && this.validateAdditionalCompetencies());
    this.tabCompletionStatus.set(3, this.performanceSummary.functionalScore > 0 || this.performanceSummary.behavioralScore > 0);
    this.tabCompletionStatus.set(4, this.validateRecommendationFields());
  }

  isTabComplete(tabIndex: number): boolean {
    return this.tabCompletionStatus.get(tabIndex) || false;
  }

  canSubmit(): boolean {
    return this.validateFunctionalPerformance() && !this.isSubmitting;
  }

  submitEvaluation(): void {
    if (!this.validateFunctionalPerformance()) {
      const errorKeys = Array.from(this.validationErrors.keys());
      let errorMessage = 'Please fix the following validation errors before submitting:\n\n';

      const employeeErrors = errorKeys.filter(key =>
        key === 'name' || key === 'employeeId' || key === 'lineManager'
      );
      const kraErrors = errorKeys.filter(key =>
        key.includes('kra') || key.includes('kpi') || key.includes('weightage') || key.includes('selfKA')
      );

      if (employeeErrors.length > 0) {
        errorMessage += 'Employee Information:\n';
        employeeErrors.forEach(key => {
          const error = this.getFieldError(key);
          if (error) {
            errorMessage += `- ${error}\n`;
          }
        });
        errorMessage += '\n';
      }

      if (kraErrors.length > 0) {
        errorMessage += 'Functional Performance (KRA/KPI):\n';
        kraErrors.slice(0, 5).forEach(key => {
          const error = this.getFieldError(key);
          if (error) {
            errorMessage += `- ${error}\n`;
          }
        });
        if (kraErrors.length > 5) {
          errorMessage += `... and ${kraErrors.length - 5} more error(s)\n`;
        }
      }

      this.alertService.showErrorAlert(errorMessage);

      const firstError = errorKeys[0];
      if (firstError) {
        const element = document.querySelector(`[data-field="${firstError}"]`);
        if (element) {
          (element as HTMLElement).focus();
          (element as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      return;
    }

    if (this.isRegularEmployee) {
      this.performSubmit();
      return;
    }

    const context: SubmitConfirmationContext = {
      employeeName: this.employeeInfo.name ?? '',
      employeeId: this.employeeInfo.employeeId ?? '',
      functionalScore: this.performanceSummary.functionalScore,
      behavioralScore: this.performanceSummary.behavioralScore,
      performanceRating: this.performanceSummary.performanceRating,
      behavioralGrade: this.performanceSummary.behavioralGrade,
      finalCombinedRating: this.performanceSummary.finalCombinedRating,
      totalSelfScore: this.getTotalSelfScore(),
      totalSupervisorScore: this.getTotalSupervisorScore(),
      recommendationType: this.getRecommendationTypeLabel(),
      employeeStrength: this.lineManagerComments.employeeStrength ?? '',
      developmentArea: this.lineManagerComments.developmentArea ?? '',
      discussionSummary: this.lineManagerComments.discussionSummary ?? ''
    };

    this.dialogService.open(SubmitConfirmationModalComponent, {
      context: { context },
      closeOnBackdropClick: false,
      hasScroll: true,
      autoFocus: true
    }).onClose.pipe(takeUntil(this.destroy$)).subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.performSubmit();
      }
    });
  }

  private performSubmit(): void {
    const loggedInId = this.loggedInUserId?.id;
    const targetId = this.targetEmployeeId
      || (this.loggedInUserId && this.loggedInUserId.id ? this.loggedInUserId.id : null);

    if (!targetId || !loggedInId) {
      this.alertService.showErrorAlert('Employee ID or login session not found. Please login again.');
      return;
    }

    // Hard authorization guard: compare actual IDs, not the client-side isViewingOtherEmployee flag.
    // This prevents a user from bypassing role checks by manipulating component state.
    const isActuallySubmittingForOther = targetId !== loggedInId;
    if (isActuallySubmittingForOther) {
      if (!this.supervisorCheckCompleted) {
        this.alertService.showErrorAlert('Access verification is still in progress. Please try again.');
        return;
      }
      const hasPrivilegedRole = this.isSupervisorOrHod || ['HR', 'ADMIN', 'SUPER_ADMIN'].includes(this.userRole);
      if (!hasPrivilegedRole) {
        this.alertService.showErrorAlert('You are not authorized to submit on behalf of this employee.');
        return;
      }
    }

    this.isSubmitting = true;

    const functionalPerformanceData = this.prepareFunctionalPerformanceData();

    const saveOrUpdate$ = this.evaluationId
      ? this.evaluationService.updateFunctionalPerformance(this.evaluationId, functionalPerformanceData, loggedInId)
      : this.evaluationService.saveFunctionalPerformance(functionalPerformanceData, loggedInId);

    saveOrUpdate$
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          this.isSubmitting = false;

          if (response && (response.isSuccess || response.success)) {
            this.formHasChanges = false;
            this.alertService.showSuccessAlert('submitted', 'Functional Performance Evaluation');
            const cycleId = this.currentCycleId ?? undefined;
            if (this.targetEmployeeId) {
              this.loadFunctionalPerformance(this.targetEmployeeId, cycleId);
            } else if (this.loggedInUserId && this.loggedInUserId.id) {
              this.loadFunctionalPerformance(this.loggedInUserId.id, cycleId);
            }
          } else {
            const errorMsg = response?.replyMessage || 'Failed to save functional performance evaluation';
            this.alertService.showErrorAlert(errorMsg);
          }
        },
        (error) => {
          this.isSubmitting = false;
          console.error('Error saving functional performance:', error);
          const errorMsg = error?.error?.replyMessage || error?.message || 'Failed to save functional performance evaluation';
          this.alertService.showErrorAlert(errorMsg);
        }
      );
  }

  printEvaluation(): void {
    if (this.isGeneratingPDF) return;
    
    this.isGeneratingPDF = true;
    
    try {
      this.generatePDF();
      const timeout = setTimeout(() => {
        this.isGeneratingPDF = false;
      }, 1000);
      this.timeouts.push(timeout);
    } catch (error) {
      this.isGeneratingPDF = false;
      this.alertService.showErrorAlert('Failed to generate PDF. Please try again.');
    }
  }

  generateKRAKPIRows(): any[] {
    const allRows: any[] = [];
    this.kraItems.forEach(kra => {
      kra.kpis.forEach((kpi, kpiIndex) => {
        if (kpiIndex === 0) {
          allRows.push([
            { text: kra.slNo.toString(), alignment: 'center', rowSpan: kra.kpis.length },
            { text: kra.kra || '-', rowSpan: kra.kpis.length },
            { text: kpi.kpiSettings || '-', fontSize: 8 },
            { text: kpi.target || '-', alignment: 'center' },
            { text: kpi.weightage.toString(), alignment: 'center' },
            { text: kpi.selfAchievements || '-', fontSize: 8 },
            { text: kpi.selfKA.toString(), alignment: 'center' },
            { text: kpi.selfScore.toFixed(2), alignment: 'center', bold: true },
            { text: kpi.supervisorKA.toString(), alignment: 'center' },
            { text: kpi.supervisorScore.toFixed(2), alignment: 'center', bold: true },
            { text: kpi.supervisorComment || '-', fontSize: 8 }
          ]);
        } else {
          allRows.push([
            {},
            {},
            { text: kpi.kpiSettings || '-', fontSize: 8 },
            { text: kpi.target || '-', alignment: 'center' },
            { text: kpi.weightage.toString(), alignment: 'center' },
            { text: kpi.selfAchievements || '-', fontSize: 8 },
            { text: kpi.selfKA.toString(), alignment: 'center' },
            { text: kpi.selfScore.toFixed(2), alignment: 'center', bold: true },
            { text: kpi.supervisorKA.toString(), alignment: 'center' },
            { text: kpi.supervisorScore.toFixed(2), alignment: 'center', bold: true },
            { text: kpi.supervisorComment || '-', fontSize: 8 }
          ]);
        }
      });
    });
    return allRows;
  }

  generatePDF(): void {
    const documentDefinition: any = {
      pageSize: 'A4',
      pageOrientation: 'landscape',
      pageMargins: [40, 60, 40, 60],
      content: [
        {
          text: 'Performance Management Evaluation',
          style: 'header',
          alignment: 'center',
          margin: [0, 0, 0, 20]
        },
        {
          text: '1. Employee Information',
          style: 'sectionHeader',
          margin: [0, 10, 0, 10]
        },
        {
          table: {
            widths: ['25%', '25%', '25%', '25%'],
            body: [
              [
                { text: 'Name:', bold: true },
                { text: this.employeeInfo.name || '-' },
                { text: 'Employee ID:', bold: true },
                { text: this.employeeInfo.employeeId || '-' }
              ],
              [
                { text: 'Line Manager:', bold: true },
                { text: this.employeeInfo.lineManager || '-' },
                { text: 'Designation (Employee):', bold: true },
                { text: this.employeeInfo.employeeDesignation || '-' }
              ],
              [
                { text: 'Designation (Manager):', bold: true },
                { text: this.employeeInfo.managerDesignation || '-' },
                { text: 'Department (Employee):', bold: true },
                { text: this.employeeInfo.employeeDepartment || '-' }
              ],
              [
                { text: 'Department (Manager):', bold: true },
                { text: this.employeeInfo.managerDepartment || '-' },
                { text: 'Date of Joining:', bold: true },
                { text: this.formatDate(this.employeeInfo.dateOfJoining) || '-' }
              ],
              [
                { text: 'Confirmation Date:', bold: true },
                { text: this.formatDate(this.employeeInfo.confirmationDate) || '-' },
                { text: 'Project Name:', bold: true },
                { text: this.employeeInfo.projectName || '-' }
              ],
              [
                { text: 'Review Date:', bold: true },
                { text: this.formatDate(this.employeeInfo.reviewDate) || '-' },
                { text: 'Remarks:', bold: true },
                { text: this.employeeInfo.remarks || '-' }
              ]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 20]
        },
        {
          text: '2. Functional Performance Assessment (KRA – KPI)',
          style: 'sectionHeader',
          margin: [0, 10, 0, 10],
          pageBreak: 'before'
        },
        {
          table: {
            headerRows: 2,
            widths: [20, 60, 80, 35, 35, 60, 35, 35, 35, 35, 60],
            body: [
              [
                { text: 'Sl. No.', style: 'tableHeader', rowSpan: 2 },
                { text: 'KRA', style: 'tableHeader', rowSpan: 2 },
                { text: 'KPI Settings', style: 'tableHeader', rowSpan: 2 },
                { text: 'Target', style: 'tableHeader', rowSpan: 2 },
                { text: 'Weightage', style: 'tableHeader', rowSpan: 2 },
                { text: 'Self Evaluation', style: 'tableHeader', colSpan: 3 },
                {},
                {},
                { text: 'Supervisor Validation', style: 'tableHeader', colSpan: 3 },
                {},
                {}
              ],
              [
                {},
                {},
                {},
                {},
                {},
                { text: 'Achievements', style: 'tableHeader' },
                { text: 'KA', style: 'tableHeader' },
                { text: 'Score', style: 'tableHeader' },
                { text: 'KA', style: 'tableHeader' },
                { text: 'Score', style: 'tableHeader' },
                { text: 'Comment', style: 'tableHeader' }
              ],
              ...this.generateKRAKPIRows(),
              [
                { text: 'Total:', colSpan: 4, alignment: 'right', bold: true },
                {},
                {},
                {},
                { text: this.getTotalWeightage().toString(), alignment: 'center', bold: true },
                {},
                {},
                { text: this.getTotalSelfScore().toFixed(2), alignment: 'center', bold: true },
                {},
                { text: this.getTotalSupervisorScore().toFixed(2), alignment: 'center', bold: true },
                {}
              ]
            ]
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex === 0 || rowIndex === 1) ? '#343a40' : null,
            hLineColor: () => '#dee2e6',
            vLineColor: () => '#dee2e6'
          },
          margin: [0, 0, 0, 20]
        },
        {
          text: 'Performance Bands Reference',
          style: 'subHeader',
          margin: [0, 10, 0, 5]
        },
        {
          columns: this.performanceBands.map(band => ({
            text: `${band.label}: ${band.range}`,
            fontSize: 9,
            margin: [0, 0, 10, 0]
          }))
        },
        {
          text: '3. Behavioral Assessment (Values & Competencies)',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
          pageBreak: 'before'
        },
        {
          text: 'A. DEPICT Value Framework (70 Marks)',
          style: 'subHeader',
          margin: [0, 5, 0, 10]
        },
        {
          table: {
            headerRows: 2,
            widths: [20, 80, 110, 30, 30, 30, 30, 30, 35, 35, 80],
            body: [
              [
                { text: 'Sl. No.', style: 'tableHeader', rowSpan: 2 },
                { text: 'DEPICT Value', style: 'tableHeader', rowSpan: 2 },
                { text: 'Behavioral Trait', style: 'tableHeader', rowSpan: 2 },
                { text: 'Rating Scale', style: 'tableHeader', colSpan: 5 },
                {},
                {},
                {},
                {},
                { text: 'Trait Score', style: 'tableHeader', rowSpan: 2 },
                { text: 'Total', style: 'tableHeader', rowSpan: 2 },
                { text: 'Remarks', style: 'tableHeader', rowSpan: 2 }
              ],
              [
                {},
                {},
                {},
                { text: '1', style: 'tableHeader' },
                { text: '2', style: 'tableHeader' },
                { text: '3', style: 'tableHeader' },
                { text: '4', style: 'tableHeader' },
                { text: '5', style: 'tableHeader' },
                {},
                {},
                {}
              ],
              ...([] as any[]).concat(...this.depictValues.map((item: DEPICTValue) =>
                item.traits.map((trait: TraitRating, ti: number) => [
                  ...(ti === 0 ? [{ text: item.slNo.toString(), alignment: 'center', rowSpan: item.traits.length }] : [{}]),
                  ...(ti === 0 ? [{ text: item.category, bold: true, rowSpan: item.traits.length }] : [{}]),
                  { text: trait.name, fontSize: 8 },
                  { text: trait.rating === 1 ? '✓' : '', alignment: 'center' },
                  { text: trait.rating === 2 ? '✓' : '', alignment: 'center' },
                  { text: trait.rating === 3 ? '✓' : '', alignment: 'center' },
                  { text: trait.rating === 4 ? '✓' : '', alignment: 'center' },
                  { text: trait.rating === 5 ? '✓' : '', alignment: 'center' },
                  { text: trait.score.toFixed(1), alignment: 'center' },
                  ...(ti === 0 ? [{ text: item.total.toString(), alignment: 'center', rowSpan: item.traits.length }] : [{}]),
                  ...(ti === 0 ? [{ text: item.remarks || '-', fontSize: 8, rowSpan: item.traits.length }] : [{}])
                ])
              )),
              [
                { text: 'Total DEPICT Score:', colSpan: 8, alignment: 'right', bold: true },
                {},
                {},
                {},
                {},
                {},
                {},
                {},
                { text: this.getTotalDEPICTScore().toString(), alignment: 'center', bold: true },
                { text: '70', alignment: 'center', bold: true },
                {}
              ]
            ]
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex === 0 || rowIndex === 1) ? '#343a40' : null,
            hLineColor: () => '#dee2e6',
            vLineColor: () => '#dee2e6'
          },
          margin: [0, 0, 0, 20]
        },
        {
          text: 'B. Additional Competencies (30 Marks)',
          style: 'subHeader',
          margin: [0, 10, 0, 10]
        },
        {
          table: {
            headerRows: 1,
            widths: [30, 100, 200, 80, 150],
            body: [
              [
                { text: 'Sl. No.', style: 'tableHeader' },
                { text: 'Competency', style: 'tableHeader' },
                { text: 'Expected Outcome', style: 'tableHeader' },
                { text: 'Score (Out of 10)', style: 'tableHeader' },
                { text: 'Remarks', style: 'tableHeader' }
              ],
              ...this.additionalCompetencies.map(item => [
                { text: item.slNo.toString(), alignment: 'center' },
                { text: item.competency, bold: true },
                { text: item.expectedOutcome },
                { text: item.score.toString(), alignment: 'center' },
                { text: item.remarks || '-', fontSize: 8 }
              ]),
              [
                { text: 'Total:', colSpan: 3, alignment: 'right', bold: true },
                {},
                {},
                { text: `${this.getTotalCompetencyScore()} / 30`, alignment: 'center', bold: true },
                {}
              ]
            ]
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex === 0) ? '#343a40' : null,
            hLineColor: () => '#dee2e6',
            vLineColor: () => '#dee2e6'
          },
          margin: [0, 0, 0, 20]
        },
        {
          text: '4. Performance Summary',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10],
          pageBreak: 'before'
        },
        {
          columns: [
            {
              width: '20%',
              stack: [
                { text: 'Functional Performance Score', fontSize: 10, bold: true, margin: [0, 0, 0, 5] },
                { text: this.performanceSummary.functionalScore.toFixed(2), fontSize: 16, bold: true, color: '#0095ff' }
              ]
            },
            {
              width: '20%',
              stack: [
                { text: 'Behavioral Performance Score', fontSize: 10, bold: true, margin: [0, 0, 0, 5] },
                { text: this.performanceSummary.behavioralScore.toFixed(2), fontSize: 16, bold: true, color: '#0095ff' }
              ]
            },
            {
              width: '20%',
              stack: [
                { text: 'KPI Performance Score', fontSize: 10, bold: true, margin: [0, 0, 0, 5] },
                { text: this.performanceSummary.performanceRating || '—', fontSize: 16, bold: true, color: '#0095ff' },
                { text: this.performanceSummary.kpiRatingLabel, fontSize: 9, color: '#6c757d' }
              ]
            },
            {
              width: '20%',
              stack: [
                { text: 'Behavioral Grade', fontSize: 10, bold: true, margin: [0, 0, 0, 5] },
                { text: this.performanceSummary.behavioralGrade || '—', fontSize: 16, bold: true, color: '#0095ff' },
                { text: this.performanceSummary.behavioralGradeLabel, fontSize: 9, color: '#6c757d' }
              ]
            },
            {
              width: '20%',
              stack: [
                { text: 'Final Rating', fontSize: 10, bold: true, margin: [0, 0, 0, 5] },
                { text: this.performanceSummary.finalCombinedRating || '—', fontSize: 14, bold: true, color: '#f5576c' },
                { text: '[KPI]-[Grade]', fontSize: 9, color: '#6c757d' }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },
        {
          text: '5. Comments Section (Line Manager)',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10]
        },
        {
          table: {
            widths: ['50%', '50%'],
            body: [
              [
                { text: 'Employee Strength:', bold: true },
                { text: this.lineManagerComments.employeeStrength || '-' }
              ],
              [
                { text: 'Development Area & Career Plan:', bold: true },
                { text: this.lineManagerComments.developmentArea || '-' }
              ],
              [
                { text: 'Behavioral Issues:', bold: true },
                { text: this.lineManagerComments.behavioralIssues ? 'YES' : 'NO' }
              ],
              [
                { text: 'Summary of Discussion and Action Plan:', bold: true },
                { text: this.lineManagerComments.discussionSummary || '-' }
              ]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 20]
        },
        {
          text: '6. Recommendation to People & Culture',
          style: 'sectionHeader',
          margin: [0, 20, 0, 10]
        },
        {
          table: {
            widths: ['50%', '50%'],
            body: [
              [
                { text: 'Recommendation Type:', bold: true },
                { text: this.getRecommendationTypeLabel() || '-' }
              ],
              ...(this.recommendation.types?.includes('promotion') ? [[
                { text: 'New Position:', bold: true },
                { text: this.recommendation.newPosition || '-' }
              ]] : []),
              ...(this.recommendation.types?.includes('increment') ? [[
                { text: 'Increment Amount:', bold: true },
                { text: this.recommendation.incrementAmount?.toString() || '-' }
              ]] : []),
              ...((this.recommendation.types?.includes('increment') || this.recommendation.types?.includes('promotion') || this.recommendation.types?.includes('pip')) && this.recommendation.remarks ? [[
                { text: 'Remarks:', bold: true },
                { text: this.recommendation.remarks }
              ]] : []),
              [
                { text: 'Effective Date:', bold: true },
                { text: this.formatDate(this.recommendation.effectiveDate) || '-' }
              ]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 0, 0, 20]
        }
      ],
      styles: {
        header: {
          fontSize: 18,
          bold: true,
          color: '#2c3e50'
        },
        sectionHeader: {
          fontSize: 14,
          bold: true,
          color: '#2c3e50',
          fillColor: '#f8f9fa'
        },
        subHeader: {
          fontSize: 12,
          bold: true,
          color: '#34495e'
        },
        tableHeader: {
          bold: true,
          fontSize: 9,
          color: 'white',
          fillColor: '#343a40',
          alignment: 'center'
        }
      },
      defaultStyle: {
        fontSize: 9
      }
    };

    pdfMake.createPdf(documentDefinition).download('Performance_Evaluation_' + 
      (this.employeeInfo.name || 'Employee') + '_' + 
      new Date().toISOString().split('T')[0] + '.pdf');
  }

  onSignatureImageSelected(event: Event, type: 'appraisee' | 'recommendedBy' | 'approvedBy'): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      this.alertService.showErrorAlert('Please select a valid image file (PNG/JPEG).');
      input.value = '';
      return;
    }

    const maxSizeMb = 2;
    if (file.size > maxSizeMb * 1024 * 1024) {
      this.alertService.showErrorAlert(`Image size should not exceed ${maxSizeMb} MB.`);
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (type === 'appraisee') {
        this.appraiseeSignatureImage = result;
      } else if (type === 'recommendedBy') {
        this.recommendedBy.signatureImage = result;
      } else {
        this.approvedBy.signatureImage = result;
      }
      this.formHasChanges = true;
    };
    reader.readAsDataURL(file);
  }

  clearSignatureImage(type: 'appraisee' | 'recommendedBy' | 'approvedBy'): void {
    if (type === 'appraisee') {
      this.appraiseeSignatureImage = null;
    } else if (type === 'recommendedBy') {
      this.recommendedBy.signatureImage = null;
    } else {
      this.approvedBy.signatureImage = null;
    }
    this.formHasChanges = true;
  }

  formatDate(date: Date | null): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB');
  }

  toLocalDateString(date: Date | string | null): string | null {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return d.toISOString().split('T')[0];
  }

  getRecommendationTypeLabel(): string {
    const labelMap: any = {
      'increment': 'Increment',
      'promotion': 'Promotion',
      'na': 'N/A',
      'pip': 'PIP'
    };
    return (this.recommendation.types || []).map(t => labelMap[t] || t).join(', ');
  }

  resetForm(): void {
    Swal.fire({
      title: 'Reset Form',
      text: 'Are you sure you want to reset the form? All unsaved data will be lost.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Reset',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ffc107',
      cancelButtonColor: '#6c757d'
    }).then((result: any) => {
      if (result.isConfirmed) {
        this.employeeInfo = {
          name: '',
          employeeId: '',
          lineManager: '',
          employeeDesignation: '',
          managerDesignation: '',
          employeeDepartment: '',
          managerDepartment: '',
          dateOfJoining: null,
          confirmationDate: null,
          projectName: '',
          reviewDate: null,
          remarks: ''
        };

        this.kraItems = [{
          slNo: 1,
          kra: '',
          kpis: [
            {
              kpiId: 1,
              kpiSettings: '',
              target: '',
              weightage: 0,
              selfAchievements: '',
              selfKA: 0,
              selfScore: 0,
              supervisorKA: 0,
              supervisorScore: 0,
              supervisorComment: ''
            }
          ],
          isExpanded: true
        }];

        this.depictValues.forEach(item => {
          item.traits.forEach(t => { t.rating = 0; t.score = 0; });
          item.score = 0;
          item.remarks = '';
        });

        this.additionalCompetencies = [{ slNo: 1, competency: '', expectedOutcome: '', score: 0, remarks: '' }];

        this.lineManagerComments = {
          employeeStrength: '',
          developmentArea: '',
          behavioralIssues: null,
          discussionSummary: ''
        };

        this.recommendation = {
          types: [],
          newPosition: '',
          incrementAmount: null,
          tenure: '',
          effectiveDate: null,
          remarks: ''
        };

        this.recommendedBy = {
          name: '',
          designation: '',
          department: '',
          signatureDate: null,
          signatureImage: null
        };

        this.approvedBy = {
          name: '',
          designation: '',
          department: '',
          signatureDate: null,
          signatureImage: null
        };

        this.acknowledgementDate = null;
        this.appraiseeSignatureImage = null;

        this.validationErrors.clear();
        this.formHasChanges = false;

        this.calculateScores();
        this.calculateProgress();
        
        this.alertService.showSuccessAlertMessage('Form has been reset');
      }
    });
  }

  addKRAItem(): void {
    const newItem: KRAItem = {
      slNo: this.kraItems.length + 1,
      kra: '',
      kpis: [
        {
          kpiId: 1,
          kpiSettings: '',
          target: '',
          weightage: 0,
          selfAchievements: '',
          selfKA: 0,
          selfScore: 0,
          supervisorKA: 0,
          supervisorScore: 0,
          supervisorComment: ''
        }
      ],
      isExpanded: true
    };
    this.kraItems.push(newItem);
    this.updateSlNo();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  removeKRAItem(index: number): void {
    if (this.kraItems.length > 1) {
      this.kraItems.splice(index, 1);
      this.updateSlNo();
      this.calculateFunctionalScore();
      this.formHasChanges = true;
      this.calculateProgress();
    }
  }

  updateSlNo(): void {
    this.kraItems.forEach((item, index) => {
      item.slNo = index + 1;
    });
  }

  onKpiWeightageChange(kra: KRAItem, kpi: KPIItem): void {
    kpi.weightage = Math.round(kpi.weightage);
    this.validateField('weightage', kpi.weightage);
    kpi.selfScore = (kpi.selfKA * kpi.weightage) / 100;
    kpi.supervisorScore = (kpi.supervisorKA * kpi.weightage) / 100;
    this.calculateFunctionalScore();
    this.validateKRAItems();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  onCompetencyScoreChange(item: AdditionalCompetency): void {
    item.score = Math.max(0, Math.round(item.score * 10) / 10);
    this.validateField('competencyScore', item.score);
    this.calculateBehavioralScore();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  addAdditionalCompetencyItem(): void {
    const nextSlNo = this.additionalCompetencies.length + 1;
    this.additionalCompetencies.push({
      slNo: nextSlNo,
      competency: '',
      expectedOutcome: '',
      score: 0,
      remarks: ''
    });
    this.formHasChanges = true;
    this.calculateProgress();
  }

  addKPIItem(kra: KRAItem): void {
    const newKPI: KPIItem = {
      kpiId: kra.kpis.length + 1,
      kpiSettings: '',
      target: '',
      weightage: 0,
      selfAchievements: '',
      selfKA: 0,
      selfScore: 0,
      supervisorKA: 0,
      supervisorScore: 0,
      supervisorComment: ''
    };
    kra.kpis.push(newKPI);
    this.calculateFunctionalScore();
    this.formHasChanges = true;
    this.calculateProgress();
  }

  removeKPIItem(kra: KRAItem, kpiIndex: number): void {
    if (kra.kpis.length > 1) {
      kra.kpis.splice(kpiIndex, 1);
      kra.kpis.forEach((kpi, index) => {
        kpi.kpiId = index + 1;
      });
      this.calculateFunctionalScore();
      this.formHasChanges = true;
      this.calculateProgress();
    }
  }

  toggleKRAExpansion(kra: KRAItem): void {
    kra.isExpanded = !kra.isExpanded;
  }

  getKRAScore(kra: KRAItem, type: 'self' | 'supervisor'): number {
    let total = 0;
    kra.kpis.forEach(kpi => {
      total += type === 'self' ? kpi.selfScore : kpi.supervisorScore;
    });
    return total;
  }

  checkEligibilityForCycle(employeeId: number, cycleId: number | null): void {
    const resolveAndCheck = (cid: number) => {
      this.evaluationService.getEvaluationWithEligibility(employeeId, cid)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (response: any) => {
            if (response && (response.isSuccess || response.success) && response.replyMessage?.eligibility) {
              const el = response.replyMessage.eligibility;
              this.isEligibleForCycle = el.isEligible === true;
              this.eligibilityMessage = el.message || null;
              this.nextCycleMessage = el.nextCycleMessage || null;
            } else {
              this.isEligibleForCycle = null;
              this.eligibilityMessage = null;
              this.nextCycleMessage = null;
            }
          },
          () => {
            this.isEligibleForCycle = null;
            this.eligibilityMessage = null;
            this.nextCycleMessage = null;
          }
        );
    };

    if (cycleId != null && !isNaN(cycleId) && cycleId > 0) {
      resolveAndCheck(cycleId);
      return;
    }
    this.evaluationService.getAllCycles()
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success) && Array.isArray(response.replyMessage)) {
            const active = response.replyMessage.find((c: any) => c.isActive === true);
            if (active?.id) {
              resolveAndCheck(active.id);
            } else {
              this.isEligibleForCycle = null;
              this.eligibilityMessage = null;
              this.nextCycleMessage = null;
            }
          } else {
            this.isEligibleForCycle = null;
            this.eligibilityMessage = null;
            this.nextCycleMessage = null;
          }
        },
        () => {
          this.isEligibleForCycle = null;
          this.eligibilityMessage = null;
          this.nextCycleMessage = null;
        }
      );
  }

  loadEmployeeInfo(employeeId: string): void {
    if (!employeeId || employeeId.trim().length === 0) {
      return;
    }

    const employeeIdNum = parseInt(employeeId.trim(), 10);
    if (isNaN(employeeIdNum) || employeeIdNum <= 0) {
      return;
    }

    this.evaluationService.getEmployeeInfoForEvaluation(employeeIdNum)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          if (response && response.success === false) {
            return;
          }

          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            if (typeof response.replyMessage === 'string') {
              return;
            }

          const employeeData = response.replyMessage;

          // Only auto-fill name, ID, and department from the HR profile
          this.employeeInfo.name = employeeData.name || '';
          this.employeeInfo.employeeId = employeeData.employeeId || '';
          this.employeeInfo.employeeDepartment = employeeData.employeeDepartment || '';
          // Designation and project are pre-filled as dropdown selections if available
          this.employeeInfo.employeeDesignation = employeeData.employeeDesignation || '';
          this.employeeInfo.projectName = employeeData.projectName || '';
          // Supervisor: pre-fill input from HR-assigned supervisor ID, then resolve details
          if (employeeData.supervisorId) {
            this.supervisorEmployeeIdInput = employeeData.supervisorId.toString();
            this.employeeInfo.lineManager = employeeData.lineManager || '';
            this.employeeInfo.managerDesignation = employeeData.managerDesignation || '';
            this.employeeInfo.managerDepartment = employeeData.managerDepartment || '';
          }

          if (employeeData.dateOfJoining) {
            const joiningDate = typeof employeeData.dateOfJoining === 'string' 
              ? new Date(employeeData.dateOfJoining) 
              : employeeData.dateOfJoining;
            if (!isNaN(joiningDate.getTime())) {
              this.employeeInfo.dateOfJoining = joiningDate;
            }
          }
          if (employeeData.confirmationDate) {
            const confirmationDate = typeof employeeData.confirmationDate === 'string'
              ? new Date(employeeData.confirmationDate)
              : employeeData.confirmationDate;
            if (!isNaN(confirmationDate.getTime())) {
              this.employeeInfo.confirmationDate = confirmationDate;
            }
          }

          this.validateEmployeeInfo();
          this.calculateProgress();
          this.formHasChanges = true;
          }
        },
        (error) => {
          
        }
      );
  }

  loadFunctionalPerformance(employeeId: number, cycleId?: number): void {
    if (!employeeId || employeeId <= 0) {
      return;
    }
    this.hodApprovedAt = null;

    this.evaluationService.getFunctionalPerformance(employeeId, cycleId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            const functionalData = response.replyMessage;

            this.evaluationStatus = functionalData.evaluationStatus || 'DRAFT';
            this.evaluationId = functionalData.evaluationId ?? null;
            this.hodApprovedAt = functionalData.hodApprovedAt ?? null;
            this.cyclePhase = functionalData.effectivePhase || functionalData.phase || '';
            const ep = functionalData.effectivePhase;
            this.isGoalSettingActive = ep === 'GOAL_SETTING' || ep === 'BOTH' || !!functionalData.isGoalSettingActive;
            this.isEvaluationActive = ep === 'EVALUATION' || ep === 'BOTH' || !!functionalData.isEvaluationActive;
            this.goalSettingEndDate = functionalData.goalSettingEndDate || null;
            this.evaluationPhaseEndDate = functionalData.evaluationPhaseEndDate || null;

            if (functionalData.confirmationDate) {
              const d = typeof functionalData.confirmationDate === 'string'
                ? new Date(functionalData.confirmationDate) : functionalData.confirmationDate;
              this.employeeInfo.confirmationDate = !isNaN(d.getTime()) ? d : null;
            }
            if (functionalData.reviewDate) {
              const d = typeof functionalData.reviewDate === 'string'
                ? new Date(functionalData.reviewDate) : functionalData.reviewDate;
              this.employeeInfo.reviewDate = !isNaN(d.getTime()) ? d : null;
            }

            if (functionalData.kraItems && functionalData.kraItems.length > 0) {
              this.kraItems = functionalData.kraItems.map((kraItem: any, index: number) => {
                const kpiCount = (kraItem.kpis || []).length || 1;
                const kra: KRAItem = {
                  slNo: index + 1,
                  kra: kraItem.kra || '',
                  kpis: (kraItem.kpis || []).map((kpiItem: any, kpiIndex: number) => {
                    // Per-KPI weightage: use kpiItem.weightage if present, else distribute KRA weightage equally (legacy fallback)
                    const kpiWeightage = kpiItem.weightage != null
                      ? kpiItem.weightage
                      : (kraItem.weightage ? Math.round(kraItem.weightage / kpiCount) : 0);
                    const selfScore = (kpiItem.kaBySelf || 0) * kpiWeightage / 100;
                    const supervisorScoreVal = kpiItem.scoreBySupervisor ??
                      ((kpiItem.kaBySupervisor != null ? kpiItem.kaBySupervisor : 0) * kpiWeightage / 100);
                    const kpi: KPIItem = {
                      kpiId: kpiItem.id || (kpiIndex + 1),
                      kpiSettings: kpiItem.kpiDescription || '',
                      target: kpiItem.target || '',
                      weightage: kpiWeightage,
                      selfAchievements: kpiItem.achievementAgainstKPI || '',
                      selfKA: kpiItem.kaBySelf || 0,
                      selfScore: selfScore,
                      supervisorKA: kpiItem.kaBySupervisor ?? 0,
                      supervisorScore: supervisorScoreVal,
                      supervisorComment: kpiItem.supervisorComment || ''
                    };
                    return kpi;
                  }),
                  isExpanded: true
                };
                return kra;
              });
              this.calculateFunctionalScore();
              // Snapshot: did the supervisor already submit scores before this session?
              this.supervisorAlreadyScored = this.kraItems.some(kra =>
                kra.kpis.some(kpi => kpi.supervisorKA != null && kpi.supervisorKA > 0)
              );
            }

            if (functionalData.depictItems && functionalData.depictItems.length > 0) {
              this.depictValues = functionalData.depictItems.map((item: any, index: number) => {
                const r = item.selectedRating || 0;
                const rawRatings = Array.isArray(item.traitRatings) && item.traitRatings.length > 0
                  ? item.traitRatings
                  : (Array.isArray(item.traits) ? item.traits : []);
                const traits = rawRatings.map((t: any) => typeof t === 'string'
                  ? { name: t, rating: 0, score: 0 }
                  : { name: t.name || '', rating: t.rating ?? 0, score: t.score ?? 0 });
                return {
                  slNo: item.slNo ?? index + 1,
                  category: item.category || '',
                  traits,
                  selectedRating: r,
                  rating1: r === 1,
                  rating2: r === 2,
                  rating3: r === 3,
                  rating4: r === 4,
                  rating5: r === 5,
                  score: item.score ?? 0,
                  total: item.total ?? 0,
                  remarks: item.supervisorRemarks || ''
                };
              });
            } else if (this.currentCycleId) {
              this.loadDepictConfigFromCycle(this.currentCycleId);
            }
            if (functionalData.additionalCompetencies && functionalData.additionalCompetencies.length > 0) {
              this.additionalCompetencies = functionalData.additionalCompetencies.map((item: any, index: number) => ({
                slNo: item.slNo ?? index + 1,
                competency: item.competency ?? '',
                expectedOutcome: item.expectedOutcome ?? '',
                score: item.score ?? 0,
                remarks: item.supervisorRemarks ?? ''
              }));
            } else {
              this.additionalCompetencies = [{ slNo: 1, competency: '', expectedOutcome: '', score: 0, remarks: '' }];
            }
            if (functionalData.depictItems?.length > 0 || functionalData.additionalCompetencies?.length > 0) {
              this.calculateBehavioralScore();
            }

            if (functionalData.lineManagerComments) {
              const c = functionalData.lineManagerComments;
              this.lineManagerComments = {
                employeeStrength: c.employeeStrength ?? '',
                developmentArea: c.developmentArea ?? '',
                behavioralIssues: c.behavioralIssues ?? null,
                discussionSummary: c.discussionSummary ?? ''
              };
            }
            if (functionalData.recommendation) {
              const r = functionalData.recommendation;
              const effDate = r.effectiveDate;
              this.recommendation = {
                types: r.types ?? (r.type ? r.type.split(',').map((t: string) => t.trim()).filter(Boolean) : []),
                newPosition: r.newPosition ?? '',
                incrementAmount: r.incrementAmount != null ? Number(r.incrementAmount) : null,
                tenure: r.tenure ?? '',
                effectiveDate: effDate ? (typeof effDate === 'string' ? new Date(effDate) : effDate) : null,
                remarks: r.remarks ?? ''
              };
            }

            if (functionalData.kraItems?.length > 0 || functionalData.depictItems?.length > 0 || functionalData.additionalCompetencies?.length > 0 || functionalData.lineManagerComments || functionalData.recommendation) {
              this.calculateProgress();
              this.formHasChanges = false;
            }
          }
        },
        (error) => {
          if (error?.status === 404 && this.currentCycleId) {
            this.loadDepictConfigFromCycle(this.currentCycleId);
          } else if (error?.status !== 404) {
            console.warn('Error loading functional performance:', error);
          }
        }
      );
  }

  loadDepictConfigFromCycle(cycleId: number): void {
    this.evaluationService.getCycleById(cycleId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (response: any) => {
          if (!response || !(response.isSuccess || response.success) || !response.replyMessage) {
            return;
          }
          const cycle = response.replyMessage;
          const configs = cycle.depictConfigs;
          if (!Array.isArray(configs) || configs.length === 0) {
            return;
          }
          this.depictValues = configs.map((c: any, index: number) => {
            const categoryName = c.categoryName || '';
            const categoryCode = c.categoryCode || '';
            const category = categoryCode && categoryName ? `${categoryCode} - ${categoryName}` : (categoryName || categoryCode || '');
            const traits = (Array.isArray(c.behavioralTraits) ? c.behavioralTraits : [])
              .map((t: any) => typeof t === 'string'
                ? { name: t, rating: 0, score: 0 }
                : { name: t.name || '', rating: t.rating ?? 0, score: t.score ?? 0 });
            return {
              slNo: c.serialNumber ?? index + 1,
              category,
              traits,
              selectedRating: 0,
              rating1: false,
              rating2: false,
              rating3: false,
              rating4: false,
              rating5: false,
              score: 0,
              total: c.maxScore ?? 0,
              remarks: ''
            };
          });
          this.calculateBehavioralScore();
          this.calculateProgress();
        },
        (err) => {
          console.warn('Error loading cycle DEPICT config:', err);
        }
      );
  }

  loadDropdownData(): void {
    this.employeeService.getAllDepartments()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        const list = res?.replyMessage ?? res;
        if (Array.isArray(list)) {
          this.departmentList = list.map((d: any) => ({
            id: d.id,
            departmentName: d.longName || d.departmentName || d.name || ''
          })).filter(d => d.departmentName);
        }
      }, () => {});

    this.employeeService.getAllDesignations()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        const list = res?.replyMessage ?? res;
        if (Array.isArray(list)) {
          this.designationList = list.map((d: any) => ({
            id: d.id,
            designationName: d.longName || d.designationName || d.name || ''
          })).filter(d => d.designationName);
        }
      }, () => {});
  }

  loadProjectsForEmployee(_employeeId: number): void {
    this.evaluationService.getProjectList()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: any) => {
        const list = Array.isArray(res?.replyMessage) ? res.replyMessage : [];
        this.projectList = list
          .filter((p: any) => p?.name)
          .map((p: any) => ({ id: p.id, name: p.name }));
      }, () => {});
  }

  onSupervisorIdLookup(idStr: string): void {
    clearTimeout(this.supervisorLookupTimeout);
    const parsed = parseInt(idStr, 10);
    if (isNaN(parsed) || parsed <= 0) {
      this.employeeInfo.lineManager = '';
      this.employeeInfo.managerDesignation = '';
      this.employeeInfo.managerDepartment = '';
      this.supervisorNotInCycle = false;
      return;
    }
    this.supervisorLookupLoading = true;
    this.supervisorLookupTimeout = setTimeout(() => {
      this.evaluationService.getEmployeeInfoForEvaluation(parsed)
        .pipe(takeUntil(this.destroy$))
        .subscribe(
          (response: any) => {
            this.supervisorLookupLoading = false;
            if (response && (response.isSuccess || response.success) && response.replyMessage) {
              const emp = response.replyMessage;
              this.employeeInfo.lineManager = emp.name || '';
              this.employeeInfo.managerDesignation = emp.employeeDesignation || '';
              this.employeeInfo.managerDepartment = emp.employeeDepartment || '';
              // Check if supervisor is enrolled in the current cycle
              if (this.currentCycleId) {
                this.evaluationService.getEvaluationWithEligibility(parsed, this.currentCycleId)
                  .pipe(takeUntil(this.destroy$))
                  .subscribe(
                    (eligRes: any) => {
                      const msg = eligRes?.replyMessage;
                      this.supervisorNotInCycle = msg?.isEligible === false;
                    },
                    () => { this.supervisorNotInCycle = false; }
                  );
              }
            } else {
              this.employeeInfo.lineManager = '';
              this.employeeInfo.managerDesignation = '';
              this.employeeInfo.managerDepartment = '';
            }
          },
          () => {
            this.supervisorLookupLoading = false;
            this.employeeInfo.lineManager = '';
            this.employeeInfo.managerDesignation = '';
            this.employeeInfo.managerDepartment = '';
          }
        );
    }, 600);
  }

  prepareFunctionalPerformanceData(): any {
    const kraItemsDTO = this.kraItems.map(kraItem => ({
      kra: kraItem.kra,
      kpis: kraItem.kpis.map(kpiItem => ({
        kpiDescription: kpiItem.kpiSettings,
        target: kpiItem.target,
        weightage: kpiItem.weightage,
        achievementAgainstKPI: kpiItem.selfAchievements,
        kaBySelf: kpiItem.selfKA,
        supervisorComment: (!this.isRegularEmployee && kpiItem.supervisorComment) ? kpiItem.supervisorComment : '',
        kaBySupervisor: !this.isRegularEmployee && kpiItem.supervisorKA != null ? kpiItem.supervisorKA : undefined
      }))
    }));

    const employeeIdNum = this.targetEmployeeId
      || (this.loggedInUserId && this.loggedInUserId.id ? this.loggedInUserId.id : null)
      || (this.employeeInfo.employeeId ? parseInt(this.employeeInfo.employeeId, 10) : null);

    const depictItems = this.depictValues.map(item => ({
      slNo: item.slNo,
      category: item.category,
      traits: item.traits.map(t => t.name),
      traitRatings: item.traits,
      score: item.score,
      total: item.total,
      supervisorRemarks: item.remarks || ''
    }));

    const additionalCompetencies = this.additionalCompetencies.map(item => ({
      slNo: item.slNo,
      competency: item.competency,
      expectedOutcome: item.expectedOutcome,
      score: item.score,
      supervisorRemarks: item.remarks || ''
    }));

    const payload: any = {
      employeeId: employeeIdNum,
      evaluationCycleId: this.currentCycleId ?? null,
      kraItems: kraItemsDTO,
      depictItems,
      additionalCompetencies,
      isSubmit: true,
      confirmationDate: this.employeeInfo.confirmationDate ? this.toLocalDateString(this.employeeInfo.confirmationDate) : null,
      reviewDate: this.employeeInfo.reviewDate ? this.toLocalDateString(this.employeeInfo.reviewDate) : null
    };
    if (!this.isRegularEmployee) {
      payload.lineManagerComments = {
        employeeStrength: this.lineManagerComments.employeeStrength ?? '',
        developmentArea: this.lineManagerComments.developmentArea ?? '',
        behavioralIssues: this.lineManagerComments.behavioralIssues,
        discussionSummary: this.lineManagerComments.discussionSummary ?? ''
      };
      payload.recommendation = {
        types: this.recommendation.types ?? [],
        type: (this.recommendation.types ?? []).join(','),
        newPosition: this.recommendation.newPosition ?? '',
        incrementAmount: this.recommendation.incrementAmount ?? null,
        tenure: this.recommendation.tenure ?? '',
        effectiveDate: this.recommendation.effectiveDate ? this.toLocalDateString(this.recommendation.effectiveDate) : null,
        remarks: this.recommendation.remarks ?? ''
      };
    }
    return payload;
  }

}

