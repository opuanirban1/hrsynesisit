import { Component, OnInit } from '@angular/core';
import { AlertService } from '../../../services/shared-services/alert.service';
import { AttendanceService } from '../../../services/module-based-services/attendance.service';
import { LocalDataSource } from 'ng2-smart-table';
import { LandActionButtonComponent } from './land-action-button.component';

@Component({
  selector: 'ngx-call-center-attendance-land',
  templateUrl: './call-center-attendance-land.component.html',
  styleUrls: ['call-center-attendance-land.component.scss']
})
export class CallCenterAttendanceLandComponent implements OnInit {
  isLoading: boolean = false;
  source: LocalDataSource = new LocalDataSource();
  tableData: any[] = [];
  
  ccUserId: number;
  userUniqueId: string = '';
  fromDate: Date;
  toDate: Date;

  detailsData: any[] = [];
  isModalOpenForDetails: boolean = false;
  isSaving: boolean = false;
  editingOriginalData: { [key: number]: { inTime: string; outTime: string } } = {};


  settings = {
    actions: false,
    hideSubHeader: false,
    columns: {
      ccUserId: {
        title: 'CC User ID',
        type: 'number',
      },
      userName: {
        title: 'User Name',
        type: 'string',
      },
      center: {
        title: 'Center',
        type: 'string',
      },
      tag: {
        title: 'Tag',
        type: 'string',
      },
      userUniqueId: {
        title: 'User Unique ID',
        type: 'string',
      },
      attDate: {
        title: 'Date',
        type: 'string',
      },
      totalWorkHours: {
        title: 'Total Work Hours',
        type: 'string',
      },
      action: {
        title: 'Action',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: LandActionButtonComponent,
        onComponentInitFunction: (instance) => {
          instance.details.subscribe(row => {
            this.openDetails(row);
          });
        }
      },
    },
  };

  constructor(
    private attendanceService: AttendanceService,
    private alertService: AlertService,
  ) {}

  ngOnInit(): void {
    const today = new Date();
    this.toDate = today;
    this.fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
    // Data will only load when search button is clicked
  }

  applySearchConfig(): void {
    console.log('Search button clicked');
    console.log('Current form values:', {
      ccUserId: this.ccUserId,
      userUniqueId: this.userUniqueId,
      fromDate: this.fromDate,
      toDate: this.toDate
    });
    
    if (!this.validateInputs()) {
      console.log('Validation failed');
      return;
    }
    
    console.log('Validation passed, fetching data...');
    this.fetchData();
  }

  private validateInputs(): boolean {    
    console.log('Validating inputs:', { 
      fromDate: this.fromDate, 
      toDate: this.toDate,
      ccUserId: this.ccUserId,
      userUniqueId: this.userUniqueId
    });

    // Check if at least one search criteria is provided
    const hasCcUserId = this.ccUserId && this.ccUserId > 0;
    const hasUserUniqueId = this.userUniqueId && this.userUniqueId.trim() !== '';
    const hasDateRange = this.fromDate && this.toDate;

    if (!hasCcUserId && !hasUserUniqueId && !hasDateRange) {
      this.alertService.showErrorAlert('Please provide at least one search criteria (CC User ID, User Unique ID, or date range)');
      return false;
    }

    // If dates are provided, validate them
    if (this.fromDate && this.toDate) {
      if (this.fromDate > this.toDate) {
        this.alertService.showErrorAlert('From date cannot be greater than to date');
        return false;
      }
    }

    console.log('Input validation passed');
    return true;
  }





  downloadExcel(): void {
    if (!this.tableData || this.tableData.length === 0) {
      this.alertService.showErrorAlert('No data available to download');
      return;
    }

    // Create CSV content
    const headers = ['CC User ID', 'User Name', 'Center', 'Tag', 'User Unique ID', 'Date', 'Total Work Hours'];
    const csvData = this.tableData.map(item => [
      item.ccUserId || '',
      item.userName || '',
      item.center || '',
      item.tag || '',
      item.userUniqueId || '',
      item.attDate || '',
      item.totalWorkHours || ''
    ]);

    // Combine headers and data
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    
    const fileName = `land-call-center-attendance-${this.formatDateToYMD(this.fromDate)}-to-${this.formatDateToYMD(this.toDate)}.csv`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    this.alertService.showSuccessAlert('downloaded', 'Excel file');
  }

  private formatDateToYMD(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private fetchData(): void {
    console.log('Fetching data with params:', {
      ccUserId: this.ccUserId,
      fromDate: this.fromDate ? this.formatDateToYMD(this.fromDate) : null,
      toDate: this.toDate ? this.formatDateToYMD(this.toDate) : null,
      userUniqueId: this.userUniqueId
    });
    this.isLoading = true;

    // Ensure we have valid dates for the API call
    const fromDateStr = this.fromDate ? this.formatDateToYMD(this.fromDate) : this.formatDateToYMD(new Date());
    const toDateStr = this.toDate ? this.formatDateToYMD(this.toDate) : this.formatDateToYMD(new Date());

    this.attendanceService.getLandCallCenterAttendanceSummary(
      this.ccUserId || null, // Pass null if ccUserId is not provided
      fromDateStr,
      toDateStr,
      this.userUniqueId || null // Pass null if userUniqueId is not provided
    ).subscribe({
      next: (res) => {
        console.log('API Response:', res);
        if (res && res.success) {
          this.tableData = res.replyMessage || [];
          this.source.load(this.tableData);
          console.log('Data loaded successfully:', this.tableData.length, 'records');
        } else {
          this.tableData = [];
          this.source.load([]);
          this.alertService.showErrorAlert('Failed to load LAND call center attendance summary');
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.tableData = [];
        this.source.load([]);
        console.error('Error loading LAND call center attendance summary:', error);
        this.alertService.showErrorAlert('Error loading LAND call center attendance summary: ' + (error.message || 'Unknown error'));
      }
    });
  }

  private openDetails(row: any): void {
    if (!row || !row.ccUserId || !row.attDate) {
      this.alertService.showErrorAlert('Invalid row data for details');
      return;
    }

    this.attendanceService.getLandCallCenterAttendanceDetails(row.ccUserId, row.attDate)
      .subscribe({
        next: (res) => {
          if (res && res.success) {
            this.detailsData = res.replyMessage || [];
            this.isModalOpenForDetails = true;
          } else {
            this.detailsData = [];
            this.alertService.showErrorAlert('Failed to load details');
          }
        },
        error: (error) => {
          this.detailsData = [];
          this.alertService.showErrorAlert('Error loading details: ' + (error.message || 'Unknown error'));
        }
      });
  }

  closeDetailsModal(): void {
    this.isModalOpenForDetails = false;
    // Reset any editing states
    this.detailsData.forEach(item => {
      item.isEditing = false;
    });
    this.editingOriginalData = {};
  }

  editAttendance(item: any, index: number): void {
    // Store original values for cancel functionality
    this.editingOriginalData[index] = {
      inTime: item.inTime,
      outTime: item.outTime
    };
    
    // Set editing state
    item.isEditing = true;
  }

  cancelEdit(item: any, index: number): void {
    // Restore original values
    if (this.editingOriginalData[index]) {
      item.inTime = this.editingOriginalData[index].inTime;
      item.outTime = this.editingOriginalData[index].outTime;
      delete this.editingOriginalData[index];
    }
    
    // Exit editing state
    item.isEditing = false;
  }

  saveAttendance(item: any, index: number): void {
    // Validate times
    if (!item.inTime || !item.outTime) {
      this.alertService.showErrorAlert('Please provide both In Time and Out Time');
      return;
    }

    // Check if item has an id
    if (!item.id) {
      this.alertService.showErrorAlert('Unable to update: Record ID is missing');
      return;
    }

    this.isSaving = true;

    this.attendanceService.updateLandCallCenterAttendance(
      item.id,
      item.inTime,
      item.outTime
    ).subscribe({
      next: (response) => {
        this.isSaving = false;
        if (response && response.success) {
          this.alertService.showSuccessAlert('Success', 'Attendance updated successfully');
          item.isEditing = false;
          delete this.editingOriginalData[index];
          // Duration will automatically recalculate due to template binding
        } else {
          this.alertService.showErrorAlert(response?.message || 'Failed to update attendance');
        }
      },
      error: (error) => {
        this.isSaving = false;
        this.alertService.showErrorAlert('Error updating attendance: ' + (error.message || 'Unknown error'));
      }
    });
  }

  calculateDuration(inTime: string, outTime: string): string {
    if (!inTime || !outTime) {
      return '--';
    }

    try {
      // Parse time strings (assuming format HH:mm:ss or HH:mm)
      const inTimeParts = inTime.split(':');
      const outTimeParts = outTime.split(':');

      // Create date objects for calculation (using same date)
      const today = new Date();
      const inDateTime = new Date(today);
      inDateTime.setHours(parseInt(inTimeParts[0]), parseInt(inTimeParts[1]), parseInt(inTimeParts[2]) || 0, 0);

      const outDateTime = new Date(today);
      outDateTime.setHours(parseInt(outTimeParts[0]), parseInt(outTimeParts[1]), parseInt(outTimeParts[2]) || 0, 0);

      // Handle case where out time is next day (e.g., night shift)
      if (outDateTime < inDateTime) {
        outDateTime.setDate(outDateTime.getDate() + 1);
      }

      // Calculate difference in milliseconds
      const diffMs = outDateTime.getTime() - inDateTime.getTime();
      
      if (diffMs < 0) {
        return '--';
      }

      // Convert to hours and minutes
      const totalMinutes = Math.floor(diffMs / (1000 * 60));
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      // Format as "X hrs Y mins" or "X hrs" if no minutes
      if (hours === 0 && minutes === 0) {
        return '0 mins';
      } else if (hours === 0) {
        return `${minutes} mins`;
      } else if (minutes === 0) {
        return `${hours} hrs`;
      } else {
        return `${hours} hrs ${minutes} mins`;
      }
    } catch (error) {
      console.error('Error calculating duration:', error);
      return '--';
    }
  }
}


