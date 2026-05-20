import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {RouterModule} from '@angular/router';

import {AuthenticationRoutingModule} from './authentication-routing.module';
import {NbAuthModule} from '@nebular/auth';
import {
    NbAlertModule,
    NbButtonModule, NbCardModule,
    NbCheckboxModule, NbIconModule,
    NbInputModule,
    NbLayoutModule, NbOptionModule,
    NbRouteTabsetModule,
    NbTabsetModule,
} from '@nebular/theme';
import {LoginComponent} from './login/login.component';
import {RegisterComponent} from './register/register.component';
import {ResetPasswordComponent} from './reset-password/reset-password.component';
import {ForgetPasswordComponent} from './forget-password/forget-password.component';
import { ProfileComponent } from './profile/profile.component';
import {ImageCropperModule} from 'ngx-image-cropper';
import { ProfileUiNewComponent } from './profile-ui-new/profile-ui-new.component';
import { NewProfileComponent } from './new-profile/new-profile.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';


@NgModule({
  declarations: [
    LoginComponent,
    RegisterComponent,
    ResetPasswordComponent,
    ForgetPasswordComponent,
    ProfileComponent,
    ProfileUiNewComponent,
    NewProfileComponent,
    PrivacyPolicyComponent,
  ],
    imports: [
        CommonModule,
        AuthenticationRoutingModule,
        FormsModule,
        RouterModule,
        NbAlertModule,
        NbInputModule,
        NbButtonModule,
        NbCheckboxModule,
        NbLayoutModule,
        NbAuthModule,
        NbIconModule,
        ReactiveFormsModule,
        NbCardModule,
        NbOptionModule,
        ImageCropperModule,
        NbTabsetModule,
        NbCardModule,
        NbRouteTabsetModule,
        NbIconModule,
        
    ],
})
export class AuthenticationModule {
}
