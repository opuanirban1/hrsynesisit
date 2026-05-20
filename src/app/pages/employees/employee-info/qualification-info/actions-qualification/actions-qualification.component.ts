import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Router} from "@angular/router";
import {ApiUrlService} from "../../../../../services/shared-services/api-url.service";
import {AlertService} from "../../../../../services/shared-services/alert.service";
import {ApiService} from "../../../../../services/shared-services/api.service";
import Swal from "sweetalert2";

@Component({
  selector: 'ngx-actions-qualification',
  templateUrl: './actions-qualification.component.html',
  styleUrls: ['./actions-qualification.component.scss']
})
export class ActionsQualificationComponent implements OnInit {

  renderValue: string;
  serviceUrl: string;
  @Input() value: string | number;
  @Input() rowData: any;

  constructor(
    private http: HttpClient,
    private router: Router,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private apiService: ApiService,
    private cdRef: ChangeDetectorRef
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
  }

  delete() {
    this.alertService.showWarningAlert(null).then((result) => {
      if (result.isConfirmed) {
        this.apiService.delete(this.serviceUrl + '/qualification/' + this.rowData.id).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert('deleted', 'Qualification');
              location.reload();
              // event.confirm.resolve();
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
