import { NgModule } from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AttendanceLeaveNewUiComponent} from './attendance-leave/attendance-leave-new-ui.component';
import {AttendanceInformationUiComponent} from './attendance-information-ui/attendance-information-ui.component';
import {AttendanceRequestsUiComponent} from './attendance-requests-ui/attendance-requests-ui.component';
import {PersonalApplicationUiComponent} from './personal-application-ui/personal-application-ui.component';
import {LeaveRequestsUiComponent} from './leave-requests-ui/leave-requests-ui.component';
import {AttendanceInformationComponent} from './attendance-information/attendance-information.component';
import {AttendanceRequestsComponent} from './attendance-requests/attendance-requests.component';

import {PersonalApplicationNewUiComponent} from './personal-application/personal-application-new-ui.component';
import {LeaveRequestsNewUiComponent} from './leave-requests/leave-requests-new-ui.component';
import {OutstationOfficeComponent} from './outstation-office/outstation-office.component';
import {OutstationDesktopComponent} from './outstation-desktop/outstation-desktop.component';

const routes: Routes = [
  {path: '', component: AttendanceLeaveNewUiComponent},
  {path: 'leave-requests-ui', component: LeaveRequestsUiComponent},
  {path: 'personal-application-ui', component: PersonalApplicationUiComponent},
  {path: 'requests', component: AttendanceRequestsComponent},
  {path: 'information', component: AttendanceInformationComponent},
  {path: 'requests-ui', component: AttendanceRequestsUiComponent},
  {path: 'information-ui', component: AttendanceInformationComponent},
  {path: 'personal-application-new-ui', component: PersonalApplicationNewUiComponent},
  {path: 'leave-requests-new-ui', component: LeaveRequestsNewUiComponent},
  {path: 'attendance-outstation-office', component: OutstationOfficeComponent},
  {path: 'attendance-outstation-desktop', component: OutstationDesktopComponent},
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]})
export class AttendanceLeaveRoutingModule { }
