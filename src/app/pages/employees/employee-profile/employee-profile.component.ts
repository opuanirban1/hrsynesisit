import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {DomSanitizer} from '@angular/platform-browser';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {FileService} from '../../../services/shared-services/file.service';

@Component({
  selector: 'ngx-employee-profile',
  templateUrl: './employee-profile.component.html',
  styleUrls: ['./employee-profile.component.scss'],
})
export class EmployeeProfileComponent implements OnInit {
  serviceUrl: string;
  profile: any = {};
  experiences: any;
  educations: any;
  salaryInfo: any;
  userId: any;
  employeeProfilePicture: any;
  employeeCV: any;
  employeeCVName: any;
  fileType: any;
  description: null;
  preserntAddress: string;
  permanentAddress: string;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private sanitizer: DomSanitizer,
    private employeeService: EmployeeService,
    private fileService: FileService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit() {
    const id = +sessionStorage.getItem('employeeViewId');
    this.userId = id;
    this.getEmployeeProfilePicture();
    this.getEmployeeCV();
    this.getEmployeeById(id);
    this.getEmployeeExperience(id);
    this.getEmployeeEducation(id);
    this.getEmployeeSalaryInfo(id);
    this.getEmployeeJobDescription(id);
    this.getEmployeeAddress(id);
    sessionStorage.removeItem('employeeViewId');
  }

  private getEmployeeAddress(id: number) {
    this.employeeService.getAddress(id).subscribe(
      value => {
        if (value.replyMessage) {
          const address: any[] = value.replyMessage;
          address.forEach(item => {
            if (item?.type === 'Present') {
              this.preserntAddress = item?.address + ', ' + item?.district + '-' + item?.postCode;
            } else if (item?.type === 'Permanent') {
              this.permanentAddress = item?.address + ', ' + item?.district + '-' + item?.postCode;
            }
          });
        }
      },
    );
  }

  private getEmployeeJobDescription(id: number) {
    this.employeeService.getJobDescription(id).subscribe(
      value => {
        if (value.replyMessage) {
          this.description = value.replyMessage.description;
        }
      },
    );
  }

  getEmployeeById(employeeId: number) {
    this.employeeService.getEmployeeById(employeeId).subscribe(
      (x) => {
        this.profile = x.replyMessage;
      },
      (error) => {
      });
  }

  getEmployeeExperience(id: number): void {
    this.apiService.get(this.serviceUrl + '/experience/' + id).subscribe(
      (res) => {
        this.experiences = res.replyMessage;
      },
      (error) => {
      });
  }

  getEmployeeEducation(id: number): void {
    this.apiService.get(this.serviceUrl + '/education/' + id).subscribe(
      (res) => {
        this.educations = res.replyMessage;
      },
      (error) => {
      });
  }

  getEmployeeSalaryInfo(id: number): void {
    this.apiService.get(this.serviceUrl + '/hr-info/' + id).subscribe(
      (res) => {
        this.salaryInfo = res.replyMessage[0];
      },
      (error) => {
      });
  }

  imageData(value) {
    return `data:image/jpeg;base64,${value}`;
  }

  getEmployeeProfilePicture() {
    if (this.userId) {
      this.employeeService.getProfilePicture(this.userId).subscribe(value => {
        if (value.replyMessage.file) {
          this.employeeProfilePicture = this.imageData(value.replyMessage.file);
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting image');
      });
    }
  }

  getEmployeeCV() {
    if (this.userId) {
      this.employeeService.getCV(this.userId).subscribe(value => {
        if (value.replyMessage.file) {
          this.employeeCV = value.replyMessage.file;
          this.employeeCVName = value.replyMessage.fileName;
          this.fileType = value.replyMessage.extension;
          // this.employeeProfilePicture = this.imageData(value.replyMessage.file);
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting CV');
      });
    }
  }

  downloadCV() {
    // const byteCharacters = atob(this.employeeCV);
    this.fileService.downloadFile(this.employeeCVName, this.employeeCV, this.fileType);
  }


}
