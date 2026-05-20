import {Component, OnInit, ViewChild} from '@angular/core';
import {
  AddressInfo,
  BankInfo,
  EducationInformation,
  EmployeeBasicInfo, EmployeeInformationForApproveDto,
  ExperienceInformation, NomineeInformation,
  TrainingAndCertificateInfo
} from './model';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {FormBuilder} from '@angular/forms';
import {EmployeeRequestService} from '../../../services/module-based-services/employee-request.service';
import {NbTabsetComponent} from '@nebular/theme';

@Component({
  selector: 'ngx-employee-info-request',
  templateUrl: './employee-info-request.component.html',
  styleUrls: ['./employee-info-request.component.scss'],
})
export class EmployeeInfoRequestComponent implements OnInit {
  @ViewChild('tabset') tabset!: NbTabsetComponent;
  // Example badge count for Tab 2

  switchToTab(index: number): void {
    const tabs = this.tabset.tabs.toArray(); // Access all tabs
    if (index >= 0 && index < tabs.length) {
      tabs.forEach((tab, i) => tab.active = i === index); // Activate the selected tab
    }
  }
  educationInformation: EducationInformation = new EducationInformation();
  bankInfo: BankInfo = new BankInfo();
  experienceInformation: ExperienceInformation = new ExperienceInformation();
  nomineeInformation: NomineeInformation = new NomineeInformation();
  trainingAndCertificateInfo: TrainingAndCertificateInfo = new TrainingAndCertificateInfo();
  employeeBasicInfo: EmployeeBasicInfo = new EmployeeBasicInfo();
  addressInfo: AddressInfo = new AddressInfo();
  employeeInformationForApproveDto: EmployeeInformationForApproveDto = new EmployeeInformationForApproveDto();
  isVerify: boolean = false;
  user: any;
  userRole: string = '';
  employeeChangesCount: number = 0;
  bankChangesCount: number = 0;
  nomineeChangesCount: number = 0;
  experienceChangesCount: number = 0;
  trainingChangesCount: number = 0;
  addressChangesCount: number = 0;
  educationChangesCount: number = 0;
  splitArray: string[] = [];
  constructor(private authService: AuthenticationService,
              private alertService: AlertService,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.userRole = this.authService.getRole();
  }

  approve() {
    this.employeeInformationForApproveDto.bankInfoDto = this.bankInfo;
    this.employeeInformationForApproveDto.addressInfoDto = this.addressInfo;
    this.employeeInformationForApproveDto.educationInformationDto = this.educationInformation;
    this.employeeInformationForApproveDto.experienceInformationDto = this.experienceInformation;
    this.employeeInformationForApproveDto.employeeTrainingAndCertificateDto = this.trainingAndCertificateInfo;
    this.employeeInformationForApproveDto.workLocation = this.employeeBasicInfo.workLocation;
    this.employeeInformationForApproveDto.officialPhoneNumber = this.employeeBasicInfo.officialPhoneNumber;
    this.employeeInformationForApproveDto.contactNumber = this.employeeBasicInfo.phoneNumber;
    this.employeeInformationForApproveDto.personalEmail = this.employeeBasicInfo.personalEmail;
    this.employeeInformationForApproveDto.fatherName = this.employeeBasicInfo.fatherName;
    this.employeeInformationForApproveDto.motherName = this.employeeBasicInfo.motherName;
    this.employeeInformationForApproveDto.nidNumber = this.employeeBasicInfo.nidNumber;
    this.employeeInformationForApproveDto.employeeId = this.employeeBasicInfo.employeeId;
    this.employeeInformationForApproveDto.maritalStatus = this.employeeBasicInfo.maritalStatus;
    this.employeeInformationForApproveDto.bloodGroup = this.employeeBasicInfo.bloodGroup;
    this.employeeInformationForApproveDto.religion = this.employeeBasicInfo.religion;
    this.employeeInformationForApproveDto.gender = this.employeeBasicInfo.gender;
    this.employeeInformationForApproveDto.nationality = this.employeeBasicInfo.nationality;
    this.employeeInformationForApproveDto.birthPlace = this.employeeBasicInfo.birthPlace;
    this.employeeInformationForApproveDto.eTinNumber = this.employeeBasicInfo.tin;
    this.employeeInformationForApproveDto.approve = true;
    this.employeeInformationForApproveDto.approveBy = this.user.id;
    this.employeeRequestService.approve(this.employeeInformationForApproveDto).subscribe(data => {
      if (data.success)
        this.alertService.showSuccessAlertMessage(data.replyMessage);
      else
        this.alertService.showSuccessAlertMessage(data.replyMessage);
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });


  }

  isAllVerify() {
    if (this.educationInformation.employeeId !== undefined && this.bankInfo.employeeId !== undefined
      && this.experienceInformation.employeeId !== undefined
      && this.employeeBasicInfo.employeeId !== undefined && this.addressInfo.employeeId !== undefined
      && this.trainingAndCertificateInfo.employeeId !== undefined) {
      this.isVerify = true;
    } else {
      this.isVerify = false;
    }
  }

  handleObjectFromChild(receivedObject: any) {
    this.educationInformation = receivedObject;
    this.isAllVerify();
    this.educationInformation?.educationInformationLists?.map(x => {
      if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
        x.requestCount !== x.approveCount && x.changesColumns !== null && x.changesColumns !== '') {
        this.splitArray = x?.changesColumns?.split(',');
        this.educationChangesCount = this.splitArray.length;
      }
    });
  }

  handleObjectFromBank(receivedObject: any) {
    this.bankInfo = receivedObject;
    this.isAllVerify();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
      this.bankInfo.requestCount !== this.bankInfo.approveCount && this.bankInfo.changesColumns !== null
      && this.bankInfo.changesColumns !== '') {
      this.splitArray = this.bankInfo?.changesColumns?.split(',');
      this.bankChangesCount = this.splitArray.length;
    }
  }
  handleObjectFromNominee(receivedObject: any) {
    this.nomineeInformation = receivedObject;
    this.isAllVerify();
    this.nomineeInformation?.nomineeInformationList?.map(x => {
      if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
        x.requestCount !== x.approveCount && x.changesColumns !== null && x.changesColumns !== '') {
        this.splitArray = x?.changesColumns?.split(',');
        this.nomineeChangesCount = this.nomineeChangesCount + this.splitArray.length;
      }
    });
  }

  handleObjectFromExperience(receivedObject: any) {
    this.experienceInformation = receivedObject;
    this.isAllVerify();
    this.experienceInformation?.experienceList?.map(x => {
      if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
        x.requestCount !== x.approveCount && x.changesColumns !== null && x.changesColumns !== '') {
        this.splitArray = x?.changesColumns?.split(',');
        this.experienceChangesCount = this.experienceChangesCount + this.splitArray.length;
      }
    });
  }

  handleObjectFromTraining(receivedObject: any) {
    this.trainingAndCertificateInfo = receivedObject;
    this.isAllVerify();
    this.trainingAndCertificateInfo?.certificateLists?.map(x => {
      if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
        x.requestCount !== x.approveCount && x.changesColumns !== null && x.changesColumns !== '') {
        this.splitArray = x?.changesColumns?.split(',');
        this.trainingChangesCount = this.splitArray.length;
      }
    });
  }

  handleObjectFromAddress(receivedObject: any) {
    this.addressInfo = receivedObject;
    this.isAllVerify();
    this.addressInfo.addressList.map(x => {
      if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
        x.requestCount !== x.approveCount && x.changesColumns !== null && x.changesColumns !== '') {
        this.splitArray = x?.changesColumns?.split(',');
        this.addressChangesCount = this.addressChangesCount + this.splitArray.length;
      }
    });
  }

  handleObjectFromBasic(receivedObject: any) {
    this.employeeBasicInfo = receivedObject;
    this.isAllVerify();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') &&
      this.employeeBasicInfo.requestCount !== this.employeeBasicInfo.approveCount &&
      this.employeeBasicInfo.changesColumns !== null && this.employeeBasicInfo.changesColumns !== '') {
      this.splitArray = this.employeeBasicInfo?.changesColumns?.split(',');
      this.employeeChangesCount = this.splitArray.length;
    }
  }
}
