import {ChangeDetectorRef, Component, ElementRef, EventEmitter, OnInit, Output, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {EmployeeService} from '../../../../services/module-based-services/employee.service';
import {EmployeeBasicInfo, RejectedEmployeeInfoDto, STATUS} from '../model';
import {EmployeeRequestService} from '../../../../services/module-based-services/employee-request.service';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {Dimensions, ImageCroppedEvent, ImageTransform, LoadedImage} from 'ngx-image-cropper';
import {DomSanitizer} from '@angular/platform-browser';
import {DatePipe} from '@angular/common';
import {NbTabsetComponent} from '@nebular/theme';

@Component({
  selector: 'ngx-employee-basic-info',
  templateUrl: './employee-basic-info.component.html',
  styleUrls: ['./employee-basic-info.component.scss'],
})
export class EmployeeBasicInfoComponent implements OnInit {
  @Output() tabSwitchEmitter = new EventEmitter<number>();

  switchTab(index: number): void {
    this.tabSwitchEmitter.emit(index); // Emit the tab index to switch
  }

  maxFileSizeBit = 1 * 1024 * 1024; // 2 MB
  maxWidth = 1024; // Max width in pixels
  maxHeight = 150; // Max height in pixels
  transform: ImageTransform = {};
  isModalOpen = false;
  isModalOpenForReject = false;
  imageChangedEvent: any = '';
  croppedImage: any = '';
  canvasRotation = 0;
  rotation?: number;
  translateH = 0;
  translateV = 0;
  rejectedReason: string;
  scale = 1;
  aspectRatio = 4 / 1.3;
  showCropper = false;
  containWithinAspectRatio = false;
  // transform: ImageTransform = { translateUnit: 'px'};
  imageURL?: string;
  loading = false;
  allowMoveImage = false;
  hidden = false;
  @ViewChild('imageInput') imageInput!: ElementRef;
  @Output() basicInformationEmitter = new EventEmitter<any>();
  basicEmployeeForm: FormGroup;
  genders: any[] = [];
  changes: any[] = [];
  maritalStatus: any[] = [];
  religions: any[] = [];
  bloodTypes: any[] = [];
  employmentTypes: any[] = [];
  employeeTypes: any[] = [];
  employeeBasicInfo: EmployeeBasicInfo = new EmployeeBasicInfo();
  rejectedEmployeeInfoDto: RejectedEmployeeInfoDto = new RejectedEmployeeInfoDto();
  user: any;
  userRole: string = '';
  employeeId: number;
  splitArray: string[] = [];
  isChange: number = 0;
  isDisabled: boolean = true;
  status: any;
  approvalPermission:string[] = [];
  maxFileSize = 1;
  imageBase64: string = '';
  image: string = '';
  imageRequiredFlag = false;
  file: File | any;
  fileSize: number;
  imageHeight: number;
  imageWidth: number;
  imageDimensions: { width: number; height: number } | null = null;
  base64String: string;
  isAdmin: boolean = false;

  constructor(private route: ActivatedRoute,
              private authService: AuthenticationService,
              private alertService: AlertService,
              private formBuilder: FormBuilder,
              private employeeRequestService: EmployeeRequestService,
              private employeeService: EmployeeService,
              private sanitizer: DomSanitizer,
              private datePipe: DatePipe,
              private cdr: ChangeDetectorRef) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.employeeId = +this.route.snapshot.paramMap.get('employeeId');
    // or subscribe to params if the component can be reused within the route
    this.route.paramMap.subscribe(params => {
      this.employeeId = +params.get('employeeId');
    });
    this.getEmployeeBasicInfo();
    this.userRole = this.authService.getRole();
    debugger;
    this.approvalPermission = this.authService.getApprovalPermission();
    this.prepareForm();
    if ((this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')
      && this.employeeId !== 0) {
      // this.employeeId = +localStorage.getItem('employeeInfoRequestId');
      this.getEmployeeBasicInformation();
    } else {
      this.isAdmin = true;
      this.employeeId = this.user.id;
      this.getEmployeeBasicInformation();
    }
    this.trackControlChanges();

  }

  // getFileTypeFromBase64(base64String: string): string {
  //
  //   // Check the starting characters of the Base64 string (magic numbers)
  //   if (base64String.startsWith('/9j/')) {
  //     return 'jpeg'; // Can be both 'jpg' and 'jpeg'
  //   } else if (base64String.startsWith('iVBORw0')) {
  //     return 'png';
  //   } else if (base64String.startsWith('R0lGOD')) {
  //     return 'gif';
  //   } else if (base64String.startsWith('SUkqA')) {
  //     return 'tiff';
  //   } else if (base64String.startsWith('Qk0')) {
  //     return 'bmp';
  //   } else {
  //     return 'unknown';
  //   }
  // }
  rejectEmployeeBasicInformation() {
    if (this.rejectedReason !== undefined && this.rejectedReason !== null) {
      this.rejectedEmployeeInfoDto.employeeId = this.employeeId;
      this.rejectedEmployeeInfoDto.rejectedReason = this.rejectedReason;
      this.employeeRequestService.rejectEmployeeBasicInformation(this.rejectedEmployeeInfoDto).subscribe(data => {
        this.alertService.showSuccessAlertMessage(data.replyMessage);
        this.isModalOpenForReject = false;
        this.rejectedReason = null;
      }, error => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    }
  }

  approveAddressInformation() {
    if (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN') {
      this.basicEmployeeForm.markAllAsTouched();
      const formData = this.basicEmployeeForm.value;
      this.employeeBasicInfo = formData;
      this.employeeBasicInfo.employeeId = this.employeeId;
      this.employeeBasicInfo.approveStatus = this.status;
      this.employeeBasicInfo.digitalSignature = this.image;
      this.employeeBasicInfo.changesColumns =
        [...new Set(this.changes.filter((value, index, self) => self.indexOf(value) === index))]?.toString();
      this.employeeRequestService.approveEmployeeBasicInformation(this.employeeBasicInfo).subscribe(data => {
        if (data.success) {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getEmployeeBasicInformation();
          setTimeout(() => {
            this.basicInformationEmitter.emit(this.employeeBasicInfo);
          }, 3000);
        } else
          this.alertService.showSuccessAlertMessage(data.replyMessage);
      }, error => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    } else {
      this.alertService.showErrorAlert('You do not have the permission to approve!');
    }
  }

  sendObjectToParent() {
    this.basicInformationEmitter.emit(this.employeeBasicInfo);
  }

  getEmployeeBasicInformation() {
    this.employeeRequestService.getEmployeeBasicInformation(this.employeeId).subscribe(data => {
      this.employeeBasicInfo = data.replyMessage;
      this.image = data.replyMessage.digitalSignature;
      this.fileSize = this.getBase64Size(data.replyMessage.digitalSignature);
      this.status = data.replyMessage?.approveStatus;
      // this.splitArray = this.employeeBasicInfo?.changesColumns?.split(',');
      if (this.employeeBasicInfo?.changesColumns !== '') {
        this.splitArray = Array.from(new Set(this.employeeBasicInfo?.changesColumns?.split(',')));
        this.changes.push(this.splitArray);
      }
      this.sendObjectToParent();
      this.basicEmployeeForm.patchValue({
        phoneNumber: data.replyMessage.phoneNumber,
        officialPhoneNumber: data.replyMessage.officialPhoneNumber,
        personalEmail: data.replyMessage.personalEmail,
        fatherName: data.replyMessage.fatherName,
        motherName: data.replyMessage.motherName,
        nidNumber: data.replyMessage.nidNumber,
        workLocation: data.replyMessage.workLocation,
        bloodGroup: data.replyMessage.bloodGroup,
        maritalStatus: data.replyMessage.maritalStatus,
        gender: data.replyMessage.gender,
        religion: data.replyMessage.religion,
        nationality: data.replyMessage.nationality,
        birthPlace: data.replyMessage.birthPlace,
        birthDate: new Date(data.replyMessage.birthDate),
        tin: data.replyMessage.tin,
        passportNumber: data.replyMessage.passportNumber,
        // New emergency contact fields
        emergencyContactName: data.replyMessage.emergencyContactName,
        emergencyContactRelationship: data.replyMessage.emergencyContactRelationship,
        emergencyContactAddress: data.replyMessage.emergencyContactAddress,
        emergencyContactMobile: data.replyMessage.emergencyContactMobile,
      }, {emitEvent: false});
      this.cdr.detectChanges();
    }, error => {
      this.alertService.showErrorAlert(error.error.replyMessage);
    });

  }

  getBase64Size(base64String: string): number {
    // Remove the Base64 header if present (e.g., "data:image/png;base64,")
    const base64Data = base64String?.split(',')[1] || base64String;

    // Calculate the length of the Base64 string
    const base64Length = base64Data?.length;

    // Calculate the number of padding characters ('=')
    const padding = (base64Data?.endsWith('==') ? 2 : base64Data?.endsWith('=') ? 1 : 0);

    // Calculate the size in bytes
    const sizeInBytes = (base64Length * 3) / 4 - padding;

    return sizeInBytes;
  }

  isThisChange(controlName: string): boolean {
    if (this.splitArray?.includes(controlName) && (this.userRole === 'SUPER_ADMIN' || this.userRole === 'ADMIN')) {
      return true;
    } else {
      return false;
    }
  }

  resetDocument() {
    this.imageInput.nativeElement.value = null;
    this.file = undefined;
    this.imageBase64 = '';
    this.imageRequiredFlag = true;
    this.croppedImage = null;
    this.image = this.employeeBasicInfo.digitalSignature;
    this.fileSize = null;
    this.isDisabled = true;
    // this.basicEmployeeForm.patchValue({
    //   imageBase64: null,
    // }, {emitEvent: false});
  }

  trackControlChanges() {
    // Initial check for form validity
    this.checkFormValidity();
    
    // Track changes in form controls
    Object.keys(this.basicEmployeeForm.controls).forEach(controlName => {
      this.basicEmployeeForm.get(controlName)?.valueChanges.subscribe(() => {
        if (this.basicEmployeeForm.get(controlName)?.dirty) {
          this.changes.push(controlName);
          this.isChange = this.changes?.length;
        }
        this.checkFormValidity();
      });
    });
  }

  // Helper method to check if all mandatory fields are filled
  checkFormValidity() {
    // List of mandatory field names
    const mandatoryFields = [
      'phoneNumber', 'gender', 'religion', 'bloodGroup', 'fatherName', 
      'motherName', 'workLocation', 'nidNumber', 'birthPlace', 'birthDate', 
      'maritalStatus', 'nationality', 'emergencyContactName', 'emergencyContactRelationship', 
      'emergencyContactAddress', 'emergencyContactMobile'
    ];
    
    // Check if all mandatory fields have values
    const allMandatoryFieldsFilled = mandatoryFields.every(field => {
      const control = this.basicEmployeeForm.get(field);
      const value = control?.value;
      
      // Check if the field has a value
      if (value === null || value === undefined || value === '') {
        return false;
      }
      
      // For phone numbers, check if they match the pattern
      if ((field === 'phoneNumber' || field === 'emergencyContactMobile') && 
          !(/^(01[3456789])(\d{8})$/.test(value))) {
        return false;
      }
      
      // For NID, check length
      if (field === 'nidNumber' && 
          (value.toString().length < 10 || value.toString().length > 17)) {
        return false;
      }
      
      return true;
    });

    // Check optional email field validity if it has a value
    const personalEmailControl = this.basicEmployeeForm.get('personalEmail');
    const personalEmailValue = personalEmailControl?.value;
    const isEmailValid = !personalEmailValue || 
      (personalEmailValue && personalEmailControl?.valid);

    // Update button state based on mandatory fields and email validity
    this.isDisabled = !allMandatoryFieldsFilled || !isEmailValid;
  }

  prepareForm() {
    this.basicEmployeeForm = this.formBuilder.group({
      phoneNumber: [null, [Validators.required, Validators.maxLength(11),
        Validators.pattern('^(01[3456789])(\\d{8})$')]],
      officialPhoneNumber: [''],
      personalEmail: ['', [Validators.email]],
      fatherName: ['', Validators.required],
      motherName: ['', Validators.required],
      nidNumber: [null, [Validators.required, Validators.minLength(10), Validators.maxLength(17)]],
      workLocation: ['', Validators.required],
      bloodGroup: ['', Validators.required],
      maritalStatus: ['', Validators.required],
      gender: ['', Validators.required],
      religion: ['', Validators.required],
      nationality: ['', Validators.required],
      birthPlace: ['', Validators.required],
      birthDate: ['', Validators.required],
      tin: [''],
      passportNumber: [''],
      imageBase: [''],
      // New emergency contact fields
      emergencyContactName: ['', Validators.required],
      emergencyContactRelationship: ['', Validators.required],
      emergencyContactAddress: ['', Validators.required],
      emergencyContactMobile: [null, [Validators.required, Validators.maxLength(11),
        Validators.pattern('^(01[3456789])(\\d{8})$')]],
    });
  }

  getEmployeeBasicInfo() {

    this.employeeService.getBasicInfo().subscribe(data => {
      this.genders = data.replyMessage.genders;
      this.religions = data.replyMessage.religions;
      this.maritalStatus = data.replyMessage.maritalStatus;
      this.employmentTypes = data.replyMessage.employmentTypes;
      this.employeeTypes = data.replyMessage.employeeTypes;
      this.bloodTypes = data.replyMessage.bloodTypes;
    });
  }

  onSubmit() {
    this.saveBasicInfo();
    this.basicEmployeeForm;
  }

  stripTime(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  saveBasicInfo() {
    this.basicEmployeeForm.markAllAsTouched();
    
    // Check if all mandatory fields are filled
    this.checkFormValidity();
    
    // Only proceed if all mandatory fields are filled
    if (!this.isDisabled) {
      const formData = this.basicEmployeeForm.value;
      this.employeeBasicInfo = formData;
      const onlyDate = this.stripTime(this.basicEmployeeForm.value.birthDate);
      const dateString = this.datePipe.transform(onlyDate, 'yyyy-MM-dd');
      this.employeeBasicInfo.birthDate = dateString;
      this.employeeBasicInfo.employeeId = this.user.id;
      this.employeeBasicInfo.approveStatus = STATUS.PENDING;
      this.employeeBasicInfo.imageByte = this.image;
      this.status = this.employeeBasicInfo.approveStatus;
      this.employeeBasicInfo.changesColumns = [...new Set(this.changes)].toString();

      this.employeeRequestService.saveEmployeeBasicInformation(this.employeeBasicInfo).subscribe(data => {
        if (data.success) {
          this.isDisabled = true;
          this.alertService.showSuccessAlertMessage(data.replyMessage);
          this.getEmployeeBasicInformation();
          this.basicInformationEmitter.emit(this.employeeBasicInfo);
          this.switchTab(1);
        } else {
          this.alertService.showSuccessAlertMessage(data.replyMessage);
        }
      }, error => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      });
    } else {
      this.alertService.showWarn('Please fill in all required fields.');
    }
  }

  openRejectModel() {
    this.isModalOpenForReject = true;
  }

// croper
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
              this.alertService.showWarn(`Image dimensions exceed width ${this.maxWidth} and height ${this.maxHeight} pixels`);
            } else {
              this.loading = true;
              this.isModalOpen = true;
              this.imageChangedEvent = event; // Pass the event to the cropper if valid
            }
          };
        };
        reader.readAsDataURL(file);
      }
    }

  }

  confirmModal(): void {
    this.isModalOpen = false;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.imageInput.nativeElement.value = null;
    this.file = undefined;
    this.imageBase64 = '';
    this.imageRequiredFlag = true;
    this.croppedImage = null;
    this.image = this.employeeBasicInfo.digitalSignature;
    this.fileSize = null;
    this.isDisabled = true;
  }

  closeModalForReject(): void {
    this.isModalOpenForReject = false;
    this.rejectedReason = null;
  }

  imageCropped(event: ImageCroppedEvent) {

    this.croppedImage = this.sanitizer.bypassSecurityTrustUrl(event.base64 || '');
    this.fileSize = this.getBase64Size(event.base64) / (1024);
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

  zoomOut() {
    this.scale -= .1;
    this.transform = {
      ...this.transform,
      scale: this.scale,
    };
    this.cdr.detectChanges();
  }

  zoomIn() {
    this.scale += .1;
    this.transform = {
      ...this.transform,
      scale: this.scale,
    };
    this.cdr.detectChanges();
  }

  getStatusPastTense(): string {
    if (this.status === 'VERIFY') return 'verified';
    if (this.status === 'APPROVE') return 'approved';
    if (this.status === 'REJECT') return 'rejected';
    return this.status?.toLowerCase() || '';
  }

  protected readonly STATUS = STATUS;
}
