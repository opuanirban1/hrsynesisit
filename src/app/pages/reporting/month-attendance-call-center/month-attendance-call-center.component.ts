import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../services/shared-services/api.service';
import { ApiUrlService } from '../../../services/shared-services/api-url.service';
import { HttpParams } from '@angular/common/http';
import { saveAs } from '@progress/kendo-file-saver';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { AlertService } from '../../../services/shared-services/alert.service';
import { API_URLS } from '../../../constants/api-urls';
import { FileType } from '../../attendance/attendance.model';
import Swal from 'sweetalert2';
import { LocalDataSource } from 'ng2-smart-table';
import { PaymentSetup } from '../../../models/payment-setup.model';
import * as XLSX from 'xlsx';

@Component({
  selector: 'ngx-month-attendance-call-center',
  templateUrl: './month-attendance-call-center.component.html',
  styleUrls: ['./month-attendance-call-center.component.scss']
})
export class MonthAttendanceCallCenterComponent implements OnInit {
  attendanceData: any[] = [];
  serviceUrl: string;
  loading = false;
  paymentSetupLoading = false;
  currentMonth = new Date().getMonth() + 1;
  userId: any;
  selectedValue: string = null;
  getMonth: any;
  paymentSetupData: PaymentSetup[] = [];
  showPaymentSetupModal = false;
  paymentSetupForm: FormGroup;
  isEditMode = false;
  showPaymentColumn = false;
  calculatingPayment = false;
  isHR = false;
  isAdmin = false;

  tagOptions = ['Select Tag', 'Doctor', 'Agent'];
  tagNames = {
    'Doctor': 'Doctor',
    'Agent': 'Agent'
  };

  shiftOptions = ['Select Shift', 'Morning', 'Evening', 'Night'];
  selectedShift: string = '';
  shiftDetails: { [key: string]: { hours: number } } = {
    'Morning': { hours: 7 },
    'Evening': { hours: 6 },
    'Night': { hours: 11 }
  };

  options: { value: number, viewValue: string }[] = [
    {value: 0, viewValue: 'DECEMBER 16 - JANUARY 15 (previous year to current year)' },
    {value: 1, viewValue: 'JANUARY 16 - FEB 15'},
    {value: 2, viewValue: 'FEBRUARY 16 - MAR 15'},
    {value: 3, viewValue: 'MARCH 16 - APR 15'},
    {value: 4, viewValue: 'APRIL 16 - MAY 15'},
    {value: 5, viewValue: 'MAY 16 - JUN 15'},
    {value: 6, viewValue: 'JUNE 16 - JUL 15'},
    {value: 7, viewValue: 'JULY 16 - AUG 15'},
    {value: 8, viewValue: 'AUGUST 16 - SEP 15'},
    {value: 9, viewValue: 'SEPTEMBER 16 - OCT 15'},
    {value: 10, viewValue: 'OCTOBER 16 - NOV 15'},
    {value: 11, viewValue: 'NOVEMBER 16 - DEC 15'},
    {value: 12, viewValue: 'DECEMBER 16 - JAN 15'},
  ];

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
      userId: {
        title: 'Call Center ID',
        type: 'number',
        filter: true,
      },
      userUniqueId: {
        title: 'User ID',
        type: 'string',
        filter: true,
      },
      userName: {
        title: 'Name',
        type: 'string',
        filter: true,
      },
      tag: {
        title: 'Tag',
        type: 'string',
        filter: true,
      },
      center: {
        title: 'Center',
        type: 'string',
        filter: true,
      },
      morning: {
        title: 'Morning Shift',
        type: 'number',
        filter: true,
      },
      evening: {
        title: 'Evening Shift',
        type: 'number',
        filter: true,
      },
      night: {
        title: 'Night Shift',
        type: 'number',
        filter: true,
      },
      workingHours: {
        title: 'Working Hours',
        type: 'number',
        valuePrepareFunction: (value, row, cell) => {
          const morningHours = (row.morning || 0) * 7;
          const eveningHours = (row.evening || 0) * 6;
          const nightHours = (row.night || 0) * 11;
          return (morningHours + eveningHours + nightHours).toFixed(2);
        }
      },
      duration: {
        title: 'Total Duration',
        type: 'string',
        filter: false,
        valuePrepareFunction: (value) => {
          if (!value) return '00:00';
          let hours = Math.floor(value / 3600);
          let minutes = Math.floor((value % 3600) / 60);
          const seconds = value % 60;
          
          // Add 1 minute if there are any seconds
          if (seconds > 0) {
            minutes += 1;
            // Handle case where minutes becomes 60
            if (minutes === 60) {
              hours += 1;
              minutes = 0;
            }
          }
          
          return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
      },
      payment: {
        title: 'Payment',
        type: 'number',
        filter: false,
        hide: true,
        valuePrepareFunction: (value) => {
          return value ? value.toLocaleString('en-US') : '0';
        }
      },
    },
    pager: {
      perPage: 200,
    },
  };

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private authenticationService: AuthenticationService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
  ) {
    this.apiUrlService.getUrl().subscribe((url) => {
      this.serviceUrl = url.url;
    });
    this.userId = this.authenticationService.getUser();
    this.initializeForm();
  }

  ngOnInit(): void {
    this.getMonth = this.getCurrentPeriodValue();
    this.selectedValue = this.getMonth;
    const userRole = this.authenticationService.getRole();
    this.isHR = userRole === 'HR' || userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    this.isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    this.onSearch();
  }

  getCurrentPeriodValue(): number {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth(); // JavaScript months are 0-based

    return currentMonth;
  }

  applySearchConfig() {
    this.onSearch();
  }

  onSearch(): void {
    this.loading = true;
    Swal.showLoading();
    const params = new HttpParams()
      .set('month', this.selectedValue?.toString() || this.getMonth.toString())
      .set('center', 'SB-16263');

    // Hide payment column when searching
    this.showPaymentColumn = false;
    this.updateSettingsWithPaymentColumn();

    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_DATA, params)
      .subscribe(
        (response) => {
          this.loading = false;
          Swal.close();
          this.attendanceData = response.replyMessage || [];
        },
        (error) => {
          this.loading = false;
          Swal.close();
          this.alertService.showErrorAlert('Error occurred while getting attendance data');
        }
      );
  }

  downloadExcel(): void {
    Swal.showLoading();
    const params = new HttpParams()
      .set('month', this.selectedValue?.toString() || this.getMonth.toString())
      .set('center', 'SB-16263');

    const monthNames = [
     'December 16 - January 15', 'January 16 - February 15', 'February 16 - March 15', 'March 16 - April 15', 'April 16 - May 15', 'May 16 - June 15',
      'June 16 - July 15', 'July 16 - August 15', 'August 16 - September 15', 'September 16 - October 15', 'October 16 - November 15',
      'November 16 - December 15', 'December 16 - January 15'
    ];
    const monthNumber = parseInt(this.selectedValue?.toString() || this.getMonth.toString());
    const monthName = monthNames[monthNumber];

    const title = `call_center_attendance_${monthName}`;

    // Check if payment has been calculated
    if (this.showPaymentColumn && this.attendanceData && this.attendanceData.length > 0) {
      // Generate Excel on frontend with payment column
      this.generateExcelWithPayment(title, monthNumber);
    } else {
      // Use existing GET endpoint without payment data
      this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_ATTENDANCE_REPORT, params)
        .subscribe(
          (res) => {
            Swal.close();
            if (res.success) {
              this.downloadFile(FileType.EXCEL, res.replyMessage, title);
            }
          },
          (error) => {
            Swal.close();
            this.alertService.showErrorAlert('Error occurred while downloading report');
          }
        );
    }
  }

  generateExcelWithPayment(title: string, monthNumber: number): void {
    try {
      // Create workbook
      const workbook = XLSX.utils.book_new();

      // Get month range for header
      const monthNames = [
        'December 16 - January 15', 'January 16 - February 15', 'February 16 - March 15', 'March 16 - April 15', 
        'April 16 - May 15', 'May 16 - June 15', 'June 16 - July 15', 'July 16 - August 15', 
        'August 16 - September 15', 'September 16 - October 15', 'October 16 - November 15',
        'November 16 - December 15', 'December 16 - January 15'
      ];
      const monthRange = monthNames[monthNumber];
      const year = new Date().getFullYear();

      // Prepare data for Excel
      const excelData: any[] = [];

      // Add header row
      excelData.push(['Call Center Attendance Report for ' + monthRange + ' ' + year]);
      excelData.push([]); // Empty row

      // Add column headers
      const headers = [
        'SL', 'CC ID', 'User ID', 'Name', 'Tag', 'Center',
        'Morning Count', 'Evening Count', 'Night Count', 'Working Hours', 'Total Duration', 'Payment'
      ];
      excelData.push(headers);

      // Add data rows
      this.attendanceData.forEach((item, index) => {
        // Calculate working hours
        const workingHours = ((item.morning || 0) * 7) + ((item.evening || 0) * 6) + ((item.night || 0) * 11);
        
        // Format duration
        let durationFormatted = '00:00';
        if (item.duration) {
          const totalSeconds = item.duration;
          let hours = Math.floor(totalSeconds / 3600);
          let minutes = Math.floor((totalSeconds % 3600) / 60);
          const seconds = totalSeconds % 60;
          
          // Add 1 minute if there are any seconds
          if (seconds > 0) {
            minutes += 1;
            if (minutes === 60) {
              hours += 1;
              minutes = 0;
            }
          }
          
          durationFormatted = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }

        const row = [
          index + 1, // SL
          item.userId || '', // CC ID
          item.userUniqueId || '', // User ID
          item.userName || '', // Name
          item.tag || '', // Tag
          item.center || '', // Center
          item.morning || 0, // Morning Count
          item.evening || 0, // Evening Count
          item.night || 0, // Night Count
          workingHours.toFixed(2), // Working Hours
          durationFormatted, // Total Duration
          item.payment || 0 // Payment
        ];
        excelData.push(row);
      });

      // Create worksheet
      const worksheet = XLSX.utils.aoa_to_sheet(excelData);

      // Set column widths
      worksheet['!cols'] = [
        { wch: 5 },  // SL
        { wch: 8 },  // CC ID
        { wch: 10 }, // User ID
        { wch: 20 }, // Name
        { wch: 10 }, // Tag
        { wch: 15 }, // Center
        { wch: 12 }, // Morning Count
        { wch: 12 }, // Evening Count
        { wch: 12 }, // Night Count
        { wch: 12 }, // Working Hours
        { wch: 12 }, // Total Duration
        { wch: 12 }  // Payment
      ];

      // Merge cells for header
      if (!worksheet['!merges']) {
        worksheet['!merges'] = [];
      }
      worksheet['!merges'].push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Call Center Report');

      // Generate Excel file
      const excelBuffer = XLSX.write(workbook, { bookType: 'xls', type: 'array' });
      
      // Convert to blob and download
      const blob = new Blob([excelBuffer], { type: 'application/vnd.ms-excel' });
      const fileName = title + '.xls';
      saveAs(blob, fileName);

      Swal.close();
    } catch (error) {
      Swal.close();
      console.error('Error generating Excel with payment:', error);
      this.alertService.showErrorAlert('Error occurred while generating Excel report');
    }
  }

  downloadFile(fileType: FileType, file, fileName) {
    if (file !== null) {
      let input: string;
      if (fileType === FileType.CSV) {
        input = 'data:application/csv;base64,';
        fileName = fileName + '.csv';
      } else if (fileType === FileType.PDF) {
        input = 'data:application/pdf;base64,';
        fileName = fileName + '.pdf';
      } else if (fileType === FileType.EXCEL) {
        input = 'data:application/excel;base64,';        
        fileName = fileName + '.xls';
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = 'data:application/excel;base64,';       
        fileName = fileName + '.xlsx';
      } else {
        return;
      }
      fetch(input + file)
        .then(function (resp) {
          return resp.blob();
        })
        .then(function (blob) {
          saveAs(blob, fileName);
        });
    }
  }

  isValidInput(month: number, year: number): boolean {
    if (!month || !year) {
      return false;
    }
    const currentDate = new Date();
    const inputDate = new Date(year, month - 1);
    return inputDate <= currentDate;
  }

  onResetButtonClick() {
    this.selectedValue = null;
    // Hide payment column when resetting
    this.showPaymentColumn = false;
    this.updateSettingsWithPaymentColumn();
    this.onSearch();
  }

  initializeForm() {
    this.paymentSetupForm = this.formBuilder.group({
      id: [null],
      tag: ['Select Tag', Validators.required],
      shift: ['Select Shift', Validators.required],
      amount: [null, [Validators.required, Validators.min(0)]],
      shiftHours: [{value: null, disabled: true}, [Validators.required, Validators.min(0)]],
    });

    // Reset form to ensure default values
    this.paymentSetupForm.reset({
      id: null,
      tag: 'Select Tag',
      shift: 'Select Shift',
      amount: null,
      shiftHours: {value: null, disabled: true}
    });

    // Watch for shift changes to automatically set shift hours
    this.paymentSetupForm.get('shift').valueChanges.subscribe(shift => {
      if (shift && shift !== 'Select Shift') {
        const hours = this.shiftDetails[shift]?.hours || '';
        this.paymentSetupForm.get('shiftHours').setValue(hours, { emitEvent: false });
      } else {
        this.paymentSetupForm.get('shiftHours').setValue('', { emitEvent: false });
      }
    });
  }

  openPaymentSetupModal() {
    this.showPaymentSetupModal = true;
    this.loadPaymentSetupData();
    this.resetForm();
  }

  resetForm() {
    this.isEditMode = false;
    this.paymentSetupForm.reset({
      id: null,
      tag: 'Select Tag',
      shift: 'Select Shift',
      amount: null,
      shiftHours: {value: null, disabled: true}
    });
  }

  closePaymentSetupModal() {
    this.showPaymentSetupModal = false;
    this.resetForm();
  }

  editPaymentSetup(item: PaymentSetup) {
    this.isEditMode = true;
    this.paymentSetupForm.patchValue({
      id: item.id,
      tag: item.tag,
      shift: item.shift,
      amount: item.amount,
      shiftHours: item.shiftHours
    });
  }

  loadPaymentSetupData() {
    this.paymentSetupLoading = true;
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_PAYMENT_SETUP)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.paymentSetupData = response.replyMessage.map((item: any) => new PaymentSetup(item));
          }
          this.paymentSetupLoading = false;
        },
        error: (error) => {
          console.error('Error loading payment setup data:', error);
          this.paymentSetupLoading = false;
          this.alertService.showErrorAlert('Error occurred while loading payment setup data');
        }
      });
  }

  onSubmitPaymentSetup() {
    if (this.paymentSetupForm.invalid) {
      return;
    }

    const formData = this.paymentSetupForm.getRawValue();
    
    // Check for duplicate entry when creating new (not in edit mode)
    if (!this.isEditMode) {
      const isDuplicate = this.paymentSetupData.some(
        setup => setup.tag === formData.tag && setup.shift === formData.shift
      );
      
      if (isDuplicate) {
        this.alertService.showErrorAlert('Payment setup already exists for this Tag and Shift combination. Use the Edit button to update.');
        return;
      }
    } else {
      // Check for duplicate when editing (excluding current record)
      const isDuplicate = this.paymentSetupData.some(
        setup => setup.id !== formData.id && setup.tag === formData.tag && setup.shift === formData.shift
      );
      
      if (isDuplicate) {
        this.alertService.showErrorAlert('Payment setup already exists for this Tag and Shift combination.');
        return;
      }
    }

    Swal.showLoading();

    const apiUrl = this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_PAYMENT_SETUP;
    
    this.apiService.post(apiUrl, formData)
      .subscribe(
        (response) => {
          Swal.close();
          if (response.success) {
            const message = this.isEditMode ? 'Payment setup updated successfully' : 'Payment setup created successfully';
            this.alertService.showSuccessAlert(message, 'Success');
            this.loadPaymentSetupData();
            this.resetForm();
          } else {
            this.alertService.showErrorAlert(response.replyMessage || 'Error occurred');
          }
        },
        (error) => {
          Swal.close();
          this.alertService.showErrorAlert('Error occurred while saving payment setup');
        }
      );
  }

  isApplyDisabled() {
    if (this.selectedValue === null) {
      return false; // Allow search with current month when no selection
    }
    return false;
  }

  calculatePayment(): void {
    this.calculatingPayment = true;
    
    // First load payment setup data
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.CALL_CENTER_PAYMENT_SETUP)
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.paymentSetupData = response.replyMessage.map((item: any) => new PaymentSetup(item));
            
            // Calculate payment for each attendee
            this.attendanceData.forEach(attendee => {
              let totalPayment = 0;
              
              // Calculate morning shift payment
              if (attendee.morning && attendee.morning > 0) {
                const morningSetup = this.paymentSetupData.find(
                  setup => setup.tag === attendee.tag && setup.shift === 'Morning'
                );
                if (morningSetup) {
                  totalPayment += attendee.morning * morningSetup.amount;
                }
              }
              
              // Calculate evening shift payment
              if (attendee.evening && attendee.evening > 0) {
                const eveningSetup = this.paymentSetupData.find(
                  setup => setup.tag === attendee.tag && setup.shift === 'Evening'
                );
                if (eveningSetup) {
                  totalPayment += attendee.evening * eveningSetup.amount;
                }
              }
              
              // Calculate night shift payment
              if (attendee.night && attendee.night > 0) {
                const nightSetup = this.paymentSetupData.find(
                  setup => setup.tag === attendee.tag && setup.shift === 'Night'
                );
                if (nightSetup) {
                  totalPayment += attendee.night * nightSetup.amount;
                }
              }
              
              // Add payment to attendee
              attendee.payment = totalPayment;
            });
            
            // Show payment column and refresh table
            this.showPaymentColumn = true;
            this.updateSettingsWithPaymentColumn();
            
            // Need to create a new array to trigger change detection
            this.attendanceData = [...this.attendanceData];
            
            this.calculatingPayment = false;
            //this.alertService.showSuccessAlert('Payment calculation completed', 'Success');
          } else {
            this.calculatingPayment = false;
            //this.alertService.showErrorAlert('Failed to load payment setup data');
          }
        },
        error: (error) => {
          console.error('Error loading payment setup data:', error);
          this.calculatingPayment = false;
          //this.alertService.showErrorAlert('Error occurred while calculating payment');
        }
      });
  }
  
  updateSettingsWithPaymentColumn(): void {
    this.settings = {
      ...this.settings,
      columns: {
        ...this.settings.columns,
        payment: {
          ...this.settings.columns.payment,
          hide: !this.showPaymentColumn
        }
      }
    };
  }
} 