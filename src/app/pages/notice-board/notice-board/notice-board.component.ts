import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {FileService} from '../../../services/shared-services/file.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {NoticeService} from '../../../services/module-based-services/notice.service';
import {LocalDataSource} from 'ng2-smart-table';
import {NoticeDownloadComponent} from '../notice-download/notice-download.component';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {NoticeStatusButtonComponent} from '../notice-status-button/notice-status-button.component';

@Component({
  selector: 'ngx-notice-board',
  templateUrl: './notice-board.component.html',
  styleUrls: ['./notice-board.component.scss'],
})
export class NoticeBoardComponent implements OnInit {
  noticeForm: FormGroup;
  attachment: File;
  disableSubmit: boolean = true;
  hideCreate: boolean = true;
  @ViewChild('fileInput') fileInput: ElementRef;
  noticeList: any = new LocalDataSource();
  user = null;
  settings: any;

  constructor(
    private fileService: FileService,
    private alertService: AlertService,
    private service: NoticeService,
    private fb: FormBuilder,
    private userService: AuthenticationService,
  ) {
    this.user = this.userService.getRole();
  }

  ngOnInit(): void {
    const columns = {
      publishDate: {
        title: 'Publish Date',
        type: 'string',
        filter: true,
        sort: false,
      },
      headline: {
        title: 'HeadLine',
        type: 'string',
        filter: true,
        sort: false,
      },
      attachmentLink: {
        title: 'Download',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: NoticeDownloadComponent,
      },
    };

    // Add isActive and action columns only for admin users
    if (['ADMIN', 'SUPER_ADMIN', 'HR'].includes(this.user)) {
      columns['isActive'] = {
        title: 'Status',
        type: 'string',
        filter: true,
        sort: false,
        valuePrepareFunction: (cell) => {
          return cell ? 'Active' : 'Inactive';
        },
      };
      
      columns['action'] = {
        title: 'Action',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: NoticeStatusButtonComponent,
        onComponentInitFunction: (instance) => {
          instance.statusChanged.subscribe(() => {
            this.getAllNotice();
          });
        }
      };
    }

    this.settings = {
      actions: false,
      hideSubHeader: false,
      columns: columns,
      attr: {
        class: 'smart-table',
      },
      noDataMessage: 'No data found',
    };

    this.getAllNotice();
    this.attachment = null;
    this.noticeForm = this.fb.group({
      id: [null],
      headline: ['', Validators.required], // Added the required validator for the headline field
      publishDate: [new Date()],
      attachmentId: [null],
    });

    if (this.fileInput?.nativeElement.value) {
      this.fileInput.nativeElement.value = null;
    }
  }

  getAllNotice() {
    this.service.getAllNotice().subscribe(value => {
      this.noticeList = value;
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while getting notice list');
    });
  }

  handleAttachment(files: FileList) {
    this.attachment = files.item(0);
    this.disableEnableSubmit();
  }

  disableEnableSubmit() {
    this.disableSubmit = !(this.noticeForm.value.headline);
  }

  addNotice() {
    this.hideCreate = false;
  }

  closeCreate() {
    this.hideCreate = true;
  }

  onSubmit() {
    if (this.noticeForm.value.headline === ' ' || this.noticeForm.value.headline === '') {
      this.alertService.showErrorAlert('Invalid Headline');
      return;
    }
    this.service.saveNotice(this.noticeForm.value).subscribe(value => {
      this.noticeForm.get('id').setValue(value?.id);
      if (this.attachment !== null)
        this.uploadNotice();
      else {
        this.alertService.showSuccessAlertMessage('Notice saved successfully');
        this.getAllNotice();
      }
    }, error => {
      this.alertService.showSuccessAlertMessage('Something went wrong');
    });
  }

  private uploadNotice() {
    this.fileService.noticeUpload(this.attachment, this.noticeForm.value.id).subscribe(
      notice => {
        this.noticeForm.get('attachmentId').setValue(notice.replyMessage);
        this.saveFinalResult();
      },
      error => {
        this.alertService.showSuccessAlertMessage('Error occurred while saving the notice attachment');
      },
    );
  }

  private saveFinalResult() {
    this.service.updateNotice(this.noticeForm.value.id).subscribe(value => {
      this.alertService.showSuccessAlertMessage('Notice saved successfully');
      this.ngOnInit();
    }, error => {
      this.alertService.showSuccessAlertMessage('Error occurred while saving the notice');
    });
  }
}
