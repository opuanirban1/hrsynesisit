import { Component, Inject, OnInit } from '@angular/core';
import { NB_DIALOG_CONFIG, NbDialogRef } from '@nebular/theme';
import { EvaluationService } from '../../../services/module-based-services/evaluation.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { forkJoin } from 'rxjs';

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
  supervisorComment: string; // read-only: what the supervisor entered
  hodRemarks: string;        // editable: HOD's own remarks
}

interface KRAItem {
  slNo: number;
  kra: string;
  kpis: KPIItem[];
}

interface TraitRating {
  name: string;
  rating: number;
  score: number;
}

interface DEPICTValue {
  slNo: number;
  category: string;
  traitRatings: TraitRating[];
  score: number;
  total: number;
  supervisorRemarks: string; // read-only: what the supervisor entered
  hodRemarks: string;        // editable: HOD's own remarks
}

interface AdditionalCompetency {
  slNo: number;
  competency: string;
  expectedOutcome: string;
  score: number;
  supervisorRemarks: string; // read-only: what the supervisor entered
  hodRemarks: string;        // editable: HOD's own remarks
}

@Component({
  selector: 'ngx-hod-evaluation-modal',
  templateUrl: './hod-evaluation-modal.component.html',
  styleUrls: ['./hod-evaluation-modal.component.scss']
})
export class HodEvaluationModalComponent implements OnInit {

  employeeId: number;
  cycleId: number;
  employeeName: string;
  designation: string;
  department: string;
  lineManager: string;

  kraItems: KRAItem[] = [];
  depictValues: DEPICTValue[] = [];
  additionalCompetencies: AdditionalCompetency[] = [];
  evaluationId: number | null = null;
  evaluationStatus: string | null = null;
  totalScoreBySelf = 0;
  behavioralScore = 0;
  behavioralGrade = '';
  loading = true;
  saving = false;
  reverting = false;

  get isAlreadyApproved(): boolean {
    return this.evaluationStatus === 'HOD_APPROVED';
  }

  /** Functional Performance Score: avg of self+supervisor when supervisor has scores, else self only */
  get functionalPerformanceScore(): number {
    const totalSelf = this.kraItems.reduce((sum, kra) =>
      sum + kra.kpis.reduce((s, kpi) => s + kpi.selfScore, 0), 0);
    const totalSupervisor = this.kraItems.reduce((sum, kra) =>
      sum + kra.kpis.reduce((s, kpi) => s + (kpi.supervisorScore ?? 0), 0), 0);
    const hasSupervisorScores = this.kraItems.some(kra =>
      kra.kpis.some(kpi => kpi.supervisorScore != null && kpi.supervisorScore > 0));
    return hasSupervisorScores ? (totalSelf + totalSupervisor) / 2 : totalSelf;
  }

  /** KPI numeric code (1–5) derived from functional score */
  get kpiRatingCode(): string {
    const score = this.functionalPerformanceScore;
    if (score >= 125) return '1';
    if (score >= 101) return '2';
    if (score >= 81)  return '3';
    if (score >= 61)  return '4';
    return '5';
  }

  /** KPI rating label matching numeric code */
  get kpiRatingLabel(): string {
    const score = this.functionalPerformanceScore;
    if (score >= 125) return 'Outstanding';
    if (score >= 101) return 'Exceeds Expectations';
    if (score >= 81)  return 'Meets Expectations';
    if (score >= 61)  return 'Below Average';
    return 'Unsatisfactory';
  }

  /** Behavioral grade letter (A–E) — from API if present, otherwise derived from score */
  get behavioralGradeCode(): string {
    if (this.behavioralGrade && /^[A-Ea-e]$/.test(this.behavioralGrade.trim())) {
      return this.behavioralGrade.trim().toUpperCase();
    }
    const s = this.behavioralScore;
    if (s >= 86) return 'A';
    if (s >= 71) return 'B';
    if (s >= 56) return 'C';
    if (s >= 41) return 'D';
    return 'E';
  }

  /** Label for the behavioral grade letter */
  get behavioralGradeLabel(): string {
    switch (this.behavioralGradeCode) {
      case 'A': return 'Role Model';
      case 'B': return 'Highly Effective';
      case 'C': return 'Acceptable';
      case 'D': return 'Needs Improvement';
      case 'E': return 'Unsatisfactory';
      default:  return '—';
    }
  }

  /** Final Combined Rating in "KPI-Grade" format, e.g. "4-D" */
  get finalCombinedRating(): string {
    const code = this.kpiRatingCode;
    const grade = this.behavioralGradeCode;
    if (!code || !grade) return '—';
    return `${code}-${grade}`;
  }

  constructor(
    protected dialogRef: NbDialogRef<HodEvaluationModalComponent>,
    @Inject(NB_DIALOG_CONFIG) config: { context?: { employeeId: number; cycleId: number; employeeName?: string; evaluationStatus?: string } },
    private evaluationService: EvaluationService,
    private alertService: AlertService,
    private authService: AuthenticationService
  ) {
    const data = config?.context ?? {} as { employeeId?: number; cycleId?: number; employeeName?: string; evaluationStatus?: string };
    this.employeeId = data.employeeId ?? 0;
    this.cycleId = data.cycleId ?? 0;
    this.employeeName = data.employeeName || '';
    this.evaluationStatus = data.evaluationStatus ?? null;
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    forkJoin({
      functional: this.evaluationService.getFunctionalPerformance(this.employeeId, this.cycleId),
      employeeInfo: this.evaluationService.getEmployeeInfoForEvaluation(this.employeeId)
    }).subscribe(
      (res) => {
        const funcRes = res.functional as any;
        const empRes = res.employeeInfo as any;
        const functionalData = funcRes?.replyMessage || funcRes;
        const employeeData = empRes?.replyMessage || empRes;

        if (employeeData) {
          this.employeeName = employeeData.name || this.employeeName;
          this.designation = employeeData.employeeDesignation || '';
          this.department = employeeData.employeeDepartment || '';
          this.lineManager = employeeData.lineManager || '';
        }

        if (functionalData) {
          this.evaluationId = functionalData.evaluationId;
          this.totalScoreBySelf = functionalData.totalScoreBySelf ?? 0;
          this.behavioralScore = functionalData.behavioralScore ?? 0;
          this.behavioralGrade = functionalData.behavioralGrade || '';

          if (functionalData.kraItems?.length) {
            this.kraItems = functionalData.kraItems.map((kra: any, idx: number) => ({
              slNo: idx + 1,
              kra: kra.kra || '',
              kpis: (kra.kpis || []).map((kpi: any, kpiIdx: number) => {
                const kpiCount = (kra.kpis || []).length || 1;
                const kpiWeightage = kpi.weightage != null
                  ? kpi.weightage
                  : (kra.weightage ? Math.round(kra.weightage / kpiCount) : 0);
                const selfScore = (kpi.kaBySelf || 0) * kpiWeightage / 100;
                const supervisorScore = kpi.scoreBySupervisor ??
                  ((kpi.kaBySupervisor != null ? kpi.kaBySupervisor : 0) * kpiWeightage / 100);
                return {
                  kpiId: kpi.id || kpiIdx + 1,
                  kpiSettings: kpi.kpiDescription || '',
                  target: kpi.target || '',
                  weightage: kpiWeightage,
                  selfAchievements: kpi.achievementAgainstKPI || '',
                  selfKA: kpi.kaBySelf ?? 0,
                  selfScore,
                  supervisorKA: kpi.kaBySupervisor ?? 0,
                  supervisorScore,
                  supervisorComment: kpi.supervisorComment || '', // read-only
                  hodRemarks: kpi.comments || ''                  // editable
                };
              })
            }));
          }

          if (functionalData.depictItems?.length) {
            this.depictValues = functionalData.depictItems.map((item: any, idx: number) => {
              const rawRatings = Array.isArray(item.traitRatings) && item.traitRatings.length > 0
                ? item.traitRatings
                : (Array.isArray(item.traits) ? item.traits : []);
              const traitRatings: TraitRating[] = rawRatings.map((t: any) =>
                typeof t === 'string'
                  ? { name: t, rating: 0, score: 0 }
                  : { name: t.name || '', rating: t.rating ?? 0, score: t.score ?? 0 }
              );
              return {
                slNo: item.slNo ?? idx + 1,
                category: item.category || '',
                traitRatings,
                score: item.score ?? 0,
                total: item.total ?? 0,
                supervisorRemarks: item.supervisorRemarks || '', // read-only
                hodRemarks: item.remarks || ''                   // editable
              };
            });
          }

          if (functionalData.additionalCompetencies?.length) {
            this.additionalCompetencies = functionalData.additionalCompetencies.map((item: any, idx: number) => ({
              slNo: item.slNo ?? idx + 1,
              competency: item.competency || '',
              expectedOutcome: item.expectedOutcome || '',
              score: item.score ?? 0,
              supervisorRemarks: item.supervisorRemarks || '', // read-only
              hodRemarks: item.remarks || ''                   // editable
            }));
          }
        }
        this.loading = false;
      },
      (err) => {
        this.loading = false;
        this.alertService.showErrorAlert(err?.error?.replyMessage || err?.message || 'Failed to load evaluation.');
      }
    );
  }

  close(): void {
    this.dialogRef.close();
  }

  saveRemarks(): void {
    if (!this.evaluationId) {
      this.alertService.showWarningAlert('No evaluation found to update.');
      return;
    }
    const userId = this.authService.getUser()?.id;
    if (!userId) {
      this.alertService.showWarningAlert('Unable to identify logged-in user.');
      return;
    }

    const kraItems = this.kraItems.map(kra => ({
      kra: kra.kra,
      kpis: kra.kpis.map(kpi => ({
        id: kpi.kpiId,
        comments: kpi.hodRemarks || ''
      }))
    }));
    const depictItems = this.depictValues.map(d => ({ slNo: d.slNo, remarks: d.hodRemarks || '' }));
    const additionalCompetencies = this.additionalCompetencies.map(a => ({ slNo: a.slNo, remarks: a.hodRemarks || '' }));

    this.saving = true;
    this.evaluationService.updateHodRemarks(this.evaluationId, {
      kraItems,
      depictItems,
      additionalCompetencies
    }, userId).subscribe(
      () => {
        this.saving = false;
        this.alertService.showSuccessAlertMessage('Remarks saved successfully.');
        this.dialogRef.close(true);
      },
      (err) => {
        this.saving = false;
        this.alertService.showErrorAlert(err?.error?.replyMessage || err?.message || 'Failed to save remarks.');
      }
    );
  }

  revertToSupervisor(): void {
    if (!this.evaluationId) {
      this.alertService.showWarningAlert('No evaluation found to revert.');
      return;
    }
    const userId = this.authService.getUser()?.id;
    if (!userId) {
      this.alertService.showWarningAlert('Unable to identify logged-in user.');
      return;
    }
    this.reverting = true;
    this.evaluationService.hodRevertToSupervisor(this.evaluationId, userId).subscribe(
      () => {
        this.reverting = false;
        this.alertService.showSuccessAlertMessage('Evaluation reverted to supervisor for re-scoring.');
        this.dialogRef.close(true);
      },
      (err) => {
        this.reverting = false;
        this.alertService.showErrorAlert(err?.error?.replyMessage || err?.message || 'Failed to revert.');
      }
    );
  }

}
