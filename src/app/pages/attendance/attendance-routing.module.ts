import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AttendanceComponent} from './attendance.component';
import {AttendanceUpdateListComponent} from './attendance-update-list/attendance-update-list.component';
import {AttendanceBackupComponent} from './attendence-backup/attendance-backup.component';
import {PermissionList} from '../../authentication/permission-list';

const permissionList = PermissionList;
const routes: Routes = [
  {path: '', component: AttendanceComponent},
  {path: 'request', component: AttendanceUpdateListComponent},
  {path: 'backup', component: AttendanceBackupComponent}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AttendanceRoutingModule {
}
