import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AlertService } from '../../../services/shared-services/alert.service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { EmployeeService } from '../../../services/module-based-services/employee.service';
import { UserInfo } from '../../../authentication/profile/profile.model';
import {EmployeeRequestService} from '../../../services/module-based-services/employee-request.service';


@Component({
  selector: 'ngx-preview-employee',
  templateUrl: './preview-employee.component.html',
  styleUrls: ['./preview-employee.component.scss'],
})
export class PreviewEmployeeComponent implements OnInit {
  @ViewChild('employeeDetailsContent') employeeDetailsContent!: ElementRef;
  employeeId: number;
  employeeDetails: any;
  loading: boolean = true;

  imgPath: string;
  employeeProfilePicture: any;
  pictureUpload: boolean = false;
  userInfo: UserInfo = new UserInfo();
  isLoadingPDF: boolean = false;


  constructor(
    private employeeRequestService: EmployeeRequestService,
    private alertService: AlertService,
    private employeeService: EmployeeService,
  ) {}

  ngOnInit(): void {
    this.employeeId = Number(sessionStorage.getItem('employeeInfoRequestId'));

    if (this.employeeId) {
      this.getEmployeeDetailsInformation(this.employeeId);
    }
  }

  getEmployeeDetailsInformation(id: number): void {
    this.employeeRequestService.getEmployeeDetailsInformation(id).subscribe({
      next: (data) => {
        this.employeeDetails = data.replyMessage;
        this.loading = false;
        this.getEmployeeProfilePicture(this.employeeId);
      },
      error: (error) => {
        this.alertService.showErrorAlert(
          error.error?.replyMessage || 'Failed to load employee details.',
        );
      },
    });
  }

  imageData(value) {
    return `data:image/jpeg;base64,${value}`;
  }


  getEmployeeProfilePicture(id: number) {
    if (id) {
      this.employeeService.getProfilePictureForProfile(id, 'profile_picture').subscribe({
        next: (value) => {
          if (value.replyMessage.profilePicture) {
            this.employeeProfilePicture = value.replyMessage.profilePicture;
          } else {
            if (this.employeeDetails?.gender?.toLowerCase() === 'male') {
              this.imgPath = 'assets/images/avatar.png';
            } else if (this.employeeDetails?.gender?.toLowerCase() === 'female') {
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


  downloadPDF() {
    const content: HTMLElement = this.employeeDetailsContent.nativeElement;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const logoPath = 'assets/images/synesisiit2.png';

    html2canvas(content, {
      scale: 2,
      useCORS: true,
      scrollY: -window.scrollY,
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      const img = new Image();
      img.src = logoPath;

      img.onload = () => {
        pdf.addImage(img, 'PNG', 80, 10, 50, 8); // Reduced logo height
        pdf.setFontSize(8);
        pdf.text('innovation.integration.differentiation', 105, 20, { align: 'center' });

        pdf.addImage(imgData, 'PNG', 0, 30, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const fileName = this.employeeDetails.fullName 
          ? `${this.employeeDetails.fullName}-details.pdf` 
          : 'employee-details.pdf';
        pdf.save(fileName);
      };
    });
  }

  hasChildren(): boolean {
    return this.employeeDetails?.nominees?.some(
      nominee => nominee.relationWithNominee === 'Child'
    );
  }

  getSortedEducations() {
    const levelOrder = ['PhD', 'Masters', 'Bachelors', 'HSC', 'SSC'];
    
    return this.employeeDetails?.educations?.sort((a, b) => {
      const indexA = levelOrder.indexOf(a.level);
      const indexB = levelOrder.indexOf(b.level);
      return indexA - indexB;
    });
  }

  getSortedExperiences() {
    return this.employeeDetails?.experiences?.sort((a, b) => {
      const dateA = new Date(a.joiningDate);
      const dateB = new Date(b.joiningDate);
      return dateB.getTime() - dateA.getTime(); // Descending order
    });
  }

  getSynesisEmployeeRelatives() {
    return this.employeeDetails?.nominees?.filter(nominee => nominee.synesisEmployee === true);
  }
}
