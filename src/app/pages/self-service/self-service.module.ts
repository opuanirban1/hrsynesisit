import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SelfServiceRoutingModule } from './self-service-routing.module';
import { SelfServiceRequestComponent } from './self-service-request/self-service-request.component';
import { SelfServiceListComponent } from './self-service-list/self-service-list.component';
import { SelfServiceResignationComponent } from './self-service-resignation/self-service-resignation.component';
import {RequisitionListComponent} from './requisition/requisition-list.component';
import {RequisitionRequestComponent} from './requisition/requisition-request.component';
import { ReferralListComponent } from './referral/referral-list.component';
import { ReferralRequestComponent } from './referral/referral-request.component';
import {
  NbCardModule,
  NbInputModule,
  NbAutocompleteModule,
  NbButtonModule,
  NbSelectModule,
  NbIconModule,
  NbDatepickerModule,
  NbMenuModule,
  NbContextMenuModule
} from '@nebular/theme';

@NgModule({
  declarations: [
    SelfServiceRequestComponent,
    SelfServiceListComponent,
    SelfServiceResignationComponent,
    RequisitionListComponent,
    RequisitionRequestComponent,
    ReferralListComponent,
    ReferralRequestComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SelfServiceRoutingModule,
    NbCardModule,
    NbInputModule,
    NbAutocompleteModule,
    NbButtonModule,
    NbSelectModule,
    NbIconModule,
    NbDatepickerModule,
    NbMenuModule.forRoot(),
    NbContextMenuModule
  ],
  exports: [
    SelfServiceListComponent
  ]
})
export class SelfServiceModule { }
