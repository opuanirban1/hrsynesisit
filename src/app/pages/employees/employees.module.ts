import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {
    NbActionsModule, NbAutocompleteModule,
    NbButtonModule,
    NbCardModule,
    NbDatepickerModule,
    NbIconModule,
    NbInputModule, NbLayoutModule,
    NbMenuModule,
    NbOptionModule,
    NbRadioModule,
    NbSelectModule,
    NbTabsetModule,
    NbTreeGridModule,
    NbUserModule,
} from '@nebular/theme';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {EmployeesComponent} from './employees.component';
import {CreateEmployeeComponent} from './create-employee/create-employee.component';
import {EmployeeProfileComponent} from './employee-profile/employee-profile.component';
import {LinkComponent} from './link/link.component';
import {EmployeeInfoComponent} from './employee-info/employee-info.component';
import {AddressInfoComponent} from './employee-info/address-info/address-info.component';
import {EducationInfoComponent} from './employee-info/education-info/education-info.component';
import {ExperienceInfoComponent} from './employee-info/experience-info/experience-info.component';
import {QualificationInfoComponent} from './employee-info/qualification-info/qualification-info.component';
import {FamilyInfoComponent} from './employee-info/family-info/family-info.component';
import {HrOfficialComponent} from './employee-info/hr-official/hr-official.component';
import {ThemeModule} from '../../@theme/theme.module';
import {DashboardModule} from '../dashboard/dashboard.module';
import {ECommerceModule} from '../e-commerce/e-commerce.module';
import {MiscellaneousModule} from '../miscellaneous/miscellaneous.module';
import {Ng2SmartTableModule} from 'ng2-smart-table';
import {EmployeesRoutingModule} from './employees-routing.module';
import {CustomEditorComponent} from './custom-editor/custom-editor.component';
import {CertificateComponent} from './employee-info/qualification-info/certificate/certificate.component';
import {EmployeeStatusComponent} from './employee-status/employee-status.component';
import {ActionsComponent} from './actions/actions.component';
import {
  ActionsQualificationComponent,
} from './employee-info/qualification-info/actions-qualification/actions-qualification.component';
import {SupervisorComponent} from './employee-info/supervisor/supervisor.component';
import { JobDescriptionComponent } from './employee-info/job-description/job-description.component';
import {CustomValueComponent} from './custom-value/custom-value.component';
import { AdminCreateEmployeeComponent } from './admin-create-employee/admin-create-employee.component';
import { EmployeeInfoRequestComponent } from './employee-info-request/employee-info-request.component';
import { EmployeeBasicInfoComponent } from './employee-info-request/employee-basic-info/employee-basic-info.component';
import { ExperienceInformationComponent } from './employee-info-request/experience-information/experience-information.component';
import { EducationInformationComponent } from './employee-info-request/education-information/education-information.component';
import { TrainingAndCertificateComponent } from './employee-info-request/training-and-certificate/training-and-certificate.component';
import { BankInfoComponent } from './employee-info-request/bank-info/bank-info.component';
import { AddressInformationComponent } from './employee-info-request/address-information/address-information.component';
import { EmployeeInfoRequestListComponent } from './employee-info-request-list/employee-info-request-list.component';
import { CustomDetailsComponent } from './custom-details/custom-details.component';
import { CheckIsValueChangedComponent } from './employee-info-request/check-is-value-changed/check-is-value-changed.component';
import { NomineeInformationComponent } from './employee-info-request/nominee-information/nominee-information.component';
import {ImageCropperModule} from 'ngx-image-cropper';
import {PreviewEmployeeComponent} from './preview-employee/preview-employee.component';
import { SaveUserRoleComponent } from './save-user-role/save-user-role.component';
import { StatusComponent } from './status/status.component';


@NgModule({
    declarations: [
        EmployeesComponent,
        CreateEmployeeComponent,
        EmployeeProfileComponent,
        LinkComponent,
        EmployeeInfoComponent,
        AddressInfoComponent,
        EducationInfoComponent,
        ExperienceInfoComponent,
        QualificationInfoComponent,
        FamilyInfoComponent,
        HrOfficialComponent,
        CustomEditorComponent,
        CertificateComponent,
        EmployeeStatusComponent,
        ActionsComponent,
        ActionsQualificationComponent,
        SupervisorComponent,
        JobDescriptionComponent,
        CustomValueComponent,
        AdminCreateEmployeeComponent,
        EmployeeInfoRequestComponent,
        EmployeeBasicInfoComponent,
        ExperienceInformationComponent,
        EducationInformationComponent,
        TrainingAndCertificateComponent,
        BankInfoComponent,
        AddressInformationComponent,
        EmployeeInfoRequestListComponent,
        CustomDetailsComponent,
        CheckIsValueChangedComponent,
        NomineeInformationComponent,
        PreviewEmployeeComponent,
        SaveUserRoleComponent,
        StatusComponent,
    ],
    imports: [
        CommonModule,
        EmployeesRoutingModule,
        ThemeModule,
        NbMenuModule,
        NbCardModule,
        NbActionsModule,
        NbButtonModule,
        NbDatepickerModule,
        NbInputModule,
        NbOptionModule,
        NbRadioModule,
        NbSelectModule,
        DashboardModule,
        ECommerceModule,
        MiscellaneousModule,
        NbCardModule,
        NbTreeGridModule,
        NbIconModule,
        NbInputModule,
        Ng2SmartTableModule,
        ReactiveFormsModule,
        NbTabsetModule,
        NbUserModule,
        NbAutocompleteModule,
        ImageCropperModule,
        FormsModule,
        NbLayoutModule,
    ],
    exports: [
        BankInfoComponent
    ]
})
export class EmployeesModule {
}
