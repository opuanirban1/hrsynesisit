import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AttendanceLeaveNewUiComponent } from './attendance-leave/attendance-leave-new-ui.component';
import {
    NbAutocompleteModule,
    NbButtonModule,
    NbCardModule,
    NbIconModule, NbInputModule,
    NbOptionModule,
    NbRouteTabsetModule,
    NbSelectModule,
    NbTabsetModule,
    NbBadgeModule,
    NbSpinnerModule, NbTooltipModule,
} from '@nebular/theme';
import {AttendanceLeaveRoutingModule} from './attendance-leave-routing.module';
import { AttendanceInformationUiComponent } from './attendance-information-ui/attendance-information-ui.component';
import { AttendanceRequestsUiComponent } from './attendance-requests-ui/attendance-requests-ui.component';
import { LeaveRequestsUiComponent } from './leave-requests-ui/leave-requests-ui.component';
import { PersonalApplicationUiComponent } from './personal-application-ui/personal-application-ui.component';
import {TableModule} from 'primeng/table';
import { AttendanceInformationComponent } from './attendance-information/attendance-information.component';
import { AttendanceRequestsComponent } from './attendance-requests/attendance-requests.component';
import {AttendanceModule} from '../attendance/attendance.module';
import { PersonalApplicationNewUiComponent } from './personal-application/personal-application-new-ui.component';
import { LeaveRequestsNewUiComponent } from './leave-requests/leave-requests-new-ui.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {DashboardNewModule} from '../dashboard-new/dashboard-new.module';
import {ChartModule} from 'angular2-chartjs';
import {PipesModule} from '../../pipes/pipes.module';
import { OutstationOfficeComponent } from './outstation-office/outstation-office.component';
import { OutstationDesktopComponent } from './outstation-desktop/outstation-desktop.component';

@NgModule({
  declarations: [
    AttendanceLeaveNewUiComponent,
    AttendanceInformationUiComponent,
    AttendanceRequestsUiComponent,
    LeaveRequestsUiComponent,
    PersonalApplicationUiComponent,
    AttendanceInformationComponent,
    AttendanceRequestsComponent,
    PersonalApplicationNewUiComponent,
    LeaveRequestsNewUiComponent,
    OutstationOfficeComponent,
    OutstationDesktopComponent],
    imports: [
        AttendanceLeaveRoutingModule,
        CommonModule,
        NbCardModule,
        NbRouteTabsetModule,
        NbTabsetModule,
        NbBadgeModule,
        AttendanceModule,
        NbIconModule,
        NbButtonModule,
        ReactiveFormsModule,
        FormsModule,
        NbOptionModule,
        NbSelectModule,
        DashboardNewModule,
        ChartModule,
        NbAutocompleteModule,
        NbInputModule,
        NbSpinnerModule,
        PipesModule,
        NbTooltipModule,
    ]})
export class AttendanceLeaveModule { }
