import {Component, Input, OnInit} from '@angular/core';
import {FormControl, FormGroup} from '@angular/forms';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {API_URLS} from "../../../../constants/api-urls";

@Component({
  selector: 'ngx-family-info',
  templateUrl: './family-info.component.html',
  styleUrls: ['./family-info.component.scss']
})
export class FamilyInfoComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  @Input('employeeId') employeeId: number;
  bloodTypes: any[] = [];

  familyInfoForm = new FormGroup({
    employeeId: new FormControl(''),
    fullName: new FormControl(''),
    relation: new FormControl(''),
    bloodGroup: new FormControl(''),
    birthDate: new FormControl(''),
    identificationNo: new FormControl(''),
    contact: new FormControl(''),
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
    this.familyInfoForm.patchValue({
      employeeId: this.employeeId
    });
    this.getFamily(this.employeeId);
    this.getEmployeeBasicInfo();
  }

  settings = {
    actions: {
      edit: false,
      delete: false,
      add: false
    },
    columns: {
      fullName: {
        title: "Full Name",
        type: "string",
        filter: false,
        sort: false
      },
      relation: {
        title: "Relation",
        type: "string",
        filter: false,
        sort: false
      },
      bloodGroup: {
        title: "Blood Group",
        type: "string",
        filter: false,
        sort: false
      },
      birthDate: {
        title: "Date of Birth",
        type: "string",
        filter: false,
        sort: false
      },
      identificationNo: {
        title: "Document ID",
        type: "string",
        filter: false,
        sort: false
      },
      contact: {
        title: "Contact",
        type: "string",
        filter: false,
        sort: false
      }
    },
    attr: {
      class: 'smart-table'
    }

  };

  getEmployeeBasicInfo() {
    this.apiService.get(this.serviceUrl + API_URLS.EMPLOYEE.BASIC_INFO).subscribe(
      (res) => {
        this.bloodTypes = res.replyMessage.bloodTypes;
      },
      (error) => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting Employee Basic Information');
      });
  }

  onSubmit() {
    this.apiService.post(this.serviceUrl + "/family", this.familyInfoForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("saved", "Family");
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert("save", "Family");
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  getFamily(employeeId: number): void {
    this.apiService.get(this.serviceUrl + "/family/" + employeeId).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  onEditConfirm(event): void {
    this.apiService.put(this.serviceUrl + "/family", event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("updated", "Family");
        } else {
          this.alertService.showErrorAlert("update", "Family");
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
        this.apiService.delete(this.serviceUrl + "/family/" + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert("deleted", "Family")
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert("delete", "Family");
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
