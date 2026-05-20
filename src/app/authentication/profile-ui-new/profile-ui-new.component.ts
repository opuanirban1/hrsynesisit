import { Component, OnInit } from '@angular/core';


@Component({
  selector: 'ngx-profile-ui-new',
  templateUrl: './profile-ui-new.component.html',
  styleUrls: ['./profile-ui-new.component.scss']
})
export class ProfileUiNewComponent implements OnInit {

  constructor() { }

  visiblePersonalEducationalInformationDiv:boolean=true;
  visibleWorkExperience:boolean=false;
  visibleTrainingCertification:boolean=false;
  visibleBank:boolean=false;
  visibleFamilyNominee:boolean=false;
  isModalOpenPersonalDetails = false;
  isModalOpenContactDetails  = false;
  isModalOpenVerificationDetails = false;
  isModalOpenEducationalDetails = false;
  isModalOpenWorkExperienceDetails = false;
  isModalOpenTrainingDetails= false;
  isModalOpenCertificateDetails= false;
  isModalOpenBankDetails= false;
  isModalOpenFamilyandNomineeDetails= false;
  personalInfoAddDiv:boolean = true;
  contactInfoAddDiv:boolean = true;
  educationalInfoAddDiv:boolean = true;
  verificationInfoAddDiv:boolean = true;
  workExprienceInfoAddDiv:boolean = true;
  trainingInfoAddDiv:boolean = true;
  certificateInfoAddDiv:boolean = true;
  certificateInfoAddDivTow:boolean = true;
  bankInfoAddDiv:boolean = true;
  familyAndnomineeInfoAddDiv:boolean = true;
  personalDetailsDiv:boolean= false;
  contactDetailsDiv:boolean= false;
  verificationDetailsDiv:boolean= false;
  educationDetailsDiv:boolean= false;
  contactverificationDiv:boolean= false;
  permanentAddressDiv:boolean = false;
  workExperinceDetailsDiv:boolean = false;
  certificateDetailsMainDiv:boolean = false;
  trainingDetailsDiv:boolean = false;
  certificateDetailsDiv:boolean = false;
  bankInfoDetailsDiv:boolean = false;
  familyAndnomineeInfoDetailsDiv = false;

  ngOnInit(): void {
  }

  tabPersonalEducationalInformationDiv(){
    this.visiblePersonalEducationalInformationDiv = true;
    this.visibleWorkExperience = false;
    this.visibleTrainingCertification = false;
    this.visibleBank = false;
    this.visibleFamilyNominee = false;
  }

  tabWorkExperience(){
    this.visiblePersonalEducationalInformationDiv = false;
    this.visibleWorkExperience = true;
    this.visibleTrainingCertification = false;
    this.visibleBank = false;
    this.visibleFamilyNominee = false;
  }

  tabWorkTrainingCertification(){
    this.visiblePersonalEducationalInformationDiv = false;
    this.visibleWorkExperience = false;
    this.visibleTrainingCertification = true;
    this.visibleBank = false;
    this.visibleFamilyNominee = false;
  }

  tabBank(){
    this.visiblePersonalEducationalInformationDiv = false;
    this.visibleWorkExperience = false;
    this.visibleTrainingCertification = false;
    this.visibleBank = true;
    this.visibleFamilyNominee = false;
  }

  tabFamilyNominee(){
    this.visiblePersonalEducationalInformationDiv = false;
    this.visibleWorkExperience = false;
    this.visibleTrainingCertification = false;
    this.visibleBank = false;
    this.visibleFamilyNominee = true;
  }

  openModalPersonalDetails() {
    this.isModalOpenPersonalDetails = true; // Show the modal
  }

  openModalContactDetails(){
    this.isModalOpenContactDetails = true; // Show the modal
  }

  openModalVerificationDetails(){
    this.isModalOpenVerificationDetails = true;
  }

  openModalEducationalDetails(){
    this.isModalOpenEducationalDetails = true;
  }

  openModalWorkExperienceDetails(){
    this.isModalOpenWorkExperienceDetails = true;
  }

  openModalTrainingDetails(){
    this.isModalOpenTrainingDetails = true;
  }
  openModalCertificateDetails(){
    this.isModalOpenCertificateDetails = true;
  }

  openModalBankDetails(){
    this.isModalOpenBankDetails = true;
  }

  openModalFamilyandNomineeDetails(){
    this.isModalOpenFamilyandNomineeDetails = true;
  }

  closeModalPersonalDetails() {
    this.isModalOpenPersonalDetails = false; // Close the modal
  }

  closeModalContactDetails() {
    this.isModalOpenContactDetails = false; // Close the modal
  }

  closeModalVerificationDetails(){
    this.isModalOpenVerificationDetails = false;
  }

  closeModalEducationalDetails(){
    this.isModalOpenEducationalDetails = false;
  }

  closeModalWorkExperienceDetails(){
    this.isModalOpenWorkExperienceDetails = false;
  }

  closeModalTrainingDetails(){
    this.isModalOpenTrainingDetails = false;
  }

  closeModalCertificateDetails(){
    this.isModalOpenCertificateDetails = false;
  }
  closeModalBankDetails(){
    this.isModalOpenBankDetails=false;
  }

  closeModalFamilyandNomineeDetails(){
    this.isModalOpenFamilyandNomineeDetails=false;
  }


  savePersonalInfoButton(){
    this.personalInfoAddDiv = false;
    this.personalDetailsDiv = true;
    this.isModalOpenPersonalDetails = false;
  }

  saveContactInfoButton(){
    this.contactInfoAddDiv = false;
    this.contactDetailsDiv = true;
    this.isModalOpenContactDetails = false;
    this.contactverificationDiv= true;
  }

  saveVerificationInfoButton(){
    this.isModalOpenVerificationDetails = false;
    this.verificationDetailsDiv = true;
    this.verificationInfoAddDiv = false;
    this.contactverificationDiv= true;
  }

  saveEducationalInfoButton(){
    this.isModalOpenEducationalDetails = false;
    this.educationDetailsDiv = true;
    this.educationalInfoAddDiv = false;
  }

  saveWorkExperienceInfoButton(){
   this.workExperinceDetailsDiv = true;
   this.isModalOpenWorkExperienceDetails = false;
   this.workExprienceInfoAddDiv = false;
  }

  saveTrainingInfoButton(){
    this.isModalOpenTrainingDetails = false;
    this.certificateDetailsMainDiv = true;
    this.certificateInfoAddDivTow = true;
    this.trainingInfoAddDiv= false;
    this.certificateInfoAddDiv = false;
    this.trainingDetailsDiv = true;
  }

  saveCertificateInfoButton(){
    this.certificateDetailsDiv = true;
    this.certificateInfoAddDiv =false;
    this.isModalOpenCertificateDetails = false;
    this.certificateInfoAddDivTow = false;
    this.certificateDetailsMainDiv = true;
  }

  saveBankInfoButton(){
    this.isModalOpenBankDetails = false;
    this.bankInfoDetailsDiv=true;
    this.bankInfoAddDiv = false;
  }
  saveFamilyandNomineeInfoButton(){
    this.isModalOpenFamilyandNomineeDetails = false;
    this.familyAndnomineeInfoDetailsDiv=true;
    this.familyAndnomineeInfoAddDiv = false;
  }
  permanentAddressDivHide(){
    this.permanentAddressDiv = false;
  }

  permanentAddressDivShow(){
    this.permanentAddressDiv = true;
  }
}
