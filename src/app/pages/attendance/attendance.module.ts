import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {AttendanceRoutingModule} from './attendance-routing.module';
import {
  NbAutocompleteModule,
  NbButtonModule, NbCalendarModule, NbCardModule,
  NbDatepickerModule, NbFormFieldModule,
  NbIconModule,
  NbInputModule,
  NbSelectModule, NbSpinnerModule, NbTimepickerModule,
} from '@nebular/theme';
import {AttendanceStatusComponent} from './attendance-status/attendance-status.component';
import {
  AttendanceMonthlyReportComponent,
} from './attendance-monthly-report/attendance-monthly-report/attendance-monthly-report.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {
  MonthlyAttendanceJobCardComponent,
} from './attendance-monthly-report/monthly-attendance-job-card/monthly-attendance-job-card.component';
import {AttendanceUpdateComponent} from './attendance-update/attendance-update.component';
import {
  MonthlyAttendanceOfAllEmployeeComponent,
} from './attendance-monthly-report/monthly-attendance-of-all-employee/monthly-attendance-of-all-employee.component';
import {AttendanceUpdateListComponent} from './attendance-update-list/attendance-update-list.component';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {OnLeaveComponent} from './attendance-update-list/components/on-leave/on-leave.component';
import {HomeOfficeComponent} from './attendance-update-list/components/home-office/home-office.component';
import {InTimeComponent} from './attendance-update-list/components/in-time/in-time.component';
import {OutTimeComponent} from './attendance-update-list/components/out-time/out-time.component';
import {RemaksComponent} from './attendance-update-list/components/remaks/remaks.component';
import {ApproveButtonComponent} from './attendance-update-list/components/approve-button/approve-button.component';
import {AttendanceBackupComponent} from './attendence-backup/attendance-backup.component';
import { CustomDateRenderComponent } from './attendance-update-list/components/custom-date-render/custom-date-render.component';
import { CustomRendererComponent } from './attendance-update-list/components/custom-renderer/custom-renderer.component';


@NgModule({
  declarations: [
    AttendanceStatusComponent,
    AttendanceMonthlyReportComponent,
    MonthlyAttendanceJobCardComponent,
    AttendanceUpdateComponent,
    MonthlyAttendanceOfAllEmployeeComponent,
    AttendanceUpdateListComponent,
    OnLeaveComponent,
    HomeOfficeComponent,
    InTimeComponent,
    OutTimeComponent,
    RemaksComponent,
    ApproveButtonComponent,
    AttendanceBackupComponent,
    CustomDateRenderComponent,
    CustomRendererComponent,
  ],
    exports: [
        AttendanceMonthlyReportComponent,
        MonthlyAttendanceOfAllEmployeeComponent,
        AttendanceBackupComponent,
        InTimeComponent,
    ],
  imports: [
    CommonModule,
    NbAutocompleteModule,
    AttendanceRoutingModule,
    NbInputModule,
    ReactiveFormsModule,
    NbSelectModule,
    NbIconModule,
    NbButtonModule,
    NbDatepickerModule,
    NbCalendarModule,
    NbCardModule,
    NbTimepickerModule,
    NbFormFieldModule,
    FormsModule,
    Ng2SmartTableModule,
    NbSpinnerModule,
  ],
})
export class AttendanceModule {
}
