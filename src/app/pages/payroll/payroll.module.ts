import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {PayrollRoutingModule} from './payroll-routing.module';
import {SalaryHeadComponent} from './salary-head/salary-head.component';
import {SalaryProcessComponent} from './salary-process/salary-process.component';
import {SalaryConfigurationComponent} from './salary-configuration/salary-configuration.component';
import {PayrollComponent} from './payroll/payroll.component';
import {
  NbButtonModule,
  NbCardModule,
  NbDatepickerModule,
  NbIconModule,
  NbInputModule,
  NbSelectModule
} from "@nebular/theme";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Ng2SmartTableModule} from "ng2-smart-table";
import {
  SalaryConfigCategoryComponent
} from './salary-configuration/salary-config-catagory/salary-config-category.component';
import {SalaryConfigFixedComponent} from './salary-configuration/salary-config-fixed/salary-config-fixed.component';
import {SalaryConfigListComponent} from './salary-configuration/salary-config-list/salary-config-list.component';
import {UpdateSalaryProcessComponent} from './salary-process/update-salary-process/update-salary-process.component';


@NgModule({
  declarations: [
    SalaryHeadComponent,
    SalaryProcessComponent,
    SalaryConfigurationComponent,
    PayrollComponent,
    SalaryConfigCategoryComponent,
    SalaryConfigFixedComponent,
    SalaryConfigListComponent,
    UpdateSalaryProcessComponent,
  ],
  imports: [
    CommonModule,
    PayrollRoutingModule,
    NbCardModule,
    FormsModule,
    NbInputModule,
    ReactiveFormsModule,
    NbSelectModule,
    Ng2SmartTableModule,
    NbButtonModule,
    NbIconModule,
    NbDatepickerModule,
  ],
})
export class PayrollModule {
}
