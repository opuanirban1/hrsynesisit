import {Component, Input, OnInit} from '@angular/core';
import {FormGroup, FormControl} from '@angular/forms';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {FileService} from '../../../../services/shared-services/file.service';
import {CertificateComponent} from './certificate/certificate.component';
import {ActionsQualificationComponent} from "./actions-qualification/actions-qualification.component";

@Component({
  selector: 'ngx-qualification-info',
  templateUrl: './qualification-info.component.html',
  styleUrls: ['./qualification-info.component.scss'],
})
export class QualificationInfoComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  file: any;
  @Input() employeeId: number;
  @Input() employeeName: string;
  qualificationInfoForm = new FormGroup({
    employeeId: new FormControl(''),
    qualificationTitle: new FormControl(''),
    certificationNumber: new FormControl(''),
    institute: new FormControl(''),
    duration: new FormControl(''),
    certificationFile: new FormControl(''),
  });


  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private fileService: FileService,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });


  }

  ngOnInit(): void {
    this.qualificationInfoForm.patchValue({
      employeeId: this.employeeId,
    });
    this.getQualification(this.employeeId);
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      qualificationTitle: {
        title: 'Title',
        type: 'string',
        filter: false,
        sort: false,
      },
      certificationNumber: {
        title: 'Certification Number',
        type: 'string',
        filter: false,
        sort: false,
      },
      institute: {
        title: 'Institute',
        type: 'string',
        filter: false,
        sort: false,
      },
      duration: {
        title: 'Duration',
        type: 'string',
        filter: false,
        sort: false,
      },
      certificate: {
        title: 'Certificate',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: CertificateComponent,
      },
      actions: {
        title: 'Actions',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: ActionsQualificationComponent,
      },
    },
    attr: {
      class: 'smart-table',
    },

  };

  handleFileInput(files: FileList) {
    this.file = files.item(0);
  }

  onSubmit() {
    this.apiService.post(this.serviceUrl + '/qualification', this.qualificationInfoForm.value).subscribe(
      (res) => {
        console.log('res: ' + res.replyMessage);
        if (res.success) {
          this.fileService.uploadFile(this.file, this.employeeName, 'certification', this.employeeId.toString(), (res.replyMessage.id).toString());
          this.alertService.showSuccessAlert('saved', 'Qualification');
          this.qualificationInfoForm.reset();
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert('save', 'Qualification');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
  }

  getQualification(employeeId: number): void {
    this.apiService.get(this.serviceUrl + '/qualification/' + employeeId).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      },
    );
  }

  // onEditConfirm(event): void {
  //   this.apiService.put(this.serviceUrl + '/qualification', event.newData).subscribe(
  //     (res) => {
  //       if (res.success) {
  //         this.alertService.showSuccessAlert('updated', 'Qualification');
  //       } else {
  //         this.alertService.showErrorAlert('update', 'Qualification');
  //       }
  //     },
  //     (error) => {
  //       this.alertService.showGeneralErrorAlert();
  //     },
  //   );
  //   event.confirm.resolve();
  // }

  onDeleteConfirm(event): void {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + '/qualification/' + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert('deleted', 'Qualification');
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert('delete', 'Qualification');
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert();
          },
        );

      }
    });

  }

}
