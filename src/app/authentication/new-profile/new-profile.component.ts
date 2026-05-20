import { Component, OnInit } from '@angular/core';
import { EmployeeService } from '../../services/module-based-services/employee.service';
import { AlertService } from '../../services/shared-services/alert.service';
import { EmployeeRequestService } from '../../services/module-based-services/employee-request.service';
import { AuthenticationService } from '../authentication.service';
import { TrainingAndCertificateInfo } from '../../pages/employees/employee-info-request/model';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { FileService } from '../../services/shared-services/file.service';
import { UploadProfilePicture, UserInfo } from '../profile/profile.model';
//import {UploadProfilePicture, UserInfo} from './profile.model';

@Component({
  selector: 'ngx-new-profile',
  templateUrl: './new-profile.component.html',
  styleUrls: ['./new-profile.component.scss'],
  animations: [
    trigger('collapseExpand', [
      state('collapsed', style({ height: '0px', overflow: 'hidden', opacity: 0 })),
      state('expanded', style({ height: '*', overflow: 'visible', opacity: 1 })),
      transition('collapsed <=> expanded', [
        animate('300ms ease-in-out')
      ])
    ])
  ]
})
export class NewProfileComponent implements OnInit {

  isPersonalRowCollapsed: boolean = false;
  isEducationRowCollapsed: boolean = false;
  isWorkRowCollapsed: boolean = false;
  isTrainingRowCollapsed: boolean = false;
  isBankRowCollapsed: boolean = false;
  isFamAndNomRowCollapsed: boolean = false;

  imgPath: string;
  employeeProfilePicture: any;
  pictureUpload: boolean = false;
  employeeId: number;
  user: any;

  employeeDetails: any;
  employeeSupervisor: any;
  employeeEdu: any;
  employeeExp: any;
  employeeTrain: any;
  employeeBank: any;
  gender: any;
  employeeNom: any;
  employeeAddress: any;
  employeeFamily: any;
  errorMessage: string | null = null;
  croppedImage: any = '';
  fileUpload: boolean = false;
  pictureUploadResponse: boolean;

  aspectRatio = 2 / 2;
  containWithinAspectRatio = false;

  constructor(
    private router: Router,
    private employeeRequestService: EmployeeRequestService,
    private employeeService: EmployeeService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private sanitizer: DomSanitizer,
    private fileService: FileService
  ) {this.user = this.authService.getUser(); }

  ngOnInit(): void {
    this.employeeId = this.user.id;
    if (this.employeeId) {
      this.getEmployeeProfileDetails(this.employeeId);
    }
  }
  maxFileSizeBit = 1 * 1024 * 1024; // 1 MB
  maxWidth = 2024; // Max width in pixels
  maxHeight = 2024; // Max height in pixels
  isModalOpen = false;
  loading = false;
  imageChangedEvent: any = '';
  fileName: string;

  visiblePersonalEducationalInformationDiv:boolean=true;
  visibleWorkExperience:boolean=false;
  visibleTrainingCertification:boolean=false;
  visibleBank:boolean=false;
  visibleFamilyNominee:boolean=false;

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

  personalDetailsDiv:boolean= true;
  contactDetailsDiv:boolean= true;
  verificationDetailsDiv:boolean= true;
  educationDetailsDiv:boolean= true;
  contactverificationDiv:boolean= true;
  permanentAddressDiv:boolean = true;
  workExperinceDetailsDiv:boolean = true;
  certificateDetailsMainDiv:boolean = true;
  trainingDetailsDiv:boolean = true;
  certificateDetailsDiv:boolean = true;
  bankInfoDetailsDiv:boolean = true;
  familyAndnomineeInfoDetailsDiv = true;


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

  getEmployeeProfileDetails(id: number): void {
    this.employeeRequestService.getEmployeeProfileDetails(id).subscribe(
      (data) => {
        this.employeeDetails = data.replyMessage;
        this.employeeSupervisor = data.extraInfo;

        this.employeeExp = this.employeeDetails.experienceList.map(exp => {
          if (typeof exp.responsibilities === 'string') {
            exp.responsibilities = exp.responsibilities.split('.').map(res => res.trim()).filter(res => res !== '');
          }
          return exp;
        });

        this.employeeNom = this.employeeDetails.nomineeList
        .map((nominee: any) => nominee.nomineeInformationList)
        .flat();

        this.employeeFamily = this.employeeDetails.familyNoNomineeList
        .map((family: any) => family.nomineeInformationList)
        .flat();

        this.employeeEdu = this.employeeDetails.educationList;
        this.employeeBank = this.employeeDetails.bankInfoList;
        this.employeeTrain = this.employeeDetails.trainingList;
        this.employeeAddress =  this.employeeDetails.addressList;


        this.gender = this.employeeDetails.gender;
        this.getEmployeeProfilePicture(this.employeeId, this.gender );

      },
      (error) => {
        this.alertService.showErrorAlert(
          error.error?.replyMessage || 'Failed to load employee details.',
        );
      },
    );
  }

  imageData(value) {
    return `data:image/jpeg;base64,${value}`;
  }
  getEmployeeProfilePicture(id: number, gender: string) {
    if (id) {
      this.employeeService.getProfilePictureForProfile(id, 'profile_picture').subscribe({
        next: (value) => {
          if (value.replyMessage.profilePicture) {
            this.employeeProfilePicture = value.replyMessage.profilePicture;
          } else {
            if (gender.toLowerCase() === 'male') {
              this.imgPath = 'assets/images/avatar.png';
            } else if (gender.toLowerCase() === 'female') {
              this.imgPath = 'assets/images/avatar-female.png';
            }
            this.employeeProfilePicture = this.imgPath;
          }
        },
        error: (error) => {
          this.alertService.showErrorAlert('Error occurred while getting image');
        }
      });
    }
  }

  fileChangeEvent(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Check file size
      if (file.size > this.maxFileSizeBit) {
        this.alertService.showWarn('Maximum file size is 1 MB');
        return;
      }

      // Check image dimensions using FileReader
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.src = e.target.result;

        img.onload = () => {
          if (img.width > this.maxWidth || img.height > this.maxHeight) {
            this.alertService.showWarn(`Image dimensions exceed ${this.maxWidth}x${this.maxHeight} pixels`);
          } else {
            this.fileName = file.name;
            this.loading = true;
            this.isModalOpen = true;
            this.imageChangedEvent = event;
          }
        };
      };
      reader.readAsDataURL(file);
    }
  }

  handlePictureInput() {
    // this.picture = this.base64ToFile(this.image, this.fileName);
    if (this.image) {
      // if (this.validateFileSize(this.picture)) {
      this.uploadEmployeePicture();
      this.getEmployeeProfilePicture(this.employeeId, this.gender);
      this.fileUpload = this.image !== null;
      // } else {
      //   this.errorMessage = `File size should not exceed ${this.maxSizeInMB} MB.`;
      // }
    }

  }

  uploadEmployeePicture() {
    const uploadProfilePicture = new UploadProfilePicture();
    uploadProfilePicture.employeeId = +this.user.id;
    uploadProfilePicture.profilePicture = this.image;
    uploadProfilePicture.fileType = this.getMimeType(this.image);
    uploadProfilePicture.folderName = this.employeeDetails?.fullName;

    this.fileService.saveUserRoleInfo(uploadProfilePicture).subscribe({
      next: (res) => {
        this.pictureUploadResponse = res.success;
        this.pictureUpload = false;
        this.getEmployeeProfilePicture(this.employeeId, this.gender);
        this.alertService.showSuccessAlertMessage('Picture uploaded successfully');
      },
      error: (error) => {
        this.alertService.showErrorAlert('Error occurred while uploading file');
      }
    });
  }

  maxSizeInMB: number = 2; // Set the maximum file size in MB
  userInfo: any;

  validateFileSize(file: File): boolean {
    const fileSizeInMB = file.size / (1024 * 1024);
    return fileSizeInMB <= this.maxSizeInMB;
  }

  getEmployeeInfo() {
    const employeeId = +this.user.id;
    this.employeeService.getEmployeeById(employeeId).subscribe(
      (res) => {
        if (res.replyMessage === null) {
          this.router.navigate(['/pages/dashboard/home']);
        }
        this.userInfo = res.replyMessage;
        this.getEmployeeProfilePicture(employeeId, 'profile_picture');
      }, error => {
        this.router.navigate(['/pages/dashboard/home']);
      });
  }

  closeModalAndConfirm(): void {
    this.handlePictureInput();
    this.isModalOpen = false;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }
  image: string;
  showCropper = false;

  imageCropped(event: any) {
    this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(event.base64 || '');
    this.image = event.base64;
  }

  imageLoaded() {
    this.showCropper = true;
  }

  cropperReady(sourceImageDimensions: any) {
    this.loading = false;
  }

  loadImageFailed() {
    console.error('Load image failed');
  }

  getMimeType(base64String: string): string {
    const match = base64String.match(/data:(.*?);base64,/);
    return match ? match[1] : 'image/png';
  }

}
