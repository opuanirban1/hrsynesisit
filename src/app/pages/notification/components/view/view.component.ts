import {ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../../constants/api-urls';
import {NotificationUpdateRequest} from '../../notification.model';
import {AuthenticationService} from '../../../../authentication/authentication.service';
import {ApiService} from '../../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../../services/shared-services/api-url.service';
import {AlertService} from '../../../../services/shared-services/alert.service';
import {OneColumnLayoutComponent} from '../../../../@theme/layouts';
import {SharedServiceService} from '../../../../services/shared-services/shared-service.service';

@Component({
  selector: 'ngx-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  @Input() value: string | number;
  @Input() rowData: any;
  @Output() notifyParent: EventEmitter<any> = new EventEmitter();
  id: number;
  isModalOpen = false;
  serviceUrl: string;
  userRole = null;
  userId = null;
  notificationList = [];
  notification: any;
  page: number = 0;
  size: number = 10;
  count: number;
  dropdownVisible = false;
  notificationVisible = false;
  notificationAll = false;
  updateRequest: NotificationUpdateRequest = new NotificationUpdateRequest();

  constructor(private authService: AuthenticationService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private oneColumnLayout: OneColumnLayoutComponent,
              private sharedService: SharedServiceService,
              private cdr: ChangeDetectorRef) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
    this.size = +localStorage.getItem('size');
  }

  ngOnInit(): void {
  }

  getNotification() {

    const params = new HttpParams()
      .set('notificationId', this.value);
    this.apiService.get(this.serviceUrl + API_URLS.NOTIFICATION.GET_NOTIFICATION, params).subscribe(
      (res) => {
        this.notification = res.replyMessage;
        this.notificationVisible = !this.notificationVisible;
        this.updateRequest.notificationId = this.notification?.id;
        this.updateRequest.employeeId = this.notification?.createdBy;
        this.openModal();
        this.cdr.detectChanges();
        // this.openModal();
        if (this.notification.seen === false) {
          this.apiService.put(this.serviceUrl +
            API_URLS.NOTIFICATION.UPDATE_NOTIFICATION, this.updateRequest).subscribe(
            () => {
              this.notifyParent.emit(); // Emit event to notify parent component
              this.oneColumnLayout.getNotificationList();
              this.sharedService.triggerGridInit();
            });
        }
      });
  }

  openModal(): void {
    this.isModalOpen = true;
    this.closeDropdown(); // Close the dropdown when the modal is opened
  }

  closeDropdown(): void {
    this.dropdownVisible = false;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }
}
