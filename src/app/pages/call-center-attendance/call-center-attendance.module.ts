import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbButtonModule, NbSelectModule, NbCardModule, NbInputModule, NbDatepickerModule, NbIconModule, NbSpinnerModule, NbDialogModule } from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { CallCenterAttendanceComponent } from './call-center-attendance.component';
import { ButtonViewComponent } from './button-view/button-view.component';
import { ProfileActionButtonComponent } from './profile-action-button/profile-action-button.component';
import { FormsModule } from '@angular/forms';
import { CallCenterAttendanceDipComponent } from './call-center-attendance-dip/call-center-attendance-dip.component';
import { CallCenterAttendanceLandComponent } from './call-center-attendance-land/call-center-attendance-land.component';
import { LandActionButtonComponent } from './call-center-attendance-land/land-action-button.component';

@NgModule({
  declarations: [
    CallCenterAttendanceComponent,
    ButtonViewComponent,
    ProfileActionButtonComponent,
    CallCenterAttendanceDipComponent,
    CallCenterAttendanceLandComponent,
    LandActionButtonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NbButtonModule,
    NbSelectModule,
    NbCardModule,
    NbInputModule,
    NbDatepickerModule,
    NbIconModule,
    NbSpinnerModule,
    NbDialogModule.forChild(),
    Ng2SmartTableModule,
  ],
  exports: [
    CallCenterAttendanceComponent,
    CallCenterAttendanceDipComponent,
    CallCenterAttendanceLandComponent
  ],
  entryComponents: [
    ButtonViewComponent,
    ProfileActionButtonComponent,
    LandActionButtonComponent
  ]
})
export class CallCenterAttendanceModule { }
