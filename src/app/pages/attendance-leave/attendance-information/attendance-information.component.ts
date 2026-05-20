import {ChangeDetectorRef, Component, ElementRef, OnChanges, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AttendanceService} from '../../../services/module-based-services/attendance.service';
import {DatePipe} from '@angular/common';
import {EmployeeService} from '../../../services/module-based-services/employee.service';
import {LeaveService} from '../../../services/module-based-services/leave.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {Observable, of} from 'rxjs';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {map} from 'rxjs/operators';
import {HttpParams} from '@angular/common/http';
import {API_URLS} from '../../../constants/api-urls';
import {FormControl, FormGroup} from '@angular/forms';
import * as moment from 'moment';
import {HolidayService} from '../../../services/module-based-services/holiday.service';
import {Router} from '@angular/router';
import {NbDialogService} from '@nebular/theme';

declare const L: any;

@Component({
  selector: 'ngx-attendance-information',
  templateUrl: './attendance-information.component.html',
  styleUrls: ['./attendance-information.component.scss'],
})
export class AttendanceInformationComponent implements OnInit, OnChanges {

  // ... existing code ...
  @ViewChild('autoInput') input1: ElementRef;
  @ViewChild('mapDialog', {static: false}) mapDialog: TemplateRef<any>;

  // OpenStreetMap (Leaflet) state
  mapCenter: { lat: number; lng: number } | null = null;
  mapEnd: { lat: number; lng: number } | null = null;
  zoom = 18;
  private leafletMap: any;
  private leafletMarker: any;
  private leafletEndMarker: any;
  private leafletEndMap: any;

  showEndLocation = false;

  attendanceForm = new FormGroup({
    employeeName: new FormControl(''),
  });
  filterDivArea: boolean = false;
  profileInformationMainDiv: boolean = false;
  listDataMainDiv: boolean = true;
  jobCardMaidDiv: boolean = true;
  analyticsMaidDiv: boolean = false;
  historyMaidDiv: boolean = false;
  customers: any[] = [];
  attendanceInformation: any[] = [];
  filteredData: any[] = [];
  attendanceDate: any = null;
  outstationLocation: any = null;
  isMyTeam: boolean = false;
  searchText: string = '';
  maxDate: string = new Date().toISOString().split('T')[0];
  className: string;
  statusValue: string;
  employeeId: number;
  attendanceInfo: any;
  employeeInfo: any;
  dailyInOutTimes: any | null = null;
  year: number;
  month: number;
  date: Date = new Date();
  liveDate: string;
  getMonth: any;
  extraInfo: any;
  reportData: any[] = [];
  outstationAttendance: any;
  supervisorName: string;
  designation: string;
  department: string;
  options: { value: number, viewValue: string }[] = [
    {value: 1, viewValue: 'JANUARY'},
    {value: 2, viewValue: 'FEBRUARY'},
    {value: 3, viewValue: 'MARCH'},
    {value: 4, viewValue: 'APRIL'},
    {value: 5, viewValue: 'MAY'},
    {value: 6, viewValue: 'JUNE'},
    {value: 7, viewValue: 'JULY'},
    {value: 8, viewValue: 'AUGUST'},
    {value: 9, viewValue: 'SEPTEMBER'},
    {value: 10, viewValue: 'OCTOBER'},
    {value: 11, viewValue: 'NOVEMBER'},
    {value: 12, viewValue: 'DECEMBER'},
  ];

  yearOptions: number[] = [];
  currentYear: number = new Date().getFullYear();

  leaveHistory: any[] = [];
  leaveTypes: any[] = [];
  user: any = null;

  leaveTypesAndBalance: any[] = [];
  filteredLeaveTypesAndBalance: any[] = [];
  gender: string | null = null;
  maritalStatus: string | null = null;
  serviceUrl: string;
  leaveInformation: any;
  visible: boolean = false;

  leaveSpendData: any = {};
  totalApprovedLeaveDays: number = 0;
  isRemarksModalOpen: boolean = false;
  selectedRemarks: string;

  imgPath: string;
  employeeProfilePicture: any;
  employeeName: string = '';
  option: EmployeeNameWithId[];
  filteredOptions: Observable<EmployeeNameWithId[]>;

  @ViewChild('autoInput') input: ElementRef;

  tpt = null;
  daysOfMonth = null;
  private totalHoliday: number = 0;

  isEarnedModalOpen = false;
  isAlternativeModalOpen = false;
  isLWPModalOpen = false;
  alternativeLeaveDetails: any[] = [];
  earnedLeaveDetails: any[] = [];
  lwpLeaveDetails: any[] = [];
  colurStyle: string;
  userRole: any;
  attendanceRequest: any;

  constructor(private alertService: AlertService,
              private attendanceService: AttendanceService,
              private datePipe: DatePipe,
              private employeeService: EmployeeService,
              private leaveService: LeaveService,
              private apiService: ApiService,
              private cdr: ChangeDetectorRef,
              private auth: AuthenticationService,
              private apiUrlService: ApiUrlService,
              private holidayService: HolidayService,
              private router: Router,
              private dialogService: NbDialogService) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.user = this.auth.getUser();
  }

  ngOnInit(): void {
    this.getAttendanceInformation();
    this.generateYearOptions();
    this.liveDate = this.formatDates(this.date);
    this.getMonth = new Date().getMonth() + 1;

    // Ensure Leaflet default marker icons load from CDN
    try {
      if (typeof L !== 'undefined' && L && L.Icon && L.Icon.Default) {
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });
      }
    } catch (e) {
    }

    // Initialize year and month
    this.year = new Date().getFullYear();
    this.month = new Date().getMonth() + 1;

    // Initialize user data
    this.user = this.auth.getUser();
    this.userRole = this.auth.getRole();
    if (this.auth.getRole() === 'EMPLOYEE') {
      // For employee role, set their own data
      this.employeeId = +this.auth.userInfo.id;
      this.employeeName = this.auth.userInfo.name || '';
      this.department = this.auth.userInfo.department || '';

      // Fetch employee data and then report data
      this.employeeService.getEmployeeInfoById(this.employeeId).subscribe(value => {
        if (value?.replyMessage) {
          this.employeeInfo = value.replyMessage;
          this.supervisorName = value.extraInfo;
          this.getEmployeeProfilePicture();

          // Set gender and marital status for eligibility filtering
          this.gender = this.employeeInfo?.gender ?? null;
          this.maritalStatus = this.employeeInfo?.maritalStatus ?? null;
          this.applyLeaveEligibilityFilter();

          // After employee info is loaded, fetch report data
          this.fetchReportData();
        }
      });

      this.getEmployeeNamesForTeamLead(this.auth.userInfo.username);
    } else {
      // For other roles, get all employee names
      this.getEmployeeNames();
    }

    // Reset view sections
    this.jobCardMaidDiv = true;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = false;
  }

  ngOnChanges(): void {
    this.fetchReportData();
  }

  isMapModalOpen: boolean = false;

  getOutstationLocation(outstationAttendance: any) {
    this.outstationAttendance = outstationAttendance;
    this.attendanceService.getOutstationLocation(outstationAttendance.id).subscribe(
      (res) => {
        this.outstationLocation = res.replyMessage;
        const startLat = Number(this.outstationLocation?.workStartLatitude);
        const startLng = Number(this.outstationLocation?.workStartLongitude);
        const endLat = Number(this.outstationLocation?.workEndLatitude);
        const endLng = Number(this.outstationLocation?.workEndLongitude);
        if (this.outstationLocation.workEndLatitude !== null || this.outstationLocation.workEndLongitude !== null) {
          this.showEndLocation = true;
        }
        if (!isFinite(startLat) || !isFinite(startLng)) {
          this.alertService.showErrorAlert('Invalid location coordinates');
          return;
        }

        // set centers for template display
        this.mapCenter = {lat: startLat, lng: startLng};
        this.mapEnd = (isFinite(endLat) && isFinite(endLng)) ? {lat: endLat, lng: endLng} : null;

        // Open Bootstrap-style modal
        this.isMapModalOpen = true;

        // initialize Leaflet maps after the modal renders
        setTimeout(() => {
          if (!this.mapCenter) {
            return;
          }
          const lat = this.mapCenter.lat;
          const lng = this.mapCenter.lng;

          if (!this.leafletMap) {
            const container = document.getElementById('osmMap');
            if (!container) {
              return;
            }
            this.leafletMap = L.map(container).setView([lat, lng], this.zoom);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: '&copy; OpenStreetMap contributors',
            }).addTo(this.leafletMap);

            const startIcon = new L.Icon({
              iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
              iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
              shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              shadowSize: [41, 41],
            });
            this.leafletMarker = L.marker([lat, lng], {icon: startIcon}).addTo(this.leafletMap).bindPopup('Start');

            // Initialize separate End map in same modal if container exists
            const endContainer = document.getElementById('osmMapEnd');
            if (endContainer && this.mapEnd) {
              if (!this.leafletEndMap) {
                this.leafletEndMap = L.map(endContainer).setView([this.mapEnd.lat, this.mapEnd.lng], this.zoom);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                  maxZoom: 19,
                  attribution: '&copy; OpenStreetMap contributors',
                }).addTo(this.leafletEndMap);
                const endIcon2 = new L.Icon({
                  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  popupAnchor: [1, -34],
                  shadowSize: [41, 41],
                });
                this.leafletEndMarker = L.marker([this.mapEnd.lat, this.mapEnd.lng], {icon: endIcon2}).addTo(this.leafletEndMap).bindPopup('End');
              } else {
                this.leafletEndMap.setView([this.mapEnd.lat, this.mapEnd.lng], this.zoom);
                const endIcon2 = new L.Icon({
                  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  popupAnchor: [1, -34],
                  shadowSize: [41, 41],
                });
                if (this.leafletEndMarker) {
                  this.leafletEndMarker.setLatLng([this.mapEnd.lat, this.mapEnd.lng]);
                  this.leafletEndMarker.setIcon(endIcon2);
                } else {
                  this.leafletEndMarker = L.marker([this.mapEnd.lat, this.mapEnd.lng], {icon: endIcon2}).addTo(this.leafletEndMap).bindPopup('End');
                }
              }
            } else if (this.leafletEndMap) {
              this.leafletEndMap.remove();
              this.leafletEndMap = null;
              this.leafletEndMarker = null;
            }

            setTimeout(() => {
              if (this.leafletMap) {
                this.leafletMap.invalidateSize();
              }
              if (this.leafletEndMap) {
                this.leafletEndMap.invalidateSize();
              }
            }, 50);
          } else {
            this.leafletMap.setView([lat, lng], this.zoom);
            const startIcon = new L.Icon({
              iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
              iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
              shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              shadowSize: [41, 41],
            });
            if (this.leafletMarker) {
              this.leafletMarker.setLatLng([lat, lng]);
              this.leafletMarker.setIcon(startIcon);
            } else {
              this.leafletMarker = L.marker([lat, lng], {icon: startIcon}).addTo(this.leafletMap).bindPopup('Start');
            }

            // No end marker on the start map as per requirement. Keep only start marker here.
            if (this.leafletEndMarker) {
              // Ensure any previous end marker on start map is removed
              try {
                this.leafletMap.removeLayer(this.leafletEndMarker);
              } catch {
              }
              this.leafletEndMarker = null;
            }

            // Initialize or update separate End map
            const endContainer2 = document.getElementById('osmMapEnd');
            if (endContainer2 && this.mapEnd) {
              if (!this.leafletEndMap) {
                this.leafletEndMap = L.map(endContainer2).setView([this.mapEnd.lat, this.mapEnd.lng], this.zoom);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                  maxZoom: 19,
                  attribution: '&copy; OpenStreetMap contributors',
                }).addTo(this.leafletEndMap);
                const endIcon2 = new L.Icon({
                  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  popupAnchor: [1, -34],
                  shadowSize: [41, 41],
                });
                this.leafletEndMarker = L.marker([this.mapEnd.lat, this.mapEnd.lng], {icon: endIcon2}).addTo(this.leafletEndMap).bindPopup('End');
              } else {
                this.leafletEndMap.setView([this.mapEnd.lat, this.mapEnd.lng], this.zoom);
                const endIcon2 = new L.Icon({
                  iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                  iconSize: [25, 41],
                  iconAnchor: [12, 41],
                  popupAnchor: [1, -34],
                  shadowSize: [41, 41],
                });
                if (this.leafletEndMarker) {
                  this.leafletEndMarker.setLatLng([this.mapEnd.lat, this.mapEnd.lng]);
                  this.leafletEndMarker.setIcon(endIcon2);
                } else {
                  this.leafletEndMarker = L.marker([this.mapEnd.lat, this.mapEnd.lng], {icon: endIcon2}).addTo(this.leafletEndMap).bindPopup('End');
                }
              }
            } else if (this.leafletEndMap) {
              this.leafletEndMap.remove();
              this.leafletEndMap = null;
              this.leafletEndMarker = null;
            }

            setTimeout(() => {
              if (this.leafletMap) {
                this.leafletMap.invalidateSize();
              }
              if (this.leafletEndMap) {
                this.leafletEndMap.invalidateSize();
              }
            }, 50);
          }
        }, 0);

      },
      (error) => {
        this.alertService.showErrorAlert('Get outstation location', 'Unable to fetch data');
      },
    );
  }

  closeMapModal() {
    this.isMapModalOpen = false;
    if (this.leafletMap) {
      this.leafletMap.remove();
      this.leafletMap = null;
    }
    if (this.leafletEndMap) {
      this.leafletEndMap.remove();
      this.leafletEndMap = null;
    }
    this.leafletMarker = null;
    this.leafletEndMarker = null;
    this.mapCenter = null;
    this.mapEnd = null;
  }

  setAttendanceStatus(time: string) {
    if (!time) {
      this.className = 'absent';
      return 'Absent';
    }
    const timeValues = Array.from(time.split(':'), Number);
    if (timeValues[0] === 11) {
      // this.className = 'late';
      return 'Late';
    } else if (timeValues[0] < 11) {
      // this.className = 'on-time';
      return 'On-Time';
    } else if (timeValues[0] > 11) {
      // this.className = 'late';
      return 'Late';
    }
  }

  getAttendanceInformation() {
    this.attendanceService.getDailyAttendanceFilter(this.attendanceDate, this.isMyTeam).subscribe(data => {
      this.attendanceInformation = data.replyMessage;
      if (this.attendanceInformation.length > 1) {
        this.filteredData = data.replyMessage;
      } else {
        this.showDetailsInfo(this.attendanceInformation);
      }
    }, error => {
    });
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.option) {
      this.option.forEach(option => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === '') {
      // this.disableMonthlyReportButton = true;
    }
    return of(value).pipe(
      map(filterString => this.filter(filterString)),
    );
  }

  storeNameAndID(event: EmployeeNameWithId) {
    this.employeeName = event.name;
    this.employeeId = +event.id;
    this.department = event.department;

    // Set current month if not already set
    if (!this.month) {
      this.month = new Date().getMonth() + 1;
    }

    // Set current year if not already set
    if (!this.year) {
      this.year = new Date().getFullYear();
    }

    // Reset all view sections
    this.jobCardMaidDiv = true;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = false;

    // Reset tpt and daysOfMonth to ensure recalculation
    this.tpt = null;
    this.daysOfMonth = null;
    this.totalHoliday = 0;
    this.extraInfo = null;

    // After changing all parameters, fetch new data
    this.fetchDailyInOutTimes();
    this.fetchReportData();
    this.listDataMainDiv = false;
    this.profileInformationMainDiv = true;
  }

  getEmployeeNames() {
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID).subscribe(
      (res) => {
        if (res.success) {
          this.option = res.replyMessage;

          // Add new logic for single employee
          if (this.option && this.option.length === 1) {
            const singleEmployee = this.option[0];
            this.employeeName = singleEmployee.name;
            this.employeeId = +singleEmployee.id;
            this.department = singleEmployee.department;
            // this.disableMonthlyReportButton = false;
            // this.disableUserName = true;
            // // Automatically show monthly job card
            // this.onClickJobCard();
          }

          this.filteredOptions = of(this.option);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  getEmployeeNamesForTeamLead(userName: any) {
    const params = new HttpParams()
      .set('userName', userName);
    this.apiService.get(this.serviceUrl + '/' + API_URLS.TEAMLEAD.EMPLOYEE_NAME_WITH_ID, params).subscribe(
      (res) => {
        if (res.success) {
          this.option = res.replyMessage;

          // Add new logic for single employee
          if (this.option && this.option.length === 1) {
            const singleEmployee = this.option[0];
            this.employeeName = singleEmployee.name;
            this.employeeId = +singleEmployee.id;
            this.department = singleEmployee.department;

            // Fetch employee data and then report data
            this.employeeService.getEmployeeInfoById(this.employeeId).subscribe(value => {
              if (value?.replyMessage) {
                this.employeeInfo = value.replyMessage;
                this.supervisorName = value.extraInfo;
                this.getEmployeeProfilePicture();

                // Set gender and marital status for eligibility filtering
                this.gender = this.employeeInfo?.gender ?? null;
                this.maritalStatus = this.employeeInfo?.maritalStatus ?? null;
                this.applyLeaveEligibilityFilter();

                // After employee info is loaded, fetch report data
                this.fetchReportData();
              }
            });
          }

          this.filteredOptions = of(this.option);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Get employee name with ID', 'Unable to fetch data');
      },
    );
  }

  onSelectionChange($event) {
    this.filteredOptions = this.getFilteredOptions($event);
  }

  onChange() {
    this.filteredOptions = this.getFilteredOptions(this.input.nativeElement.value);
    // this.input.nativeElement.blur();
  }

  filterData() {
    if (!this.searchText) {
      this.filteredData = this.attendanceInformation;
    } else {
      this.filteredData = this.attendanceInformation.filter(item =>
        item.employeeName.toLowerCase().includes(this.searchText.toLowerCase()));
    }
  }

  convertTimeToDate(time: string): Date {
    if (time === null || time === undefined) {
      time = '00:00:00';
    }
    const today = new Date();
    const [hours, minutes, seconds] = time?.split(':').map(Number);
    return new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes, seconds);
  }

  filterDivButton() {
    this.filterDivArea = !this.filterDivArea;
  }

  backListButton() {
    this.listDataMainDiv = true;
    this.profileInformationMainDiv = false;
    this.employeeName = '';
    this.employeeId = null;
    this.department = '';
  }

  showDetailsInfo(attendanceInfo: any) {
    this.employeeId = (attendanceInfo.employeeId === null ||
      attendanceInfo.employeeId === undefined) ? this.user.id : attendanceInfo.employeeId;
    this.attendanceInfo = attendanceInfo;
    this.month = new Date().getMonth() + 1;

    // Reset all view sections
    this.jobCardMaidDiv = true;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = false;

    // Fetch daily in/out times for the current month
    this.fetchDailyInOutTimes();

    this.fetchReportData();
    this.listDataMainDiv = false;
    this.profileInformationMainDiv = true;
  }

  fetchDailyInOutTimes() {
    if (this.employeeId) {
      // Get today's date for current attendance
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];

      this.attendanceService.getDailyInOutTimes(this.employeeId, todayStr, todayStr).subscribe(
        (response: any) => {
          if (response.success && response.replyMessage) {
            this.dailyInOutTimes = response.replyMessage;
          } else {
            this.dailyInOutTimes = null;
          }
        },
        (error) => {
          console.error('Error fetching daily in/out times:', error);
          this.dailyInOutTimes = null;
        }
      );
    }
  }

  getTodayAttendance() {
    if (this.dailyInOutTimes) {
      const today = new Date().toISOString().split('T')[0];
      if (this.dailyInOutTimes.attendanceDate && this.dailyInOutTimes.attendanceDate.startsWith(today)) {
        return this.dailyInOutTimes;
      }
    }
    return null;
  }

  jobCardButton() {
    this.jobCardMaidDiv = true;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = false;
  }

  analyticsButton() {
    this.jobCardMaidDiv = false;
    this.analyticsMaidDiv = true;
    this.historyMaidDiv = false;
    // this.employeeId =
  }

  historyButton() {
    this.jobCardMaidDiv = false;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = true;
    this.getLeaveBalanceByEmployeeId();
    this.getLeaveTypeBalanceByEmployeeId();
    this.getLeaveHistory();
    this.getLeaveType();
    this.getLeaveSpend(this.employeeId.toString());
  }

  formatDates(date: Date) {
    return this.datePipe.transform(date, 'MMMM dd,yyyy');
  }

  async fetchReportData() {
    if (this.month !== null && this.year !== null) {
      this.onMonthChange(this.month);

      // Wait for holidays to be loaded and calculations to be completed
      await this.getHolidays();
      this.extraInfo = null;
      this.attendanceService.getMonthlyJobCard(this.employeeId, this.month, this.year.toString()).subscribe(
        (res) => {
          if (res.success) {
            this.reportData = res.replyMessage;
            this.extraInfo = res.extraInfo;
            // Ensure we don't override the employeeId that was selected
            const employeeIdFromReport = this.reportData[0]?.employeeId;
            if (employeeIdFromReport) {
              this.employeeService.getEmployeeInfoById(employeeIdFromReport).subscribe(value => {
                this.employeeInfo = value?.replyMessage;
                this.supervisorName = value.extraInfo;
                this.getEmployeeProfilePicture();

                // Set gender and marital status for eligibility filtering
                this.gender = this.employeeInfo?.gender ?? null;
                this.maritalStatus = this.employeeInfo?.maritalStatus ?? null;
                this.applyLeaveEligibilityFilter();
              });
            }
            // Force change detection to update the view
            this.cdr.detectChanges();
          } else {
            this.employeeService.getEmployeeInfoById(this.employeeId).subscribe(value => {
              this.employeeInfo = value?.replyMessage;
              this.supervisorName = value.extraInfo;
              this.getEmployeeProfilePicture();

              // Set gender and marital status for eligibility filtering
              this.gender = this.employeeInfo?.gender ?? null;
              this.maritalStatus = this.employeeInfo?.maritalStatus ?? null;
              this.applyLeaveEligibilityFilter();
            });
            this.alertService.showErrorAlert('No Data found');
            this.reportData = null;
            this.extraInfo = null;
          }
        },
        error => {
          // Handle error
        },
      );
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options = {weekday: 'long', day: 'numeric', month: 'short'};
    const day = this.getWeekday(dateString);
    const ordinalSuffix = this.getOrdinalSuffix(date.getDate());
    return `${ordinalSuffix}, ${day}`;
  }

  formateTime(dataSting: string): string {
    let time = '';
    if (dataSting) {
      const timeArray = dataSting.split(':');
      time = `${timeArray[0]}:${timeArray[1]}`;
    }

    return time;
  }

  getOrdinalSuffix(day: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const relevantDigits = (day < 30) ? day % 20 : day % 30;
    const suffix = (relevantDigits <= 3) ? suffixes[relevantDigits] : suffixes[0];
    return `${day}${suffix}`;
  }

  getWeekday(dateString: string): string {
    const date = new Date(dateString);
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekdayIndex = date.getDay();
    return weekdays[weekdayIndex];
  }

  getMonthNumber(monthName: string): number {
    const months = {
      'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
      'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12,
    };
    return months[monthName] || 0;
  }

  getLeaveSpend(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);
    this.apiService
      .get(this.serviceUrl + '/employee-leave-spend', params)
      .subscribe((res) => {
        this.leaveSpendData = {
          alternativeLeave: res.replyMessage?.alternativeLeave ?? 0,
          earnedLeave: res.replyMessage?.earnedLeave ?? 0,
          casualLeave: res.replyMessage?.casualLeave ?? 0,
          sickLeave: res.replyMessage?.sickLeave ?? 0,
          maternalLeave: res.replyMessage?.maternalLeave ?? 0,
          paternalLeave: res.replyMessage?.paternalLeave ?? 0,
          matrimonialLeave: res.replyMessage?.matrimonialLeave ?? 0,
          pilgrimageLeave: res.replyMessage?.pilgrimageLeave ?? 0,
        };
        // Update leave types with spent data
        this.updateLeaveTypesWithSpentData();


      });
  }

  getLeaveTypeBalanceByEmployeeId() {
    this.leaveService.getLeaveTypeBalanceByEmployeeId(this.employeeId).subscribe(
      (values) => {
        this.leaveTypesAndBalance = values
          .map(leave => {
            let displayBalance = leave.leaveBalance;
            // Special handling for pilgrimage leave balance display
            /*if ((leave.leaveType || '').toLowerCase() === 'pilgrimage') {
              // Show 15 when available (balance = 0), 0 when used (balance > 0)
              displayBalance = (leave.leaveBalance === 0 || leave.leaveBalance === null) ? 15 : 0;
            }*/
            return {
              ...leave,
              leaveBalance: displayBalance,
              leaveSpent: 0, // Initialize with 0, will be updated when spend data arrives
            };
          });
        // Apply eligibility filter after mapping
        this.applyLeaveEligibilityFilter();
        // If we already have spend data, update it
        if (Object.keys(this.leaveSpendData).length > 0) {
          this.updateLeaveTypesWithSpentData();
        }
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  getLeaveBalanceByEmployeeId() {
    this.leaveService.getLeaveBalanceByEmployeeId(this.employeeId).subscribe(
      (values) => {
        this.leaveInformation = values;
      },
      (error) => {
        this.alertService.showErrorAlert(error.error.replyMessage);
      },
    );
  }

  getLeaveHistory() {
    this.leaveService.getLeaveHistoryById(this.employeeId).subscribe(
      (res) => {
        this.leaveHistory = res.map(x => {
          let leaveType = '';
          this.leaveTypes.forEach(value => {
            if (value.id === x.leaveTypeId) {
              leaveType = value.leaveType;
            }
          });
          return {
            id: x.id,
            applicableFrom: x.applicableFrom,
            applicableTo: x.applicableTo,
            noOfDays: x.noOfDays,
            leaveType: leaveType || 'Unknown',
            remarks: x.remarks || '',
            status: x.status?.charAt(0).toUpperCase() + x.status?.slice(1) || '',
            showActions: false,
            isCancelled: x.isCancelled,
          };
        });
        this.calculateTotalApprovedLeaveDays();
      },
      (error) => {
        console.error('Error fetching leave history:', error);
        this.alertService.showErrorAlert('Failed to fetch leave history');
      },
    );
  }

  calculateTotalApprovedLeaveDays() {
    this.totalApprovedLeaveDays = this.leaveHistory
      .filter(leave => leave.status === 'Approved')
      .reduce((total, leave) => total + leave.noOfDays, 0);
  }

  updateLeaveTypesWithSpentData() {
    this.leaveTypesAndBalance = this.leaveTypesAndBalance.map(leave => {
      const spentKey = this.getSpentDataKey(leave.leaveType);
      const spent = this.leaveSpendData[spentKey] || 0;
      let displayBalance = leave.leaveBalance;


      // Special handling for pilgrimage leave balance display
      /*if ((leave.leaveType || '').toLowerCase() === 'pilgrimage') {
        // Show 15 when available (spent = 0), 0 when used (spent > 0)
        displayBalance = spent === 0 ? 15 : 0;
      }*/

      return {
        ...leave,
        leaveBalance: displayBalance,
        leaveSpent: spent,
      };

    });
    // Ensure filtered list stays in sync when spend data updates
    // Always apply matrimonial leave filtering based on spent amount
    this.applyLeaveEligibilityFilter();

    // Also apply eligibility filtering if employee info is available
    this.applyEligibilityIfReady();
  }
  private applyEligibilityIfReady() {
    const hasEmployeeInfo = this.gender !== null && this.maritalStatus !== null;
    const hasBalances = Array.isArray(this.leaveTypesAndBalance) && this.leaveTypesAndBalance.length > 0;

    if (hasEmployeeInfo && hasBalances) {
      this.applyLeaveTypeEligibilityFilter();
    } else {
      this.filteredLeaveTypesAndBalance = this.leaveTypesAndBalance ? [...this.leaveTypesAndBalance] : [];
    }
  }
  private getSpentDataKey(leaveType: string): string {
    const typeMap = {
      'Casual': 'casualLeave',
      'Sick': 'sickLeave',
      'Earned': 'earnedLeave',
      'Alternative': 'alternativeLeave',
      'Paternity': 'paternalLeave',
      'Matrimonial': 'matrimonialLeave',
      'Pilgrimage': 'pilgrimageLeave',
    };
    return typeMap[leaveType] || '';
  }

  getTotalAvailableLeaves(): number {
    return this.leaveTypesAndBalance
      .filter(leave => ['Casual', 'Sick'].includes(leave.leaveType))
      .reduce((total, leave) => total + (leave.leaveBalance || 0), 0);
  }

  // Backend handles all filtering based on gender and marital status
  // Frontend only needs to sort the results and handle pilgrimage visibility
  private applyLeaveTypeEligibilityFilter() {
    if (!this.leaveTypesAndBalance || this.leaveTypesAndBalance.length === 0) {
      this.filteredLeaveTypesAndBalance = [];
      return;
    }

    // Filter out "Without Pay" leave type and pilgrimage leave if it has been used (spent > 0)
    // Also filter out matrimonial leave if spent = 5
    const filtered = this.leaveTypesAndBalance.filter(lt => {
      const type = (lt.leaveType || '').toLowerCase();
      if (type === 'without pay') {
        return false; // Hide "Without Pay" leave type
      }
      /*if (type === 'pilgrimage') {
        const spent = Number(lt.leaveSpent) || 0;
        return spent === 0; // Only show if not used yet
      }*/
      if (type === 'matrimonial') {
        const spent = Number(lt.leaveSpent) || 0;
        return spent !== 5; // Hide if spent = 5
      }
      return true;
    });

    this.filteredLeaveTypesAndBalance = filtered;

  }

  closeRemarksModal() {
    this.isRemarksModalOpen = false;
    this.selectedRemarks = '';
  }

  updateAttendance(item: any) {
    // console.log(item);
    // const navigationExtras: NavigationExtras = {
    //   queryParams: item,
    // };
    this.attendanceRequest = JSON.stringify(item);
    if (this.auth.getRole() === 'EMPLOYEE') {
      if (item.employeeId === this.auth.getUser().id) {
        sessionStorage.setItem('updateAttendanceResponse', this.attendanceRequest);
        this.router.navigate(['/pages/attendance/update-attendance']);
      }
    } else {
      sessionStorage.setItem('updateAttendanceResponse', this.attendanceRequest);
      this.router.navigate(['/pages/attendance/update-attendance']);
    }
  }

  openRemarksModal(remarks: string) {
    this.selectedRemarks = remarks;
    this.isRemarksModalOpen = true;
  }

  getLeaveType() {
    this.apiService.get(this.serviceUrl + '/leave-type').subscribe(
      (res) => {
        this.leaveTypes = res;
      },
      (error) => {
        console.error('Error fetching leave types:', error);
      },
    );
  }

  getEmployeeProfilePicture() {
    const employeeId = this.employeeId;
    if (employeeId) {
      this.employeeService.getProfilePictureForProfile(employeeId, 'profile_picture').subscribe(value => {
        if (value.replyMessage.profilePicture) {
          this.employeeProfilePicture = value.replyMessage.profilePicture;
        } else {

          if (this.employeeInfo?.gender?.toLowerCase() === 'male') {
            this.imgPath = 'assets/images/avatar.png';
          } else {
            this.imgPath = 'assets/images/avatar-female.png';
          }
          this.employeeProfilePicture = this.imgPath;
        }
      }, error => {
        this.alertService.showSuccessAlertMessage('Error occurred while getting image');
      });
    }
  }


  onMonthChange(selectedMonth: number) {
    const date = new Date();
    date.setFullYear(this.year);
    date.setMonth(selectedMonth - 1);
    this.liveDate = date?.toISOString()?.split('T')[0];
    // this.fetchReportData();
  }

  downloadPageAsPDF(fileName: string) {
    // Cast Element to HTMLElement
    const element = document.querySelector('.container') as HTMLElement;

    if (!element) {
      this.alertService.showErrorAlert('Error generating PDF');
      return;
    }
    const padding = 10; // Define padding value
    // Create instance of html2canvas
    html2canvas(element, {
      onclone: (clonedDoc) => {
        // Find all elements with class 'needle' in the cloned document and hide them
        const needles = clonedDoc.querySelectorAll('.needle');
        needles.forEach(needle => {
          (needle as HTMLElement).style.display = 'none';
        });

        // Remove shadows and other unwanted styles from charts
        const charts = clonedDoc.querySelectorAll('.chart');
        charts.forEach(chart => {
          const element = chart as HTMLElement;
          element.style.boxShadow = 'none';
          element.style.border = 'none';
          element.style.background = 'transparent';
        });

        // Clean up any card shadows
        const cards = clonedDoc.querySelectorAll('.cardCustom');
        cards.forEach(card => {
          const element = card as HTMLElement;
          element.style.boxShadow = 'none';
          element.style.border = '10px solid #e0e0e0';
        });
        // Hide all download buttons
        const downloadButtons = clonedDoc.querySelectorAll('.downloadBtn');
        downloadButtons.forEach(button => {
          (button as HTMLElement).style.display = 'none';
        });
      },
    }).then(canvas => {
      // Few necessary setting options
      const imgWidth = 208 - 2 * padding; // Adjust width for padding
      const pageHeight = 295;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      let heightLeft = imgHeight;

      const contentDataURL = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      let position = padding; // Start position with padding

      // First page
      pdf.addImage(contentDataURL, 'PNG', padding, position, imgWidth, imgHeight); // Add padding to position
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight + padding; // Adjust position for padding
        pdf.addPage();
        pdf.addImage(contentDataURL, 'PNG', padding, position, imgWidth, imgHeight); // Add padding to position
        heightLeft -= pageHeight;
      }

      pdf.save(fileName);
    }).catch(error => {
      this.alertService.showErrorAlert('Error generating PDF');
      console.error('Error generating PDF:', error);
    });
  }

  generateYearOptions(): void {
    const startYear = 2024;
    const currentYear = new Date().getFullYear();
    this.yearOptions = [];
    for (let year = startYear; year <= currentYear; year++) {
      this.yearOptions.push(year);
    }
    this.year = currentYear; // Set default year to current year
  }

  private calculateTotalPresentHour() {
    if (!this.year || !this.month) {
      this.tpt = null;
      this.daysOfMonth = null;
      return;
    }

    // try {
    //   // Ensure month is numeric
    //   const monthNum = typeof this.month === 'string' ?
    //     this.getMonthNumber(this.month) :
    //     parseInt(this.month.toString(), 10);
    //
    //   // Create a new moment object for the first day of the month
    //   const first = moment(`${this.year}-${monthNum}-01`, 'YYYY-M-DD');
    //
    //   // Get the number of days in the month
    //   this.daysOfMonth = moment(`${monthNum} ${this.year}`, 'M YYYY').daysInMonth();
    //
    //   // Create a copy for the last day of the month
    //   const last = moment(first).add(this.daysOfMonth - 1, 'days');
    //
    //   // Count working days (excluding weekends)
    //   let workingDays = this.daysOfMonth;
    //   let currentDay = first.clone();
    //
    //   while (currentDay.isSameOrBefore(last)) {
    //     // Check if it's Friday (5) or Saturday (6)
    //     if (currentDay.day() === 5 || currentDay.day() === 6) {
    //       workingDays--;
    //     }
    //     currentDay.add(1, 'day');
    //   }
    //
    //   // Subtract holidays from working days
    //   this.daysOfMonth = workingDays - this.totalHoliday;
    //
    //   // Set hours per day based on month
    //   if (monthNum === 3) { // March (Ramadan)
    //     this.tpt = this.daysOfMonth * 7;
    //   } else {
    //     this.tpt = this.daysOfMonth * 9;
    //   }
    //
    //   // Force change detection
    //   this.cdr.detectChanges();
    // } catch (error) {
    //   console.error('Error calculating total present hour:', error);
    //   this.tpt = null;
    //   this.daysOfMonth = null;
    // Ensure month is zero-padded for moment.js
    const monthStr = this.month.toString().padStart(2, '0');

    // Create moment objects for first and last day of the month
    const first = moment(`${this.year}-${monthStr}-01`, 'YYYY-MM-DD');
    this.daysOfMonth = first.daysInMonth();
    const last = moment(first).endOf('month');

    // Count working days (excluding Friday and Saturday weekends)
    let workingDays = 0;
    const current = first.clone();

    while (current.isSameOrBefore(last, 'day')) {
      // moment.js: Sunday = 0, Monday = 1, ..., Friday = 5, Saturday = 6
      // Skip Friday (5) and Saturday (6) as weekends
      if (current.day() !== 5 && current.day() !== 6) {
        workingDays++;
      }
      current.add(1, 'day');
    }

    // Set the working days count
    this.daysOfMonth = workingDays;


    // this.daysOfMonth -= this.extraInfo?.totalHoliday;
  }

 
  getExpectedTotalHours(): number | null {
    return this.extraInfo?.expectedTotalHours ?? null;
  }

  getStyle(totalduration: string) {
    if (totalduration !== null) {
      const timeArray = totalduration?.split(':');
      const totalTime = this.getExpectedTotalHours();
      if (timeArray !== undefined && totalTime != null && totalTime > +timeArray[0]) {
        return 'text-red';
      } else if (timeArray !== undefined && totalTime != null && totalTime <= +timeArray[0]) {
        return 'text-green';
      }
    }
  }

  getHolidays(): Promise<void> {
    return new Promise((resolve) => {
      if (!this.year || !this.month) {
        resolve();
        return;
      }

      const startDate = moment(`${this.year}-${this.month}-01`, 'YYYY-MM-DD');
      const endDate = moment(startDate).endOf('month');

      this.holidayService.getHolidaysBetween(startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD'))
        .subscribe((data: any) => {
          this.totalHoliday = Array.isArray(data) ? data.length : 0;
          this.calculateTotalPresentHour();
          resolve();
        }, error => {
          console.error('Error fetching holidays:', error);
          this.totalHoliday = 0;
          this.calculateTotalPresentHour();
          resolve();
        });
    });
  }

  getAlternativeLeaveDetails(employeeId: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId);

    this.apiService.get(this.serviceUrl + '/alternative-leave-balance-details', params)
      .subscribe(
        (response) => {
          this.alternativeLeaveDetails = response;
        },
        (error) => {
          this.alertService.showErrorAlert('Error fetching alternative leave details');
          console.error(error);
        },
      );
  }

  openAlternativeDetailsModal() {
    const employeeId = this.employeeId;
    this.getAlternativeLeaveDetails(employeeId);
    this.isAlternativeModalOpen = true;
  }

  closeEarnedModal() {
    this.isEarnedModalOpen = false;
  }

  getTotalLeaveCount(): number {
    if (!this.earnedLeaveDetails || this.earnedLeaveDetails.length === 0) {
      return 0;
    }
    return this.earnedLeaveDetails.reduce((sum, detail) => sum + detail.leaveCount, 0);
  }

  openEarnedDetailsModal() {
    const employeeId = this.employeeId;
    this.getEarnedLeaveDetails(employeeId);
    this.isEarnedModalOpen = true;
  }

  closeAlternativeModal() {
    this.isAlternativeModalOpen = false;
  }

  getEarnedLeaveDetails(employeeId: number) {
    const params = new HttpParams()
      .set('employeeId', employeeId);

    this.apiService.get(this.serviceUrl + '/earned-leave-balance-details', params)
      .subscribe(
        (response) => {
          this.earnedLeaveDetails = response;
        },
        (error) => {
          this.alertService.showErrorAlert('Error fetching earned leave details');
          console.error(error);
        },
      );
  }

  applyLeaveEligibilityFilter() {
    // Backend handles all filtering based on gender and marital status
    // Frontend only needs to sort the results and handle pilgrimage visibility
    if (!this.leaveTypesAndBalance?.length) {
      this.filteredLeaveTypesAndBalance = [];
      return;
    }

    // Filter out "Without Pay" leave type and pilgrimage leave if it has been used (spent > 0)
    // Also filter out matrimonial leave if spent = 5
    const filtered = this.leaveTypesAndBalance.filter((leave) => {
      const type = (leave.leaveType || '').toLowerCase();
      if (type === 'without pay') {
        return false; // Hide "Without Pay" leave type
      }
      /*if (type === 'pilgrimage') {
        const spent = Number(leave.leaveSpent) || 0;
        return spent === 0; // Only show if not used yet
      }*/
      if (type === 'matrimonial') {
        const spent = Number(leave.leaveSpent) || 0;
        return spent !== 5; // Hide if spent = 5
      }
      return true;
    });

    this.filteredLeaveTypesAndBalance = filtered;
  }

  /**
   * Finds the leave type ID for "Without Pay" leave
   * @returns The ID of the "Without Pay" leave type, or null if not found
   */
  private getWithoutPayLeaveTypeId(): number | null {
    if (!this.leaveTypes || this.leaveTypes.length === 0) {
      return null;
    }
    const withoutPayType = this.leaveTypes.find(
      (lt) => (lt.leaveType || '').toLowerCase() === 'without pay',
    );
    return withoutPayType ? withoutPayType.id : null;
  }

  /**
   * Fetches Leave Without Pay (LWP) details for a specific employee using the backend REST APIs
   * Primary endpoint: GET /api/all-leave-application-by-date-empid
   * Fallback endpoint: GET /api/get-leave-history-report
   */
  getLWPDetails(employeeId: number) {
    const withoutPayLeaveTypeId = this.getWithoutPayLeaveTypeId();
    if (!withoutPayLeaveTypeId) {
      this.alertService.showErrorAlert('Unable to find Without Pay leave type');
      this.lwpLeaveDetails = [];
      return;
    }

    // Set date range to current year (January 1 to December 31)
    const currentYear = new Date().getFullYear();
    const fromDate = `${currentYear}-01-01`;
    const toDate = `${currentYear}-12-31`;

    // Prepare parameters for the API call
    const params = {
      employeeId: employeeId.toString(),
      fromDate: fromDate,
      toDate: toDate,
      leaveType: withoutPayLeaveTypeId.toString(),
      leaveStatusId: '0', // Optional - we want all statuses to show total requests
    };

    // Try primary endpoint first
    this.leaveService.getAllLeaveApplicationsByParam(params).subscribe(
      (response) => {
        // Extract leave applications from response
        const leaveApplications = response?.replyMessage || response || [];
        this.processLWPDetails(leaveApplications);
      },
      (error) => {
        // If primary endpoint fails (401, 500, etc.), try fallback endpoint
        console.warn('Primary API endpoint failed, trying fallback:', error);
        this.leaveService.getLeaveApplicationsReport(params).subscribe(
          (fallbackResponse) => {
            const leaveApplications = fallbackResponse?.replyMessage || fallbackResponse || [];
            this.processLWPDetails(leaveApplications);
          },
          (fallbackError) => {
            this.alertService.showErrorAlert(fallbackError.error.replyMessage);
            this.lwpLeaveDetails = [];
          },
        );
      },
    );
  }

  /**
   * Processes leave applications response to extract LWP details
   * Extracts: applicableFrom, applicableTo, noOfDays, status, remarks
   */
  private processLWPDetails(leaveApplications: any[]) {
    if (!Array.isArray(leaveApplications)) {
      this.lwpLeaveDetails = [];
      return;
    }

    // Extract and format LWP details
    this.lwpLeaveDetails = leaveApplications
      .filter(leave => {
        // Ensure we only include Without Pay leave type
        const leaveTypeId = leave.leaveTypeId || leave.leaveType;
        return leaveTypeId === this.getWithoutPayLeaveTypeId();
      })
      .map(leave => ({
        id: leave.id,
        applicableFrom: leave.applicableFrom || '',
        applicableTo: leave.applicableTo || '',
        noOfDays: leave.noOfDays || 0,
        status: leave.status ? (leave.status.charAt(0).toUpperCase() + leave.status.slice(1)) : '',
        remarks: leave.remarks || '',
      }))
      .sort((a, b) => {
        // Sort by applicableFrom date in descending order (newest first)
        const dateA = new Date(a.applicableFrom).getTime();
        const dateB = new Date(b.applicableFrom).getTime();
        return dateB - dateA;
      });
  }

  /**
   * Opens the Leave Without Pay details modal
   */
  openLWPDetailsModal() {
    // Ensure leave types are loaded
    if (!this.leaveTypes || this.leaveTypes.length === 0) {
      this.alertService.showErrorAlert('Please wait while leave types are being loaded');
      return;
    }

    if (!this.employeeId) {
      this.alertService.showErrorAlert('Employee ID is required');
      return;
    }

    this.getLWPDetails(this.employeeId);
    this.isLWPModalOpen = true;
  }

  /**
   * Closes the Leave Without Pay details modal
   */
  closeLWPModal() {
    this.isLWPModalOpen = false;
  }

  /**
   * Computes the total number of Leave Without Pay days
   * @returns Total LWP days across all records
   */
  getTotalLWPDays(): number {
    if (!this.lwpLeaveDetails || this.lwpLeaveDetails.length === 0) {
      return 0;
    }
    return this.lwpLeaveDetails.reduce((sum, detail) => sum + (detail.noOfDays || 0), 0);
  }

  /**
   * Gets the total number of Leave Without Pay requests
   * @returns Total number of LWP leave applications
   */
  getTotalLWPRequests(): number {
    return this.lwpLeaveDetails ? this.lwpLeaveDetails.length : 0;
  }

  /**
   * Gets the total number of approved Leave Without Pay days
   * @returns Total approved LWP days
   */
  getTotalApprovedLWPDays(): number {
    if (!this.lwpLeaveDetails || this.lwpLeaveDetails.length === 0) {
      return 0;
    }
    return this.lwpLeaveDetails
      .filter(leave => leave.status === 'Approved')
      .reduce((sum, detail) => sum + (detail.noOfDays || 0), 0);
  }
}
