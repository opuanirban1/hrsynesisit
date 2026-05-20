import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {FileService} from "../../../../../services/shared-services/file.service";
import {AlertService} from "../../../../../services/shared-services/alert.service";
import {EmployeeService} from '../../../../../services/module-based-services/employee.service';

@Component({
  selector: 'ngx-certificate',
  templateUrl: './certificate.component.html',
  styleUrls: ['./certificate.component.scss']
})
export class CertificateComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;
  employeeCertificate: any;
  certificateName: any;
  fileType: any;

  constructor(private fileService: FileService,
              private alertService: AlertService,
              private employeeService: EmployeeService,
              private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.getCertificate();

  }

  getCertificate() {
    if (this.rowData.employeeId) {
      this.employeeService.getCertificate(this.rowData.employeeId, this.rowData?.id).subscribe(value => {
        console.log('file: ', value)
        if (value.replyMessage.file) {
          this.employeeCertificate = value.replyMessage.file;
          this.certificateName = value.replyMessage.fileName;
          this.fileType = value.replyMessage.extension;
          // this.employeeProfilePicture = this.imageData(value.replyMessage.file);
        }
        this.cdRef.detectChanges();
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting Certificate for: ' + this.rowData.qualificationTitle);
      });
    }
  }

  downloadCV() {
    this.fileService.downloadFile(this.certificateName, this.employeeCertificate, this.fileType).then(r => this.alertService.showSuccessAlertMessage(`${this.certificateName} downloaded successfully`));
  }
}
