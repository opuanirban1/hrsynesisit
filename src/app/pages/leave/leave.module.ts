import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {LeaveApplicationComponent} from './leave-application/leave-application.component';
import {LeaveBalanceComponent} from './leave-balance/leave-balance.component';
import {LeaveComponent} from './leave.component';
import {LeaveRoutingModule} from './leave-routing.module';
import {
  NbAutocompleteModule,
  NbButtonModule,
  NbCardModule,
  NbDatepickerModule, NbDialogModule, NbIconModule,
  NbInputModule,
  NbSelectModule,
} from '@nebular/theme';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {LeaveApplicationGridComponent} from './leave-application-grid/leave-application-grid.component';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {LeaveHistoryComponent} from './leave-history/leave-history.component';
import { LeaveRequestsComponent } from './leave-requests/leave-requests.component';
import {CustomDateRenderComponent} from './custom-date/custom-date-render.component';
import {ButtonViewComponent} from './leave-application-grid/components/button-view/button-view.component';
import { LeaveAdjusterComponent } from './leave-adjuster/leave-adjuster.component';
import { EditButtonComponent } from './leave-adjuster/edit-button/edit-button.component';
import { LeaveHistoryEmployeesComponent } from './leave-history-employees/leave-history-employees.component';
import { StatusViewComponent } from './leave-application-grid/components/status-view/status-view.component';
import { EarnedLeaveEncashmentComponent } from './earned-leave-encashment/earned-leave-encashment.component';

@NgModule({
  declarations: [
    LeaveApplicationComponent,
    LeaveBalanceComponent,
    LeaveComponent,
    LeaveApplicationGridComponent,
    ButtonViewComponent,
    LeaveHistoryComponent,
    LeaveRequestsComponent,
    CustomDateRenderComponent,
    LeaveAdjusterComponent,
    EditButtonComponent,
    LeaveAdjusterComponent,
    LeaveHistoryEmployeesComponent,
    StatusViewComponent,
    EarnedLeaveEncashmentComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NbInputModule,
    NbCardModule,
    NbSelectModule,
    NbDatepickerModule,
    LeaveRoutingModule,
    NbButtonModule,
    Ng2SmartTableModule,
    NbIconModule,
    NbAutocompleteModule,
    FormsModule,
  ],
  exports: [
    LeaveApplicationGridComponent,  // Export if used in other modules
    ButtonViewComponent,
  ],
})
export class LeaveModule {
}
