import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {SalaryHeadComponent} from './salary-head/salary-head.component';
import {SalaryProcessComponent} from './salary-process/salary-process.component';
import {SalaryConfigurationComponent} from './salary-configuration/salary-configuration.component';
import {PayrollComponent} from './payroll/payroll.component';
import {UpdateSalaryProcessComponent} from './salary-process/update-salary-process/update-salary-process.component';
import {BonusComponent} from './bonus/bonus.component';
import {LoanComponent} from './loan/loan.component';
import {AuthguardGuard} from '../../authentication/authguard.guard';
import {PermissionList} from '../../authentication/permission-list';

const permissionList = PermissionList;
const routes: Routes = [
  {
    path: '',
    component: PayrollComponent,
    children: [
      {
        path: 'salary-head',
        component: SalaryHeadComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.payroll.salaryHead,
        },
      },
      {
        path: 'salary-configuration',
        component: SalaryConfigurationComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.salaryConfig.getAll,
        },
      },
      {
        path: 'salary-process',
        component: SalaryProcessComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.salaryRecord.salaryHead,
        },
      },
      {
        path: 'salary-process/update-salary-record',
        component: UpdateSalaryProcessComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.salaryRecord.salaryHead,
        },

      },
      {
        path: 'bonus',
        component: BonusComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.payroll.salaryHead,
        },
      },
      {
        path: 'loan',
        component: LoanComponent,
        canActivate: [AuthguardGuard], data: {
          permission: permissionList.loan.getAll,
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PayrollRoutingModule {
}
