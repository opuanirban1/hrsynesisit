import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SelfServiceListComponent } from './self-service-list/self-service-list.component';
import {SelfServiceRequestComponent} from './self-service-request/self-service-request.component';
import { SelfServiceResignationComponent } from './self-service-resignation/self-service-resignation.component';
import {RequisitionListComponent} from './requisition/requisition-list.component';
import {RequisitionRequestComponent} from './requisition/requisition-request.component';
import { ReferralListComponent } from './referral/referral-list.component';
import { ReferralRequestComponent } from './referral/referral-request.component';

const routes: Routes = [
  { path: 'list',
    component: SelfServiceListComponent
  },
  { path: 'save',
    component: SelfServiceRequestComponent
  },
  {
    path: 'resignation',
    component: SelfServiceResignationComponent
  },
  {
    path: 'requisition/list',
    component: RequisitionListComponent
  },
  {
    path: 'requisition/save',
    component: RequisitionRequestComponent
  },
  {
    path: 'referral/list',
    component: ReferralListComponent
  },
  {
    path: 'referral/save',
    component: ReferralRequestComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SelfServiceRoutingModule { }
