import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule, Routes} from '@angular/router';
import {LeaveComponent} from './leave.component';
import {LeaveApplicationComponent} from './leave-application/leave-application.component';
import {LeaveBalanceComponent} from './leave-balance/leave-balance.component';
import {LeaveApplicationGridComponent} from './leave-application-grid/leave-application-grid.component';
import {LeaveHistoryComponent} from './leave-history/leave-history.component';
import {LeaveRequestsComponent} from './leave-requests/leave-requests.component';
import {AuthguardGuard} from '../../authentication/authguard.guard';
import {PermissionList} from '../../authentication/permission-list';
import { LeaveAdjusterComponent } from './leave-adjuster/leave-adjuster.component';
import { LeaveHistoryEmployeesComponent } from './leave-history-employees/leave-history-employees.component';
import { EarnedLeaveEncashmentComponent } from './earned-leave-encashment/earned-leave-encashment.component';

const permissionList = PermissionList;
const routes: Routes = [{
  path: '',
  component: LeaveComponent,
  children: [
    {
      path: 'balance',
      component: LeaveBalanceComponent,
    },
    {
      path: 'application',
      component: LeaveApplicationComponent,
    },
    {
      path: 'application-grid',
      component: LeaveApplicationGridComponent,
      canActivate: [AuthguardGuard], data: {
        permission: permissionList.leaveApplication.getAll,
      },
    },
    {
      path: 'application-history',
      component: LeaveHistoryComponent,
    },
    {
      path: 'requests',
      component: LeaveRequestsComponent,
    },
    {
      path: '',
      redirectTo: 'balance',
      pathMatch: 'full',
    },
    {
      path: 'leave-adjuster',
      component: LeaveAdjusterComponent,
    },
    {
      path: 'leave-history-employees',
      component: LeaveHistoryEmployeesComponent,
    },
    {
      path: 'earned-leave-encashment',
      component: EarnedLeaveEncashmentComponent,
      canActivate: [AuthguardGuard],
      data: {
        permission: permissionList.leaveBalance.getAll,
      },
    },
  ],
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LeaveRoutingModule {
}
