import {Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../authentication.service';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {ApiService} from '../../services/shared-services/api.service';
import {Router} from '@angular/router';
import {FormGroup} from '@angular/forms';
import {UploadProfilePicture, UserInfo} from './profile.model';
import {EmployeeService} from '../../services/module-based-services/employee.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {HttpClient} from '@angular/common/http';
import Swal from 'sweetalert2';
import {FileService} from '../../services/shared-services/file.service';
import {ProjectService} from '../../services/module-based-services/project.service';
import {Dimensions, ImageCroppedEvent} from 'ngx-image-cropper';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'ngx-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  maxFileSizeBit = 1 * 1024 * 1024; // 2 MB
  maxWidth = 2024; // Max width in pixels
  maxHeight = 2024; // Max height in pixels
  uploadProfilePicture: UploadProfilePicture = new UploadProfilePicture();
  isModalOpen = false;
  imageChangedEvent: any = '';
  croppedImage: any = '';
  canvasRotation = 0;
  rotation?: number;
  translateH = 0;
  translateV = 0;
  scale = 1;
  aspectRatio = 7 / 9;
  showCropper = false;
  containWithinAspectRatio = false;
  // transform: ImageTransform = { translateUnit: 'px'};
  imageURL?: string;
  loading = false;
  allowMoveImage = false;
  hidden = false;
  profileInfoForm: FormGroup;
  serviceUrl: String;
  user = null;
  userInfo: UserInfo = new UserInfo();
  imgPath: string;
  employeeProfilePicture: any;
  userRole: string = '';
  picture: File;
  pictureUpload: boolean = false;
  fileUpload: boolean = false;
  pictureUploadResponse: boolean;
  maxSizeInMB: number = 2; // Set the maximum file size in MB
  errorMessage: string | null = null;
  currentSupervisor = null;
  currentProjects = [];
  fileName: string;
  image: string;

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private projectService: ProjectService,
              private alertService: AlertService,
              private authService: AuthenticationService,
              private employeeService: EmployeeService,
              private http: HttpClient,
              private router: Router,
              private fileService: FileService,
              private sanitizer: DomSanitizer) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = this.authService.getUser();
    this.userRole = this.authService.getRole();
  }

  ngOnInit(): void {
    // if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
    //   this.router.navigate(['/pages/dashboard/home']);
    // }
    Swal.close();
    this.getEmployeeInfo();
    this.getCurrentProjectsAndSupervisor();
    this.getEmployeeProfilePicture();
  }

  imageData(value) {
    return `data:image/jpeg;base64,${value}`;
  }

  getEmployeeProfilePicture() {
    const employeeId = +this.user.id;
    if (employeeId) {
      this.employeeService.getProfilePictureForProfile(employeeId, 'profile_picture').subscribe(value => {
        if (value.replyMessage.profilePicture) {
          this.employeeProfilePicture = value.replyMessage.profilePicture;
        } else {
          this.pictureUpload = true;
          if (this.userInfo.gender?.toLowerCase() === 'male') {
            this.imgPath = 'assets/images/avatar.png';
          } else {
            this.imgPath = 'assets/images/avatar-female.png';
          }
          this.employeeProfilePicture = this.imgPath;
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting image');
      });
    }
  }

  getMimeType(base64String: string): string | null {
    const match = base64String.match(/data:(.*?);base64,/); // Regular expression to find MIME type
    return match ? match[1] : null; // Return MIME type or null if not found
  }

  uploadEmployeePicture() {
    this.uploadProfilePicture.employeeId = +this.user.id;
    this.uploadProfilePicture.profilePicture = this.image;
    this.uploadProfilePicture.fileType = this.getMimeType(this.image);
    this.uploadProfilePicture.folderName = this.userInfo.fullName;
    const employeeId = +this.user.id;
    this.fileService.saveUserRoleInfo(this.uploadProfilePicture).subscribe(
      res => {
        this.pictureUploadResponse = res.success;
        this.ngOnInit();
        this.pictureUpload = false;
        this.getEmployeeProfilePicture();
        this.alertService.showSuccessAlertMessage('Picture upload successfully');
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while uploading file: ');
      },
    );

  }

  getCurrentProjectsAndSupervisor() {
    const employeeId = +this.user.id;
    this.projectService.getProjectsAndSupervisorByEmployeeId(employeeId).subscribe(value => {
      this.currentProjects = value.extraInfo;
      this.currentSupervisor = value.replyMessage;
      // if (this.currentProjects.length !== 0) {
      //   this.currentProjects.map(x => {
      //     this.selectedProject.push(x.project);
      //   });
      // }

    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting current projects');
    });


    // this.projectService.getFunctionalManagersByEmployeeId(this.employeeId).subscribe(value => {
    //   this.currentFunctionalManager = value.replyMessage?.functionalManager;
    // }, error => {
    //   this.alertService.showSuccessAlertMessage('Error occurred while getting current supervisor');
    // });
  }

  fileChangeEvent(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Check file size
      if (file.size > this.maxFileSizeBit) {
        this.alertService.showWarn('Maximum file size is 1 MB');
      } else {

        // Check image dimensions using FileReader
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const img = new Image();
          img.src = e.target.result;

          img.onload = () => {
            if (img.width > this.maxWidth || img.height > this.maxHeight) {
              this.alertService.showWarn(`Image dimensions exceed ${this.maxWidth}x${this.maxHeight} pixels`);
            } else {
              this.fileName = event.fileName;
              this.loading = true;
              this.isModalOpen = true;
              this.imageChangedEvent = event; // Pass the event to the cropper if valid
            }
          };
        };
        reader.readAsDataURL(file);
      }
    }
    // this.fileName = event.fileName;
    // this.loading = true;
    // this.isModalOpen = true;
    // this.imageChangedEvent = event;
  }

  handlePictureInput() {
    // this.picture = this.base64ToFile(this.image, this.fileName);
    if (this.image) {
      // if (this.validateFileSize(this.picture)) {
      this.uploadEmployeePicture();
      this.getEmployeeProfilePicture();
      this.fileUpload = this.picture !== null;
      // } else {
      //   this.errorMessage = `File size should not exceed ${this.maxSizeInMB} MB.`;
      // }
    }

  }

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
        this.getEmployeeProfilePicture();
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

  imageCropped(event: ImageCroppedEvent) {

    this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(event.base64 || '');
    // this.fileSize = this.getBase64Size(event.base64) / (1024);
    // this.isDisabled = false;
    // if (this.maxFileSize < (this.getBase64Size(event.base64) / (1024 * 1024))) {
    //   this.resetDocument();
    //   this.alertService.showWarn('Maximum file size is ' + this.maxFileSize  is.imageBase64 = data;
    //   });
    // }
    this.image = event.base64;
  }

  imageLoaded() {
    this.showCropper = true;
  }

  cropperReady(sourceImageDimensions: Dimensions) {
    this.loading = false;
  }

  loadImageFailed() {
    console.error('Load image failed');
  }

  // Function to convert a base64 string to a File
  base64ToFile(base64String: string, fileName: string): File {
    // Split the base64 string into the header and the data
    const arr = base64String.split(',');
    const mime = arr[0].match(/:(.*?);/)[1]; // Extract the MIME type
    const bstr = atob(arr[1]); // Decode base64 string
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    // Convert the base64 decoded string to binary data
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    // Create a file from the binary data
    return new File([u8arr], fileName, {type: mime});
  }

}
