import {Component, OnInit} from '@angular/core';
import {API_URLS} from '../../constants/api-urls';
import {AuthenticationService} from '../../authentication/authentication.service';
import {ApiService} from '../../services/shared-services/api.service';
import {ApiUrlService} from '../../services/shared-services/api-url.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {HttpParams} from '@angular/common/http';
import {NotificationUpdateRequest} from './notification.model';
import {
  ApproveButtonComponent
} from '../attendance/attendance-update-list/components/approve-button/approve-button.component';
import {IsSeenComponent} from './components/is-seen/is-seen.component';
import {ViewComponent} from './components/view/view.component';
import {Subscription} from 'rxjs';
import {SharedServiceService} from '../../services/shared-services/shared-service.service';

@Component({
  selector: 'ngx-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss'],
})
export class NotificationComponent implements OnInit {
  isModalOpen = false;
  serviceUrl: string;
  userRole = null;
  userId = null;
  notificationList = [];
  notification: any;
  page: number = 0;
  size: number = 10;
  count: number;
  subscription: Subscription;
  dropdownVisible = false;
  notificationVisible = false;
  notificationAll = false;
  updateRequest: NotificationUpdateRequest = new NotificationUpdateRequest();
  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      index: {
        title: 'SL NO',
        type: 'text',
        valuePrepareFunction: (value, row, cell) => {
          return cell.row.index + 1;
        },
        filter: false,
      },
      subject: {
        title: 'Subject',
        type: 'string',
        filter: true,
      },
      massage: {
        title: 'Massage',
        type: 'string',
        filter: true,
      },
      requestByName: {
        title: 'Request By',
        type: 'string',
        filter: true,
      },
      updateAt: {
        title: 'Date & Time',
        type: 'string',
        filter: false,
      },
      seen: {
        title: 'Is seen',
        type: 'custom',
        filter: false,
        renderComponent: IsSeenComponent,
      },
      id: {
        title: 'Action',
        type: 'custom',
        filter: false,
        renderComponent: ViewComponent,
        onComponentInitFunction: (instance) => {
          instance.notifyParent.subscribe(() => {
            this.showMore();
          });
        },
      },
    },
    pager: {
      perPage: 200,
    },
  };

  constructor(private authService: AuthenticationService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private sharedService: SharedServiceService,
              private alertService: AlertService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.userId = authService.getUser();
    this.size = +localStorage.getItem('size');
  }

  ngOnInit(): void {
    this.showMore();
    this.getCount();
    this.subscription = this.sharedService.triggerInit$.subscribe(() => {
      this.initializeGrid();
    });
  }
  initializeGrid() {
    this.showMore();
    this.getCount();
    // Your grid initialization logic here
  }
  getNotificationList() {
    this.apiService.get(this.serviceUrl + API_URLS.NOTIFICATION.GET_LIST).subscribe(
      (res) => {
        this.notificationList = res.content;
        this.size = res.totalElements;
      });
  }

  closeDropdown(): void {
    this.dropdownVisible = false;
  }

  showMore() {
    const params = new HttpParams()
      .set('size', this.size);
    this.apiService.get(this.serviceUrl + API_URLS.NOTIFICATION.GET_LIST, params).subscribe(
      (res) => {
        this.notificationList = res.content;
        this.size = res.totalElements;
        this.notificationAll = !this.notificationAll;
      });
  }

  getCount() {
    this.apiService.get(this.serviceUrl + API_URLS.NOTIFICATION.GET_COUNT).subscribe(
      (res) => {
        this.count = res.replyMessage;

      });
  }

  toggleDropdown(): void {
    this.dropdownVisible = !this.dropdownVisible;
    console.log(this.dropdownVisible);
  }

  getNotification(notificationId: number) {
    const params = new HttpParams()
      .set('notificationId', notificationId);
    this.apiService.get(this.serviceUrl + API_URLS.NOTIFICATION.GET_NOTIFICATION, params).subscribe(
      (res) => {
        this.notification = res.replyMessage;
        this.notificationVisible = !this.notificationVisible;
        this.updateRequest.notificationId = this.notification?.id;
        this.updateRequest.employeeId = this.notification?.createdBy;
        this.openModal();
        if (this.notification.seen === false) {
          this.apiService.put(this.serviceUrl +
            API_URLS.NOTIFICATION.UPDATE_NOTIFICATION, this.updateRequest).subscribe(
            () => {
            });
        }
      });
  }

  openModal(): void {
    this.isModalOpen = true;
    this.closeDropdown(); // Close the dropdown when the modal is opened
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.getNotificationList();
    this.getCount();
  }

  colour(seen: boolean) {
    if (seen) {
      return '#ffffff';
    } else {
      return '#afafaf';
    }
  }
}
