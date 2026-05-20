import {Component, Input, OnInit} from '@angular/core';
import {FormGroup, FormControl} from '@angular/forms';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {CommonApiService} from '../../../../services/shared-services/common-api.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {HttpHeaders, HttpParams} from '@angular/common/http';

@Component({
  selector: 'ngx-address-info',
  templateUrl: './address-info.component.html',
  styleUrls: ['./address-info.component.scss']
})
export class AddressInfoComponent implements OnInit {

  serviceUrl: string;
  source: any;
  id: number;
  @Input('employeeId') employeeId: number;

  addressForm = new FormGroup({
    employeeId: new FormControl(''),
    type: new FormControl(''),
    district: new FormControl(''),
    thana: new FormControl(''),
    postCode: new FormControl(''),
    address: new FormControl(''),
  });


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
    this.getAddress(this.employeeId);
    this.addressForm.patchValue({
      employeeId: this.employeeId
    });
  }

  settings = {
    actions: {
      edit: false,
      delete: false,
      add: false
    },
    columns: {
      type: {
        title: 'Address Type',
        type: 'string',
        filter: false,
        sort: false
      },
      district: {
        title: 'District',
        type: 'string',
        filter: false,
        sort: false
      },
      thana: {
        title: 'Thana',
        type: 'string',
        filter: false,
        sort: false
      },
      postCode: {
        title: 'Post Code',
        type: 'string',
        filter: false,
        sort: false
      },
      address: {
        title: 'Address',
        type: 'string',
        filter: false,
        sort: false
      }
    },
    attr: {
      class: 'smart-table'
    }

  };

  onSubmit() {
    this.apiService.post(this.serviceUrl + '/address', this.addressForm.value).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('saved', 'Address');
          this.addressForm.reset();
          this.ngOnInit();
        } else {
          this.alertService.showErrorAlert('save', 'Address');
        }
      },
      (error) => {
        this.alertService.showGeneralErrorAlert();
      }
    );
  }

  getAddress(employeeId: number): void {
    const params = new HttpParams()
      .set('id', employeeId);
    this.apiService.get(this.serviceUrl + '/address-by-id', params).subscribe(
      (res) => {
        this.source = res.replyMessage;
      },
      (error) => {
        console.log(error);
      }
    );
  }

  onEditConfirm(event): void {
    this.apiService.put(this.serviceUrl + '/address', event.newData).subscribe(
      (res) => {
        if (res.success) {
          this.alertService.showSuccessAlert('updated', 'Address');
        } else {
          this.alertService.showErrorAlert('update', 'Address');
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
        const params = new HttpParams()
          .set('id', event.data.id);
        this.apiService.delete(this.serviceUrl + '/address', new HttpHeaders(), params).subscribe(
          (res) => {
            if (res.success) {
              this.alertService.showSuccessAlert('deleted', 'Address');
              event.confirm.resolve();
            } else {
              this.alertService.showErrorAlert('delete', 'Address');
            }
          },
          (error) => {
            this.alertService.showGeneralErrorAlert();
          }
        );

      }
    });

  }

}
