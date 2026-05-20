import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {
  NbActionsModule,
  NbAutocompleteModule,
  NbButtonModule,
  NbCardModule,
  NbDatepickerModule,
  NbDialogModule,
  NbIconModule,
  NbInputModule,
  NbMenuModule,
  NbOptionModule,
  NbRadioModule,
  NbSelectModule,
  NbSpinnerModule,
  NbTabsetModule, NbThemeModule, NbTooltipModule,
  NbTreeGridModule,
  NbUserModule,
} from '@nebular/theme';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ThemeModule} from '../@theme/theme.module';
import {PagesComponent} from './pages.component';
import {DashboardModule} from './dashboard/dashboard.module';
import {ECommerceModule} from './e-commerce/e-commerce.module';
import {PagesRoutingModule} from './pages-routing.module';
import {MiscellaneousModule} from './miscellaneous/miscellaneous.module';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {AttendanceComponent} from './attendance/attendance.component';
import {AdministrationComponent} from './administration/administration.component';
import {AttendanceModule} from './attendance/attendance.module';
import {LoanComponent} from './payroll/loan/loan.component';
import {BonusComponent} from './payroll/bonus/bonus.component';
import {ProjectComponent} from './project/project.component';
import {ProjectStatusComponent} from './project/project-status/project-status.component';
import {ProjectNameComponent} from './project/project-name/project-name.component';
import {HolidayCalenderComponent} from './holiday-calender/holiday-calender.component';
import {CreateHolidayComponent} from './holiday-calender/create-holiday/create-holiday.component';
import {ShowDateComponent} from './holiday-calender/show-date/show-date.component';
import {OrganogramComponent} from './organogram/organogram.component';
import {NgxOrgChartModule} from 'ngx-org-chart';
import {BasicPrimitivesModule} from 'ngx-basic-primitives';
import {DepartmentsComponent} from './departments/departments.component';
import {OrganoChildComponent} from './organogram/organo-child/organo-child.component';
import {CdkTreeModule} from '@angular/cdk/tree';
import {EvaluationsComponent} from './evaluations/evaluations.component';
import {CreateEvaluationsComponent} from './evaluations/create-evaluations/create-evaluations.component';
import {FileDownloadComponent} from './evaluations/file-download/file-download.component';
import {PolicyBoardComponent} from './policy-board/policy-board.component';
import {CreatePolicyComponent} from './policy-board/create-policy/create-policy.component';
import {UpdatePolicyComponent} from './policy-board/update-policy/update-policy.component';
import {NotificationComponent} from './notification/notification.component';
import {ViewComponent} from './notification/components/view/view.component';
import {IsSeenComponent} from './notification/components/is-seen/is-seen.component';
import {
  HolidayYearlyCalendarComponent,
} from './holiday-calender/holiday-yearly-calendar/holiday-yearly-calendar.component';
import {FilterByMonthPipe} from './holiday-calender/filter-by-month.pipe';
import {CallCenterAttendanceModule} from './call-center-attendance/call-center-attendance.module';
import {CommonModule} from '@angular/common';
import { EmployeeBloodInfoComponent } from './employee-blood-info/employee-blood-info.component';
import { PipesModule } from '../pipes/pipes.module';
import { PerformanceEvaluationComponent } from './performance-evaluation/performance-evaluation.component';
import { GuidelineModalComponent } from './performance-evaluation/guideline-modal/guideline-modal.component';
import { PerformanceEvaluationHrDashboardComponent } from './performance-evaluation/performance-evaluation-hr-dashboard/performance-evaluation-hr-dashboard.component';
import { PerformanceEvaluationSupervisorDashboardComponent } from './performance-evaluation/performance-evaluation-supervisor-dashboard/performance-evaluation-supervisor-dashboard.component';
import { HodEvaluationModalComponent } from './performance-evaluation/hod-evaluation-modal/hod-evaluation-modal.component';
import { SubmitConfirmationModalComponent } from './performance-evaluation/submit-confirmation-modal/submit-confirmation-modal.component';

@NgModule({
  imports: [
    CommonModule,
    PagesRoutingModule,
    ThemeModule,
    NbMenuModule,
    PipesModule,
    NbCardModule,
    NbActionsModule,
    NbButtonModule,
    NbDatepickerModule,
    NbDialogModule.forChild(),
    NbInputModule,
    NbOptionModule,
    NbRadioModule,
    NbSelectModule,
    MiscellaneousModule,
    NbCardModule,
    NbTreeGridModule,
    NbIconModule,
    NbInputModule,
    Ng2SmartTableModule,
    ReactiveFormsModule,
    NbTabsetModule,
    NbUserModule,
    NbAutocompleteModule,
    AttendanceModule,
    NgxOrgChartModule,
    BasicPrimitivesModule,
    NbSpinnerModule,
    CdkTreeModule,
    NbTooltipModule,
    FormsModule,
    NbThemeModule.forRoot({name: 'default'}),
    CallCenterAttendanceModule,
  ],
  declarations: [
    CreateEvaluationsComponent,
    PagesComponent,
    AttendanceComponent,
    AdministrationComponent,
    LoanComponent,
    BonusComponent,
    ProjectComponent,
    ProjectStatusComponent,
    ProjectNameComponent,
    HolidayCalenderComponent,
    CreateHolidayComponent,
    ShowDateComponent,
    OrganogramComponent,
    DepartmentsComponent,
    OrganoChildComponent,
    EvaluationsComponent,
    FileDownloadComponent,
    PolicyBoardComponent,
    CreatePolicyComponent,
    UpdatePolicyComponent,
    NotificationComponent,
    ViewComponent,
    IsSeenComponent,
    HolidayYearlyCalendarComponent,
    FilterByMonthPipe,
    EmployeeBloodInfoComponent,
    PerformanceEvaluationComponent,
    GuidelineModalComponent,
    PerformanceEvaluationHrDashboardComponent,
    PerformanceEvaluationSupervisorDashboardComponent,
    HodEvaluationModalComponent,
    SubmitConfirmationModalComponent,
  ],
  exports: [
    NotificationComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PagesModule {
}
