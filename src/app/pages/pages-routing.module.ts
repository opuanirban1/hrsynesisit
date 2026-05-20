import {RouterModule, Routes} from '@angular/router';
import {NgModule} from '@angular/core';

import {PagesComponent} from './pages.component';
import {NotFoundComponent} from './miscellaneous/not-found/not-found.component';
import {
  AttendanceMonthlyReportComponent,
} from './attendance/attendance-monthly-report/attendance-monthly-report/attendance-monthly-report.component';
import {AttendanceUpdateComponent} from './attendance/attendance-update/attendance-update.component';
import {ProjectComponent} from './project/project.component';
import {ForgetPasswordComponent} from '../authentication/forget-password/forget-password.component';
import {HolidayCalenderComponent} from './holiday-calender/holiday-calender.component';
import {CreateHolidayComponent} from './holiday-calender/create-holiday/create-holiday.component';
import {AuthguardGuard} from '../authentication/authguard.guard';
import {PermissionList} from '../authentication/permission-list';
import {OrganogramComponent} from './organogram/organogram.component';
import {DepartmentsComponent} from './departments/departments.component';
import {EvaluationsComponent} from './evaluations/evaluations.component';
import {CreateEvaluationsComponent} from './evaluations/create-evaluations/create-evaluations.component';
import {PolicyBoardComponent} from './policy-board/policy-board.component';
import {CreatePolicyComponent} from './policy-board/create-policy/create-policy.component';
import {UpdatePolicyComponent} from './policy-board/update-policy/update-policy.component';
import {DashboardComponent} from './dashboard/dashboard.component';
import {ProfileComponent} from '../authentication/profile/profile.component';
import {AdministrationComponent} from './administration/administration.component';
import {NotificationComponent} from './notification/notification.component';
import {DashboardNewModule} from './dashboard-new/dashboard-new.module';
import {ProfileUiNewComponent} from '../authentication/profile-ui-new/profile-ui-new.component';
import { NewProfileComponent } from '../authentication/new-profile/new-profile.component';
import { CallCenterAttendanceComponent } from './call-center-attendance/call-center-attendance.component';
import {EmployeeBloodInfoComponent} from './employee-blood-info/employee-blood-info.component';
import {
  CallCenterAttendanceDipComponent
} from './call-center-attendance/call-center-attendance-dip/call-center-attendance-dip.component';
import { CallCenterAttendanceLandComponent } from './call-center-attendance/call-center-attendance-land/call-center-attendance-land.component';
import { PerformanceEvaluationComponent } from './performance-evaluation/performance-evaluation.component';
import { PerformanceEvaluationHrDashboardComponent } from './performance-evaluation/performance-evaluation-hr-dashboard/performance-evaluation-hr-dashboard.component';
import { PerformanceEvaluationSupervisorDashboardComponent } from './performance-evaluation/performance-evaluation-supervisor-dashboard/performance-evaluation-supervisor-dashboard.component';

const permissionList = PermissionList;
const routes: Routes = [{
  path: '',
  component: PagesComponent,
  children: [
    {
      path: 'dashboard/ui',
      component: DashboardComponent,
    },
    {
      path: 'blood-info',
      component: EmployeeBloodInfoComponent,
    },
    {
      path: 'new-profile',
      component: ProfileComponent,
    },
    {
      path: 'profile-ui-new',
      component: ProfileUiNewComponent,
    },
    {
      path: 'profile',
      component: NewProfileComponent,
    },
    {
      path: 'administration',
      component: AdministrationComponent,
    },
    {
      path: 'password-reset',
      component: ForgetPasswordComponent,
    },
    {
      path: 'holiday-calendar',
      component: HolidayCalenderComponent,
    },
    {
      path: 'policy',
      component: PolicyBoardComponent,
    },
    {
      path: 'create-policy',
      component: CreatePolicyComponent,
    },
    {
      path: 'update-policy',
      component: UpdatePolicyComponent,
    },
    {
      path: 'notification',
      component: NotificationComponent,
    },
    {
      path: 'departments',
      component: DepartmentsComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.project.getAll,
      },
    },
    {
      path: 'organogram',
      component: OrganogramComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.employee.getAll,
      },
    },
    {
      path: 'evaluations',
      component: EvaluationsComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.employee.getAll,
      },
    },
    {
      path: 'add-evaluation',
      component: CreateEvaluationsComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.employee.getAll,
      },
    },
    {
      path: 'holiday-calendar/create',
      component: CreateHolidayComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.holiday.saveInfo,
      },
    },
    {
      path: 'attendance/monthly-attendance-history/:item',
      component: AttendanceMonthlyReportComponent,
    },
    {
      path: 'attendance/update-attendance',
      component: AttendanceUpdateComponent,
    },
    {
      path: 'project',
      component: ProjectComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.project.getAll,
      },
    },
    {
      path: 'employees',
      loadChildren: () => import('./employees/employees.module')
        .then(m => m.EmployeesModule),
    },
    {
      path: 'dashboard',
      loadChildren: () => import('./dashboard-new/dashboard-new.module')
        .then(m => m.DashboardNewModule),
    },
    {
      path: 'attendance-leave',
      loadChildren: () => import('./attendance-leave/attendance-leave.module')
        .then(m => m.AttendanceLeaveModule),
    },
    {
      path: 'attendance',
      loadChildren: () => import('./attendance/attendance.module')
        .then(m => m.AttendanceModule),
    },
    // {
    //   path: 'dashboard',
    //   component: DashboardComponent,
    // },
    {
      path: 'layout',
      loadChildren: () => import('./layout/layout.module')
        .then(m => m.LayoutModule),
    },
    {
      path: 'notice-board',
      loadChildren: () => import('./notice-board/notice-board.module')
        .then(m => m.NoticeBoardModule),
    },
    {
      path: 'leave',
      loadChildren: () => import('./leave/leave.module')
        .then(m => m.LeaveModule),
    },    {
      path: 'reporting',
      loadChildren: () => import('./reporting/reporting.module')
        .then(m => m.ReportingModule),
    },
    {
      path: 'payroll',
      loadChildren: () => import('./payroll/payroll.module')
        .then(m => m.PayrollModule),
    },
    {
      path: 'self-service',
      loadChildren: () => import('./self-service/self-service.module')
        .then(m => m.SelfServiceModule),
    },
    {
      path: 'forms',
      loadChildren: () => import('./forms/forms.module')
        .then(m => m.FormsModule),
    },
    {
      path: 'ui-features',
      loadChildren: () => import('./ui-features/ui-features.module')
        .then(m => m.UiFeaturesModule),
    },
    {
      path: 'modal-overlays',
      loadChildren: () => import('./modal-overlays/modal-overlays.module')
        .then(m => m.ModalOverlaysModule),
    },
    {
      path: 'extra-components',
      loadChildren: () => import('./extra-components/extra-components.module')
        .then(m => m.ExtraComponentsModule),
    },
    {
      path: 'maps',
      loadChildren: () => import('./maps/maps.module')
        .then(m => m.MapsModule),
    },
    {
      path: 'charts',
      loadChildren: () => import('./charts/charts.module')
        .then(m => m.ChartsModule),
    },
    {
      path: 'editors',
      loadChildren: () => import('./editors/editors.module')
        .then(m => m.EditorsModule),
    },
    {
      path: 'tables',
      loadChildren: () => import('./tables/tables.module')
        .then(m => m.TablesModule),
    },
    {
      path: 'miscellaneous',
      loadChildren: () => import('./miscellaneous/miscellaneous.module')
        .then(m => m.MiscellaneousModule),
    },
    {
      path: 'call-center-attendance',
      component: CallCenterAttendanceComponent,
      // canActivate: [AuthguardGuard],
      // data: {
      //   //permission: permissionList.attendance.getInfo,
      // },
    },    {
      path: 'call-center-attendance-dip',
      component: CallCenterAttendanceDipComponent,
      // canActivate: [AuthguardGuard],
      // data: {
      //   //permission: permissionList.attendance.getInfo,
      // },
    },
    {
      path: 'call-center-attendance-land',
      component: CallCenterAttendanceLandComponent,
    },
    {
      path: 'performance-evaluation',
      component: PerformanceEvaluationComponent,
    },
    {
      path: 'performance-evaluation-hr-dashboard',
      component: PerformanceEvaluationHrDashboardComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.employee.getAll,
      },
    },
    {
      path: 'performance-evaluation-supervisor-dashboard',
      component: PerformanceEvaluationSupervisorDashboardComponent,
    },
    {
      path: '',
      redirectTo: '',
      pathMatch: 'full',
    },
    {
      path: '**',
      component: NotFoundComponent,
    },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {
}
