import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';
import { NbDialogService } from '@nebular/theme';
import { ApiService } from '../../../../services/shared-services/api.service';
import { ApiUrlService } from '../../../../services/shared-services/api-url.service';
import { DatePipe } from '@angular/common';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'ngx-leave-details-renderer',
  templateUrl: './leave-details-renderer.component.html',
  styleUrls: ['./leave-details-renderer.component.scss'],
})
export class LeaveDetailsRendererComponent implements ViewCell, OnInit {
  @Input() value: string | number;
  @Input() rowData: any;
  @ViewChild('leaveDetailsDialog', { static: true }) leaveDetailsDialog: TemplateRef<any>;

  serviceUrl: string;
  leaveDetails: any = null;
  loadingDetails: boolean = false;

  constructor(
    private dialogService: NbDialogService,
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private datePipe: DatePipe,
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit() {
  }

  openLeaveDetailsModal() {
    // Check if we have the necessary data
    if (!this.rowData?.employeeId || !this.rowData?.fromDate || !this.rowData?.toDate) {
      return;
    }

    this.loadingDetails = true;
    this.leaveDetails = null;

    // Call the new API endpoint
    const params = new HttpParams()
      .set('employeeId', this.rowData.employeeId.toString())
      .set('fromDate', this.datePipe.transform(this.rowData.fromDate, 'yyyy-MM-dd'))
      .set('toDate', this.datePipe.transform(this.rowData.toDate, 'yyyy-MM-dd'));

    this.apiService.get(this.serviceUrl + '/attendance/leave-counts', params).subscribe(
      (res) => {
        this.loadingDetails = false;
        this.leaveDetails = res;
        this.dialogService.open(this.leaveDetailsDialog, {
          context: {
            leaveDetails: this.leaveDetails,
            employeeName: this.rowData.employeeName,
          },
        });
      },
      (error) => {
        this.loadingDetails = false;
        console.error('Error fetching leave details:', error);
      }
    );
  }

  getLeaveTypes(): string[] {
    return this.leaveDetails ? Object.keys(this.leaveDetails) : [];
  }

  getLeaveCount(leaveType: string): number {
    return this.leaveDetails ? this.leaveDetails[leaveType] : 0;
  }
}


