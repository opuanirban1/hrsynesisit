import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {FileService} from '../../../services/shared-services/file.service';
import {NoticeService} from '../../../services/module-based-services/notice.service';
import {AlertService} from '../../../services/shared-services/alert.service';

@Component({
  selector: 'ngx-notice-download',
  templateUrl: './notice-download.component.html',
  styleUrls: ['./notice-download.component.scss'],
})
export class NoticeDownloadComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: boolean;
  @Input() rowData: any;
  notice: any;
  noticeName: any;
  fileType: any;

  constructor(private fileService: FileService,
              private noticeService: NoticeService,
              private alertService: AlertService,
              private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    // console.log('url: ', this.rowData.attachment);
    this.getAttachment();
  }

  getAttachment() {
    if (this.rowData.id && this.rowData.attachment !== null) {
      this.noticeService.getAttachment(this.rowData.attachment).subscribe(value => {
        // console.log('file: ', value);
        if (value?.body?.replyMessage) {
          this.notice = value.body.replyMessage.file;
          this.noticeName = value.body.replyMessage.fileName;
          this.fileType = value.body.replyMessage.extension;
          // this.employeeProfilePicture = this.imageData(value.replyMessage.file);
        }
        this.cdRef.detectChanges();
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting Notice for: ' + this.rowData.id);
      });
    }
  }

  downloadNotice() {
    this.fileService.downloadFile(this.noticeName, this.notice, this.fileType).then(r => this.alertService.showSuccessAlertMessage(`${this.noticeName} downloaded successfully`));
  }
}
