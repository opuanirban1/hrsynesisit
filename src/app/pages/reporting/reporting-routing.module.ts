import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {PermissionList} from '../../authentication/permission-list';
import {ReportingComponent} from './reporting.component';
import {DailyAttendanceComponent} from './daily-attendance/daily-attendance.component';
import {WeeklyAttendanceComponent} from './weekly-attendance/weekly-attendance.component';
import {MonthAttendanceComponent} from './month-attendance/month-attendance.component';
import {AttendanceReportComponent} from './attendance-report/attendance-report.component';
import {DailyAttendanceReportComponent} from './daily-attendance-report/daily-attendance-report.component';
import {UnadjustedAttendanceComponent} from './unadjusted-attendance/unadjusted-attendance.component';
import {
  AdministrativeMonthlyReportComponent
} from './administrative-monthly-report/administrative-monthly-report.component';
import { MonthAttendanceCallCenterComponent } from './month-attendance-call-center/month-attendance-call-center.component';
import { MonthAttendanceCallCenterDipComponent } from './month-attendance-call-center-dip/month-attendance-call-center-dip.component';
import { CallCenterAttendanceHistoryComponent } from './call-center-attendance-history/call-center-attendance-history.component';
import { EarnedLeaveCalculatorComponent } from '../leave/earned-leave-calculator/earned-leave-calculator.component';
import { DetailedLeaveReportComponent } from './detailed-leave-report/detailed-leave-report.component';

const permissionList = PermissionList;
const routes: Routes = [{
  path: '',
  component: ReportingComponent,
  children: [
    {
      path: 'daily-attendance',
      component: DailyAttendanceComponent,
    },
    {
      path: 'weekly-attendance',
      component: WeeklyAttendanceComponent,
    },
    {
      path: 'monthly-attendance',
      component: MonthAttendanceComponent,
    },
    {
      path: 'attendance-report',
      component: AttendanceReportComponent,
    },
    {
      path: 'daily-attendance-report',
      component: DailyAttendanceReportComponent,
    },
    {
      path: 'unadjusted-attendance-report',
      component: UnadjustedAttendanceComponent,
    },
    {
      path: 'details-attendance-report',
      component: AdministrativeMonthlyReportComponent,
    },
    {
      path: 'month-attendance-call-center',
      component: MonthAttendanceCallCenterComponent,
    },
    {
      path: 'month-attendance-call-center-dip',
      component: MonthAttendanceCallCenterDipComponent,
    },
    {
      path: 'call-center-attendance-history',
      component: CallCenterAttendanceHistoryComponent,
    },
    {
      path: 'earned-leave-calculator',
      component: EarnedLeaveCalculatorComponent,
    },
    {
      path: 'detailed-leave-report',
      component: DetailedLeaveReportComponent,
    },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportingRoutingModule {
}
