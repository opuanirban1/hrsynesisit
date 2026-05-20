import {Component, Input, OnInit} from '@angular/core';
import {FormGroup, FormControl} from '@angular/forms';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {AlertService} from '../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-education-info',
  templateUrl: './education-info.component.html',
  styleUrls: ['./education-info.component.scss']
})
export class EducationInfoComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  @Input('employeeId') employeeId: number;

  educationInfoForm = new FormGroup({
    employeeId: new FormControl(''),
    level: new FormControl(''),
    institute: new FormControl(''),
    subject: new FormControl(''),
    passingYear: new FormControl(''),
    resultType: new FormControl(''),
    result: new FormControl(''),
  })


  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.educationInfoForm.patchValue({
      employeeId: this.employeeId
    })
    this.getEducation(this.employeeId);
  }

  settings = {
    actions: {
      edit: false,
      delete: false,
      add: false
    },
    columns: {
      level: {
        title: "Education Level",
        type: "string",
        filter: false,
        sort: false
      },
      institute: {
        title: "Institute",
        type: "string",
        filter: false,
        sort: false
      },
      subject: {
        title: "Subject",
        type: "string",
        filter: false,
        sort: false
      },
      passingYear: {
        title: "Passing Year",
        type: "string",
        filter: false,
        sort: false
      },
      resultType: {
        title: "Result Type",
        type: "string",
        filter: false,
        sort: false
      },
      result: {
        title: "Result",
        type: "string",
        filter: false,
        sort: false
      }
    },
    attr: {
      class: 'smart-table'
    }

  };

  onSubmit() {
    this.apiService.post(this.serviceUrl + "/education", this.educationInfoForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("saved", "Education");
          this.ngOnInit()
        } else {
          this.alertService.showErrorAlert("save", "Education");
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  getEducation(employeeId: number): void {
    this.apiService.get(this.serviceUrl + "/education/" + employeeId).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  onEditConfirm(event): void {
    this.apiService.put(this.serviceUrl + "/education", event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("updated", "Education");
        } else {
          this.alertService.showErrorAlert("update", "Education");
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
    event.confirm.resolve();
  }

  onDeleteConfirm(event): void {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + "/education/" + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert("deleted", "Education");
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert("delete", "Education");
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert();
          }
        );
      }
    })
  }
}
