import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {CreateEmployeeComponent} from './create-employee/create-employee.component';
import {EmployeeInfoComponent} from './employee-info/employee-info.component';
import {EmployeeProfileComponent} from './employee-profile/employee-profile.component';
import {EmployeesComponent} from './employees.component';
import {AuthguardGuard} from '../../authentication/authguard.guard';
import {PermissionList} from '../../authentication/permission-list';
import {AdminCreateEmployeeComponent} from './admin-create-employee/admin-create-employee.component';
import {EmployeeInfoRequestComponent} from './employee-info-request/employee-info-request.component';
import {EmployeeInfoRequestListComponent} from './employee-info-request-list/employee-info-request-list.component';
import {PreviewEmployeeComponent} from './preview-employee/preview-employee.component';
import {SaveUserRoleComponent} from './save-user-role/save-user-role.component';


const permissionList = PermissionList;
const routes: Routes = [
  {
    path: '',
    component: EmployeesComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },
  {
    path: 'preview-employee',
    component: PreviewEmployeeComponent,
  },
  {
    path: 'employee-info-request',
    component: EmployeeInfoRequestComponent,
  },
  {
    path: 'employee-request-info/:employeeId',
    component: EmployeeInfoRequestComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.holiday.saveInfo,
    },
  },
  {
    path: 'save-user-role',
    component: SaveUserRoleComponent,
  },
  {
    path: 'create',
    component: CreateEmployeeComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },
  {
    path: 'create-employee',
    component: AdminCreateEmployeeComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },
  {
    path: 'employee-info-request-list',
    component: EmployeeInfoRequestListComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },

  {
    path: ':id',
    component: EmployeeInfoComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },

  {
    path: 'profile/view',
    component: EmployeeProfileComponent,
    canActivate: [AuthguardGuard], data: {
      permission: permissionList.employee.saveInfo,
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmployeesRoutingModule {
}
