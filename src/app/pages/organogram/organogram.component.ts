import {Component, OnInit} from '@angular/core';
import {ApiService} from '../../services/shared-services/api.service';
import {API_URLS} from '../../constants/api-urls';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {AlertService} from '../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-organogram',
  templateUrl: './organogram.component.html',
  styleUrls: ['./organogram.component.scss'],
})
export class OrganogramComponent implements OnInit {
  serviceUrl: String;
  departmentList = [];
  departmentId = null;
  departmentName = null;

  constructor(private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getAllDepartments();
  }

  private getAllDepartments() {
    this.apiService.get(this.serviceUrl + API_URLS.DEPARTMENT.BASIC_URL).subscribe(
      (res) => {
        this.departmentList = res.replyMessage;
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while getting department');
      },
    );
  }


  onDepartmentSelect($event: any) {
    this.departmentName = $event.longName;
    this.departmentId = $event.id;
  }
}
