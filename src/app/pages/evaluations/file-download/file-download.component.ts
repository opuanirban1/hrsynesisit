import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {FileService} from "../../../services/shared-services/file.service";
import {AlertService} from "../../../services/shared-services/alert.service";
import {EmployeeService} from "../../../services/module-based-services/employee.service";
import {NoticeService} from "../../../services/module-based-services/notice.service";

@Component({
  selector: 'ngx-file-download',
  templateUrl: './file-download.component.html',
  styleUrls: ['./file-download.component.scss']
})
export class FileDownloadComponent implements OnInit {
  @Input() value: string | number;
  @Input() rowData: any;

  constructor(private fileService: FileService,
              private alertService: AlertService,
              private noticeService: NoticeService,
              private employeeService: EmployeeService,
              private cdRef: ChangeDetectorRef) {

  }

  ngOnInit(): void {
  }


  downloadDoc() {
    console.log(this.rowData.attachment);

    if (this.rowData.attachment) {
      // const file = this.rowData.attachment;
      // this.fileService.downloadFile(file.attachmentFileName, file.attachmentUri, file.attachmentType);
      this.noticeService.getAttachment(this.rowData.attachment).subscribe(value => {
        if (value?.body?.replyMessage) {
          this.fileService.downloadFile(value.body.replyMessage.fileName, value.body.replyMessage.file,
            value.body.replyMessage.extension).then(r => this.alertService.showSuccessAlertMessage(`File downloaded successfully`));
        }
        this.cdRef.detectChanges();
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting Notice for: ' + this.rowData.id);
      });
    }
  }
}

