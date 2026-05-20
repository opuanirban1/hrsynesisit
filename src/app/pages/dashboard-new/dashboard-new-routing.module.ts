import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AttendanceBackupComponent} from '../attendance/attendence-backup/attendance-backup.component';
import {DashboardNewComponent} from './dashboard-new/dashboard-new.component';
import {DashboardPersonalComponent} from './dashboard-personal/dashboard-personal.component';
import {DashboardUiComponent} from './dashboard-ui/dashboard-ui.component';
import {ManagerialDashboardComponent} from './managerial-dashboard/managerial-dashboard.component';

const routes: Routes = [
  {path: '', component: DashboardNewComponent},
  {path: 'personal', component: DashboardPersonalComponent},
  {path: 'managerial', component: ManagerialDashboardComponent},
  {path: 'home', component: DashboardUiComponent}];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardNewRoutingModule {
}
