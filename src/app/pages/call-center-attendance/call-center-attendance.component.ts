import {Component, OnInit} from '@angular/core';
import {LocalDataSource} from 'ng2-smart-table';
import {AttendanceService} from '../../services/module-based-services/attendance.service';
import {AlertService} from '../../services/shared-services/alert.service';
import {AuthenticationService} from '../../authentication/authentication.service';
import {Router} from '@angular/router';
import {DatePipe} from '@angular/common';
import {EmployeeRequestService} from '../../services/module-based-services/employee-request.service';
import {NbDialogService} from '@nebular/theme';
import {HttpClient} from '@angular/common/http';
import {ButtonViewComponent} from './button-view/button-view.component';
import * as XLSX from 'xlsx';
import {ProfileActionButtonComponent} from './profile-action-button/profile-action-button.component';
import {saveAs} from '@progress/kendo-file-saver';
import {FileType} from '../attendance/attendance.model';

@Component({
  selector: 'ngx-call-center-attendance',
  templateUrl: './call-center-attendance.component.html',
  styleUrls: ['./call-center-attendance.component.scss'],
  providers: [DatePipe]
})
export class CallCenterAttendanceComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  employeeId: number;
  fromDate: Date;
  toDate: Date;
  selectedShift: string = '';
  selectedMonth: string = '';
  selectedModalShift: string = '';
  months: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  shifts: string[] = [
    'Morning',
    'Evening',
    'Night'
  ];

  modalShifts: string[] = [
    'Morning',
    'Evening',
    'Night',
  ];

  modalData: any[] = [];

  currentUserId: number = null;
  settings: any;

  showAddModal = false;
  showDropdown = false;
  searchTerm = '';
  filteredUsers: any[] = [];
  allUsers: any[] = [];

  newAttendance = {
    ccUserId: null,
    userName: '',
    shift: '',
    attDate: '',
    inTime: '',
    outTime: ''
  };

  showConfirmModal = false;
  confirmChecked = false;

  userUniqueId: string = '';

  showProfilesModal = false;
  callCenterProfiles: any[] = [];

  profilesTableSettings = {
    actions: false,
    hideSubHeader: false,
    columns: {
      ccUserId: {
        title: 'CC User ID',
        type: 'number',
        filter: true,
      },
      userId: {
        title: 'User ID',
        type: 'string',
        filter: true,
      },
      name: {
        title: 'Name',
        type: 'string',
        filter: true,
      },
      tag: {
        title: 'Tag',
        type: 'string',
        filter: true,
      },
      isActive: {
        title: 'Status',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Select...',
            list: [
              {value: true, title: 'Active'},
              {value: false, title: 'Inactive'},
            ],
          },
        },
        valuePrepareFunction: (value: boolean) => {
          return `<span class="badge ${value ? 'badge-success' : 'badge-danger'}">${value ? 'Active' : 'Inactive'}</span>`;
        }
      },
      actions: {
        title: 'Actions',
        type: 'custom',
        renderComponent: ProfileActionButtonComponent,
        filter: false,
        sort: false,
        onComponentInitFunction: (instance: any) => {
          instance.statusChanged.subscribe(() => {
            // Refresh only the profiles data
            this.attendanceService.getCallCenterProfiles('SB-16263')
              .subscribe(
                (response: any) => {
                  this.profilesSource.load(response);
                },
                (error) => {
                  this.alertService.showErrorAlert('Error loading call center profiles');
                }
              );
          });
        }
      }
    },
  };

  profilesSource: LocalDataSource = new LocalDataSource();

  constructor(
    private attendanceService: AttendanceService,
    private alertService: AlertService,
    private authService: AuthenticationService,
    private router: Router,
    private datePipe: DatePipe,
    private employeeRequestService: EmployeeRequestService,
    private dialogService: NbDialogService,
    private http: HttpClient,
  ) {
    const user = this.authService.getUser();
    this.currentUserId = user ? +user.id : null;
    this.initializeSettings();
    this.loadUsers();
  }

  ngOnInit() {
    const userRole = this.authService.getRole();
    const userId = this.authService.getUser()?.id;

    if (userRole === 'EMPLOYEE') {
      if (userId) {
        this.employeeRequestService.getEmployeeProfileDetails(userId).subscribe(
          (data) => {
            if (data.replyMessage?.department === 'Synesis Health & Wasa, UPHL') {
              this.loadCallCenterAttendance();
            } else {
              this.router.navigate(['/pages/dashboard/home']);
            }
          },
          (error) => {
            console.error('Error fetching employee details:', error);
            this.router.navigate(['/pages/dashboard/home']);
          }
        );
      }
    } else if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'HR') {
      this.loadCallCenterAttendance();
    } else {
      this.router.navigate(['/pages/dashboard/home']);
    }
  }

  loadCallCenterAttendance() {
    const formattedFromDate = this.fromDate ?
      this.datePipe.transform(this.fromDate, 'yyyy-MM-dd') : null;
    const formattedToDate = this.toDate ?
      this.datePipe.transform(this.toDate, 'yyyy-MM-dd') : null;

    this.attendanceService.getCallCenterAttendance(
      this.employeeId,
      formattedFromDate,
      formattedToDate,
      this.selectedShift,
      this.selectedMonth,
      this.userUniqueId,
      null
    ).subscribe(
      (res) => {
        if (res.success) {
          this.source.load(res.replyMessage);
        } else {
          this.alertService.showErrorAlert('Failed to load call center attendance data');
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error loading call center attendance data');
      }
    );
  }

  ngAfterViewInit() {
    document.addEventListener('click', (event: any) => {
      if (event.target.classList.contains('edit-btn')) {
        const row = JSON.parse(event.target.getAttribute('data-row'));
        this.onEdit(row);
      }
      if (event.target.classList.contains('toggle-status')) {
        const id = Number(event.target.getAttribute('data-id'));
        const newStatus = event.target.getAttribute('data-status') === 'true';
        this.updateProfileStatus(id, newStatus);
      }
    });
  }

  onEdit(row: any) {
    if (!this.hasEditPermission()) {
      return;
    }
    this.attendanceService.getCallCenterAttendanceById(row.ids)
      .subscribe((response: any) => {
        if (response.success) {
          this.modalData = response.replyMessage;
          const modal = document.getElementById('attendanceModal');
          if (modal) {
            modal.style.display = 'block';
          }
        }
      });
  }

  closeModal() {
    this.modalData = [];
  }

  editAttendance(item: any) {
    if (!this.hasEditPermission()) {
      return;
    }
    const updatedData = {
      inTime: item.inTime,
      outTime: item.outTime,
      shift: item.status
    };

    this.attendanceService.updateCallCenterAttendanceById(item.id, updatedData)
      .subscribe((response: any) => {
        if (response.success) {
          this.alertService.showSuccessAlertMessage('Attendance updated successfully');
          this.loadCallCenterAttendance();
        } else {
          this.alertService.showErrorAlert('Failed to update attendance');
        }
      }, error => {
        this.alertService.showErrorAlert('Error updating attendance');
      });
  }

  downloadExcel() {
    const formattedFromDate = this.fromDate ?
      this.datePipe.transform(this.fromDate, 'yyyy-MM-dd') : null;
    const formattedToDate = this.toDate ?
      this.datePipe.transform(this.toDate, 'yyyy-MM-dd') : null;

    this.attendanceService.downloadCallCenterAttendance(
      this.employeeId,
      formattedFromDate,
      formattedToDate,
      this.selectedShift,
      this.selectedMonth,
      this.userUniqueId,
      null
    ).subscribe(
      (response: any) => {
        if (response && response.success) {
          const fileName = 'CallCenterAttendance';
          this.downloadFile(FileType.EXCEL, response.replyMessage, fileName);
        } else {
          this.alertService.showErrorAlert('Failed to download attendance data');
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error downloading attendance data');
      }
    );
  }

  downloadFile(fileType: FileType, file: string, fileName: string) {
    if (file !== null) {
      let input: string;
      if (fileType === FileType.EXCEL) {
        input = 'data:application/excel;base64,';
        fileName = fileName + '.xls';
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


  loadUsers() {
    this.attendanceService.getCallCenterUsers()
      .subscribe((response: any) => {
        if (response.success) {
          this.allUsers = response.replyMessage;
        }
      });
  }

  openAddModal() {
    this.showAddModal = true;
    this.resetNewAttendance();
  }

  closeAddModal() {
    this.showAddModal = false;
    this.showDropdown = false;
    this.searchTerm = '';
    this.filteredUsers = [];
  }

  filterUsers() {
    this.showDropdown = true;
    if (!this.searchTerm) {
      this.filteredUsers = [];
      return;
    }

    this.filteredUsers = this.allUsers.filter(user =>
      user.userName.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  selectUser(user: any) {
    this.newAttendance.ccUserId = user.ccUserId;
    this.newAttendance.userName = user.userName;
    this.searchTerm = user.userName;
    this.showDropdown = false;
    this.filteredUsers = [];
  }

  resetNewAttendance() {
    this.newAttendance = {
      ccUserId: null,
      userName: '',
      shift: '',
      attDate: '',
      inTime: '',
      outTime: ''
    };
    this.searchTerm = '';
  }

  saveAttendance() {
    if (!this.validateAttendance()) {
      this.alertService.showErrorAlert('Please fill all required fields');
      return;
    }

    // Show confirmation modal instead of direct save
    this.showConfirmModal = true;
  }

  closeConfirmModal() {
    this.showConfirmModal = false;
    this.confirmChecked = false;
  }

  proceedWithSave() {
    if (!this.confirmChecked) {
      return;
    }

    this.attendanceService.saveCallCenterAttendance(this.newAttendance)
      .subscribe(
        (response: any) => {
          if (response.success) {
            this.alertService.showSuccessAlertMessage('Attendance saved successfully');
            this.closeConfirmModal();
            this.closeAddModal();
            this.loadCallCenterAttendance();
          } else {
            this.alertService.showErrorAlert(response.replyMessage);
          }
        },
        error => {
          this.alertService.showErrorAlert('Error saving attendance');
        }
      );
  }

  validateAttendance() {
    return this.newAttendance.ccUserId &&
      this.newAttendance.attDate &&
      this.newAttendance.inTime &&
      this.newAttendance.outTime &&
      this.newAttendance.shift;
  }

  hasEditPermission(): boolean {
    return [10181, 10182].includes(this.currentUserId);
  }

  hasHRRole(): boolean {
    const userRole = this.authService.getRole();
    return userRole === 'HR' || userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
  }

  private initializeSettings() {
    this.settings = {
      actions: false,
      hideSubHeader: false,
      columns: {
        ids: {
          title: 'IDs',
          type: 'number',
          hide: true,
        },
        ccUserId: {
          title: 'CC ID',
          type: 'number',
          style: {'text-align': 'center'},
        },
        userUniqueId: {
          title: 'User ID',
          type: 'string',
          style: {'text-align': 'center'},
        },
        userName: {
          title: 'Name',
          type: 'string',
        },
        center: {
          title: 'Center',
          type: 'string',
          style: {'text-align': 'center'},
        },
        attendanceDate: {
          title: 'Date',
          type: 'string',
          style: {'text-align': 'center'},
        },
        tag: {
          title: 'Tag',
          type: 'string',
          style: {'text-align': 'center'},
          valuePrepareFunction: (cell) => {
            return cell || '-';
          }
        },
        status: {
          title: 'Shift',
          type: 'string',
          style: {'text-align': 'center'},
        },
        inTime: {
          title: 'In Time',
          type: 'string',
          style: {'text-align': 'center'},
          valuePrepareFunction: (cell) => {
            return cell ? cell.split('.')[0] : '-';
          }
        },
        outTime: {
          title: 'Out Time',
          type: 'string',
          style: {'text-align': 'center'},
          valuePrepareFunction: (cell) => {
            return cell ? cell.split('.')[0] : '-';
          }
        },
        duration: {
          title: 'Duration',
          type: 'string',
          style: {'text-align': 'center'},
          valuePrepareFunction: (cell) => {
            return cell || '-';
          }
        },
        deviation: {
          title: 'Deviation',
          type: 'html',
          style: {'text-align': 'center'},
          valuePrepareFunction: (cell, row) => {
            // Check if duration or status is missing, or if outTime is missing
            if (!row.duration || !row.status || !row.outTime) return '-';

            // Get work hours based on shift
            const workHours = {
              'Morning': 7,
              'Evening': 6,
              'Night': 11
            }[row.status] || 0;

            // Convert duration to hours (assuming duration is in "HH:MM" format)
            const [hours, minutes] = row.duration.split(':');

            // Additional validation to prevent NaN
            if (!hours || !minutes || isNaN(hours) || isNaN(minutes)) return '-';

            const totalDuration = parseFloat(hours) + (parseFloat(minutes) / 60);

            // Calculate deviation in minutes
            const deviationMinutes = Math.round((totalDuration - workHours) * 60);

            // Convert to HH:MM format
            const sign = deviationMinutes < 0 ? '-' : '+';
            const absMinutes = Math.abs(deviationMinutes);
            const hh = Math.floor(absMinutes / 60);
            const mm = absMinutes % 60;
            const formattedTime = `${sign}${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

            // Add color based on sign using classes
            const colorClass = sign === '-' ? 'negative-deviation' : sign === '+' ? 'positive-deviation' : '';
            return `<span class="${colorClass}">${formattedTime}</span>`;
          }
        },
        ...(this.hasEditPermission() && {
          action: {
            title: 'Action',
            type: 'custom',
            renderComponent: ButtonViewComponent,
            onComponentInitFunction: (instance: any) => {
              instance.edit.subscribe(row => {
                this.onEdit(row);
              });
            }
          }
        })
      },
    };
  }

  openProfilesModal() {
    this.attendanceService.getCallCenterProfiles('SB-16263')
      .subscribe(
        (response: any) => {
          this.profilesSource.load(response);
          this.showProfilesModal = true;
        },
        (error) => {
          this.alertService.showErrorAlert('Error loading call center profiles');
        }
      );
  }

  closeProfilesModal() {
    this.showProfilesModal = false;
  }

  navigateToHistory() {
    if (!this.hasHRRole()) {
      this.alertService.showErrorAlert('Access Denied: Only HR personnel can access Attendance History');
      return;
    }
    this.router.navigate(['/pages/reporting/call-center-attendance-history']);
  }

  updateProfileStatus(id: number, newStatus: boolean) {
    this.attendanceService.updateCallCenterProfileStatus(id, newStatus)
      .subscribe(
        (response: any) => {
          if (response.success) {
            this.alertService.showSuccessAlertMessage('Status updated successfully');
            // Refresh the profiles data
            this.openProfilesModal();
          } else {
            this.alertService.showErrorAlert('Failed to update status');
          }
        },
        (error) => {
          this.alertService.showErrorAlert('Error updating status');
        }
      );
  }
}
