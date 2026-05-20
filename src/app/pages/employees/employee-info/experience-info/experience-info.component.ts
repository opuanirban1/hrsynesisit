import {Component, Input, OnInit} from '@angular/core';
import {FormGroup, FormControl} from '@angular/forms';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {AlertService} from '../../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-experience-info',
  templateUrl: './experience-info.component.html',
  styleUrls: ['./experience-info.component.scss']
})
export class ExperienceInfoComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  @Input('employeeId') employeeId: number;

  experienceInfoForm = new FormGroup({
    employeeId: new FormControl(''),
    organization: new FormControl(''),
    designation: new FormControl(''),
    joiningDate: new FormControl(''),
    departureDate: new FormControl(''),
    responsibilities: new FormControl(''),
    address: new FormControl(''),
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
    this.experienceInfoForm.patchValue({
      employeeId: this.employeeId
    })
    this.getExperience(this.employeeId)
  }

  settings = {
    actions: {
      edit: false,
      delete: false,
      add: false
    },
    columns: {
      organization: {
        title: "Organization",
        type: "string",
        filter: false,
        sort: false
      },
      designation: {
        title: "Designation",
        type: "string",
        filter: false,
        sort: false
      },
      joiningDate: {
        title: "Joining Date",
        type: "Date",
        filter: false,
        sort: false
      },
      departureDate: {
        title: "Departure Date",
        type: "Date",
        filter: false,
        sort: false
      },
      responsibilities: {
        title: "Responsibilities",
        type: "string",
        filter: false,
        sort: false
      },
      address: {
        title: "Address",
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
    this.apiService.post(this.serviceUrl + "/experience", this.experienceInfoForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("saved", "Experience");
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert("save", "Experience");
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  getExperience(employeeId: number): void {
    this.apiService.get(this.serviceUrl + "/experience/" + employeeId).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  onEditConfirm(event): void {
    this.apiService.put(this.serviceUrl + "/experience", event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert("updated", "Experience");
        } else {
          this.alertService.showErrorAlert("update", "Experience");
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
        this.apiService.delete(this.serviceUrl + "/experience/" + event.data.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert("deleted", "Experience");
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert("delete", "Experience");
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
