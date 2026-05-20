import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DailyAttendanceComponent } from './daily-attendance/daily-attendance.component';
import {
  NbAutocompleteModule,
  NbButtonModule,
  NbCardModule, NbDatepickerModule,
  NbIconModule,
  NbInputModule,
  NbSelectModule,
  NbSpinnerModule,
  NbTooltipModule
} from '@nebular/theme';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {ReportingComponent} from './reporting.component';
import {ReportingRoutingModule} from './reporting-routing.module';
import { WeeklyAttendanceComponent } from './weekly-attendance/weekly-attendance.component';
import { MonthAttendanceComponent } from './month-attendance/month-attendance.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { AttendanceReportComponent } from './attendance-report/attendance-report.component';
import { DailyAttendanceReportComponent } from './daily-attendance-report/daily-attendance-report.component';
import { UnadjustedAttendanceComponent } from './unadjusted-attendance/unadjusted-attendance.component';
import { AdministrativeMonthlyReportComponent } from './administrative-monthly-report/administrative-monthly-report.component';
import { LeaveDetailsRendererComponent } from './administrative-monthly-report/leave-breakdown/leave-details-renderer.component';
import { MonthAttendanceCallCenterComponent } from './month-attendance-call-center/month-attendance-call-center.component';
import { MonthAttendanceCallCenterDipComponent } from './month-attendance-call-center-dip/month-attendance-call-center-dip.component';
import { CallCenterAttendanceHistoryComponent } from './call-center-attendance-history/call-center-attendance-history.component';
import { EarnedLeaveCalculatorComponent } from '../leave/earned-leave-calculator/earned-leave-calculator.component';
import { DetailedLeaveReportComponent } from './detailed-leave-report/detailed-leave-report.component';



@NgModule({
  declarations: [
    DailyAttendanceComponent,
    ReportingComponent,
    WeeklyAttendanceComponent,
    MonthAttendanceComponent,
    AttendanceReportComponent,
    DailyAttendanceReportComponent,
    UnadjustedAttendanceComponent,
    AdministrativeMonthlyReportComponent,
    LeaveDetailsRendererComponent,
    MonthAttendanceCallCenterComponent,
    MonthAttendanceCallCenterDipComponent,
    CallCenterAttendanceHistoryComponent,
    EarnedLeaveCalculatorComponent,
    DetailedLeaveReportComponent,
  ],
  imports: [
    CommonModule,
    NbCardModule,
    Ng2SmartTableModule,
    ReportingRoutingModule,
    NbButtonModule,
    NbIconModule,
    ReactiveFormsModule,
    NbSelectModule,
    FormsModule,
    NbAutocompleteModule,
    NbInputModule,
    NbDatepickerModule,
    NbSpinnerModule,
    NbTooltipModule,
  ],
})
export class ReportingModule { }
