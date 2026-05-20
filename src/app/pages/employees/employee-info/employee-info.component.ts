import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {API_URLS} from "../../../constants/api-urls";
import {AlertService} from "../../../services/shared-services/alert.service";
import {AuthenticationService} from "../../../authentication/authentication.service";

@Component({
  selector: 'ngx-employee-info',
  templateUrl: './employee-info.component.html',
  styleUrls: ['./employee-info.component.scss'],
})
export class EmployeeInfoComponent implements OnInit {

  employeeId: number;
  employeeName: string;
  serviceUrl: String;
  userRole: String;

  constructor(private route: ActivatedRoute,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private authService: AuthenticationService,
              private alertService: AlertService) {
    this.employeeId = route.snapshot.paramMap.get('id') == null ? null : Number(route.snapshot.paramMap.get('id'));
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
  }


  ngOnInit(): void {
  }

  setEmployeeName(event) {
    this.employeeName = event;
  }

}
