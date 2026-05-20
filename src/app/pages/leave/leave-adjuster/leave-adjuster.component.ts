import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, of} from 'rxjs';
import {map} from 'rxjs/operators';
import {EmployeeNameWithId} from '../../../dto/api-response-dto/employee-name-with-id';
import {NbDateService} from '@nebular/theme';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {API_URLS} from '../../../constants/api-urls';
import {HttpParams} from '@angular/common/http';
import {FormControl, FormGroup} from '@angular/forms';
import {EditButtonComponent} from './edit-button/edit-button.component';
import {LeaveSharedService} from '../../../services/shared-services/leave-shared.service';
import {LocalDataSource} from 'ng2-smart-table';

@Component({
  selector: 'ngx-leave-adjuster',
  templateUrl: './leave-adjuster.component.html',
  styleUrls: ['./leave-adjuster.component.scss'],
})
export class LeaveAdjusterComponent implements OnInit {
  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService,
    private alertService: AlertService,
    private route: ActivatedRoute,
    private authService: AuthenticationService,
    private leaveShared: LeaveSharedService,
    private cdr: ChangeDetectorRef
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
    if (this.route.snapshot.paramMap.get('id')) {
      this.employeeID = this.route.snapshot.paramMap.get('id');
      this.employeeName = this.route.snapshot.paramMap.get('name');
    }
    this.leaveShared.employeeId$.subscribe((employeeId) => {
      this.getLeaveBalanceByEmployeeId(employeeId); // Fetch balance data
      this.loadLeaveDataIntoTable(); // Reload the table data
      this.getLeaveAdjust(employeeId);
    });
  }

  isVisible: boolean = false;
  isVisibleAdjust: boolean = false;

  serviceUrl: string;
  disableMonthlyReportButton: boolean = true;

  selectedName: string = '';
  disableUserName = false;

  filteredOptions: Observable<EmployeeNameWithId[]>;
  options: EmployeeNameWithId[];

  employeeName: string = '';
  employeeID: string = '';
  employeeId: string = '';
  userRole: string = '';

  leaveForm: FormGroup;
  selectedValue: string = '';

  isMale: boolean = true;
  casualLeave = 0;
  casualLeaveSpend = 0;
  gender: string;
  sickLeave = 0;
  sickLeaveSpend = 0;
  earnedLeave = 0;
  earnedLeaveSpend = 0;
  maternalLeave = 0;
  paternalLeave = 0;
  matrimonialLeave = 0;
  pilgrimageLeave = 0;
  maternalLeaveSpend = 0;
  paternalLeaveSpend = 0;
  matrimonialLeaveSpend = 0;
  pilgrimageLeaveSpend = 0;
  alternativeLeave = 0;
  alternativeLeaveSpend = 0;

  sickLeaveAdjust = 0;
  casualLeaveAdjust = 0;
  maternalLeaveAdjust = 0;
  paternalLeaveAdjust = 0;
  leaveWithoutPayAdjust = 0;
  matrimonialLeaveAdjust = 0;
  pilgrimageLeaveAdjust = 0;
  earnedLeaveAdjust = 0;
  alternativeLeaveAdjust = 0;
  createdBy = 0;
  modifiedBy = 0;
  createdAt = 0;
  modifiedAt = 0;

  leaveRecords: any[] = [];
  leaveBalanceAndSpend: LocalDataSource = new LocalDataSource();
  allLeaveAdjust: LocalDataSource = new LocalDataSource();

  loadLeaveDataIntoTable() {
    const data = [
      {
        casualLeave: `Balance: ${this.casualLeave ?? 0}<br>Spend: ${this.casualLeaveSpend ?? 0}`,
        sickLeave: `Balance: ${this.sickLeave ?? 0}<br>Spend: ${this.sickLeaveSpend ?? 0}`,
        earnedLeave: `Balance: ${this.earnedLeave ?? 0}<br>Spend: ${this.earnedLeaveSpend ?? 0}`,
        paternalLeave: `Balance: ${this.paternalLeave ?? 0}<br>Spend: ${this.paternalLeaveSpend ?? 0}`,
        maternalLeave: `Balance: ${this.maternalLeave ?? 0}<br>Spend: ${this.maternalLeaveSpend ?? 0}`,
        matrimonialLeave: `Balance: ${this.matrimonialLeave ?? 0}<br>Spend: ${this.matrimonialLeaveSpend ?? 0}`,
        pilgrimageLeave: `Balance: ${this.pilgrimageLeave ?? 0}<br>Spend: ${this.pilgrimageLeaveSpend ?? 0}`,
        alternativeLeave: `Balance: ${this.alternativeLeave ?? 0}<br>Spend: ${this.alternativeLeaveSpend ?? 0}`,
      },
    ];

    this.leaveBalanceAndSpend.load(data);
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      casualLeave: {
        title: 'Casual Leave',
        type: 'html',
        filter: false,
      },
      sickLeave: {
        title: 'Sick Leave',
        type: 'html',
        filter: false,
      },
      earnedLeave: {
        title: 'Earned Leave',
        type: 'html',
        filter: false,
      },
      paternalLeave: {
        title: 'Paternal Leave',
        type: 'html',
        filter: false,
      },
      maternalLeave: {
        title: 'Maternal Leave',
        type: 'html',
        filter: false,
      },
      matrimonialLeave: {
        title: 'Matrimonial Leave',
        type: 'html',
        filter: false,
      },
      pilgrimageLeave: {
        title: 'Pilgrimage Leave',
        type: 'html',
        filter: false,
      },
      alternativeLeave: {
        title: 'Alternative Leave',
        type: 'html',
        filter: false,
      },
      actions: {
        title: 'Actions',
        type: 'custom',
        filter: false,
        sort: false,
        renderComponent: EditButtonComponent,
      },
    },
    attr: {
      class: 'smart-table text-justify text-center',
    },
  };

  ngOnInit(): void {
    this.leaveForm = new FormGroup({
      employeeName: new FormControl(''),
    });

    if (this.authService.getRole() === 'EMPLOYEE') {
      this.employeeId = this.authService.userInfo.id;
      this.getEmployeeNamesForTeamLead(this.authService.userInfo.username);
    } else {
      this.getEmployeeNames();
    }
  }

  onChange() {
    // Trigger filtering when the input changes
    this.filteredOptions = this.getFilteredOptions(
      this.leaveForm.get('employeeName')?.value
    );
  }

  onSelectionChange($event) {
    // Update filtered options based on the selected value
    this.filteredOptions = this.getFilteredOptions($event);
  }

  getFilteredOptions(value: string): Observable<EmployeeNameWithId[]> {
    if (!value || value === '') {
      this.disableMonthlyReportButton = true;
    }
    return of(value).pipe(map((filterString) => this.filter(filterString)));
  }

  private filter(value: string): EmployeeNameWithId[] {
    const filterValue = value ? value.toLowerCase() : '';
    const result: EmployeeNameWithId[] = [];
    if (this.options) {
      this.options.forEach((option) => {
        if (option.name && option.name.toLowerCase().includes(filterValue)) {
          result.push(option);
        }
      });
    }
    return result;
  }

  getEmployeeNamesForTeamLead(userName: string) {
    const params = new HttpParams().set('userName', userName);
    this.apiService
      .get(
        this.serviceUrl + '/' + API_URLS.TEAMLEAD.EMPLOYEE_NAME_WITH_ID,
        params
      )
      .subscribe(
        (res) => {
          if (res.success) {
            this.options = res.replyMessage;
            this.filteredOptions = of(this.options);
          }
        },
        (error) => {
          this.alertService.showErrorAlert(
            'Get employee name with ID',
            'Unable to fetch data'
          );
        }
      );
  }

  getEmployeeNames() {
    this.apiService
      .get(this.serviceUrl + API_URLS.ATTENDANCE.EMPLOYEE_NAME_WITH_ID)
      .subscribe(
        (res) => {
          if (res.success) {
            this.options = res.replyMessage;
            // console.log(this.options);
            this.filteredOptions = of(this.options);
          }
        },
        (error) => {
          this.alertService.showErrorAlert(
            'Get employee name with ID',
            'Unable to fetch data'
          );
        }
      );
  }

  storeNameAndID(option: EmployeeNameWithId) {
    this.employeeName = option.name;
    this.employeeID = option.id.toString();
  }

  isApplyDisabled() {
    if (
      this.selectedValue === null ||
      this.selectedValue === undefined ||
      this.selectedValue.trim() === ''
    ) {
      return true;
    }
    return false;
  }

  applySearchConfig() {
    if (this.employeeID) {
      this.leaveBalanceAndSpend.load([]);
      this.allLeaveAdjust.load([]);
      this.getLeaveBalanceByEmployeeId(this.employeeID);
      this.getLeaveSpend(this.employeeID);

      this.getLeaveAdjust(this.employeeID);
      sessionStorage.setItem('employeeID', this.employeeID.toString());

      setTimeout(() => {
        this.loadLeaveDataIntoTable();
        this.isVisible = true;
        this.isVisibleAdjust = true;
      }, 200);
    }
  }

  onResetButtonClick() {
    this.selectedValue = '';
    this.employeeID = '';
    this.isVisible = false;
    this.isVisibleAdjust = false;

    this.leaveBalanceAndSpend.load([]);
    this.allLeaveAdjust.load([]);
    sessionStorage.removeItem('employeeID');
    this.isApplyDisabled();

    // Manually trigger change detection
    this.cdr.detectChanges();
  }

  //Get Leave Balance
  getLeaveBalanceByEmployeeId(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);

    this.apiService
      .get(this.serviceUrl + '/leave-balance-by-emp-id', params)
      .subscribe(
        (res) => {
          if (res) {
            this.casualLeave = res.casualLeave;
            this.sickLeave = res.sickLeave;
            this.earnedLeave = res.earnedLeave;
            this.maternalLeave = res.maternalLeave;
            this.paternalLeave = res.paternalLeave;
            this.matrimonialLeave = res.matrimonialLeave;
            this.pilgrimageLeave = res.pilgrimageLeave;
            this.alternativeLeave = res.alternativeLeave;
            this.gender = res.gender;
            this.isMale = res.gender === 'Male';
          } else {
            console.error('No leave balance data found');
          }
          this.loadLeaveDataIntoTable();
        },
        (error) => {
          console.log(error);
        }
      );
  }

  //Get Leaves Spend
  getLeaveSpend(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);
    this.apiService
      .get(this.serviceUrl + '/employee-leave-spend', params)
      .subscribe((res) => {
        this.alternativeLeaveSpend =
          res.replyMessage?.alternativeLeave == null
            ? 0
            : res.replyMessage?.alternativeLeave;
        this.earnedLeaveSpend =
          res.replyMessage?.earnedLeave == null
            ? 0
            : res.replyMessage?.earnedLeave;
        this.casualLeaveSpend =
          res.replyMessage?.casualLeave == null
            ? 0
            : res.replyMessage?.casualLeave;
        this.sickLeaveSpend =
          res.replyMessage?.sickLeave == null ? 0 : res.replyMessage?.sickLeave;
        this.maternalLeaveSpend =
          res.replyMessage?.maternalLeave == null
            ? 0
            : res.replyMessage?.maternalLeave;
        this.paternalLeaveSpend =
          res.replyMessage?.paternalLeave == null
            ? 0
            : res.replyMessage?.paternalLeave;
        this.matrimonialLeaveSpend =
          res.replyMessage?.matrimonialLeave == null
            ? 0
            : res.replyMessage?.matrimonialLeave;
        this.pilgrimageLeaveSpend =
          res.replyMessage?.pilgrimageLeave == null
            ? 0
            : res.replyMessage?.pilgrimageLeave;
      });
  }

  // Adjusted Table
  settingsAdjust = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      created_at: {
        title: 'Date',
        type: 'string',
        filter: false,
        sort: false,
      },
      casual_leave_adjust: {
        title: 'Casual Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      earned_leave_adjust: {
        title: 'Earned Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      // leave_without_pay_adjust: {
      //   title: 'Leave Without Pay Adjust',
      //   type: 'string',
      //   filter: false,
      //   sort: false,
      // },
      maternal_leave_adjust: {
        title: 'Maternal Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      matrimonial_leave_adjust: {
        title: 'Matrimonial Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      pilgrimage_leave_adjust: {
        title: 'Pilgrimage Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      paternal_leave_adjust: {
        title: 'Paternal Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      sick_leave_adjust: {
        title: 'Sick Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      alternative_leave_adjust: {
        title: 'Alternative Leave',
        type: 'string',
        filter: false,
        sort: false,
      },
      created_by: {
        title: 'Updated By',
        type: 'string',
        filter: false,
        sort: false,
      },
      // modified_at: {
      //   title: 'Modified At',
      //   type: 'string',
      //   filter: false,
      //   sort: false,
      // },
      // modified_by: {
      //   title: 'Modified By',
      //   type: 'string',
      //   filter: false,
      //   sort: false,
      // },
    },
    pager: {
      perPage: 5,
    },
    attr: {
      class: 'smart-table text-justify text-center',
    },
  };

  getLeaveAdjust(employeeId: string) {
    const params = new HttpParams().set('employeeId', employeeId);
    this.apiService
      .get(this.serviceUrl + '/employee-leave-adjustment', params)
      .subscribe(
        (res) => {
          if (Array.isArray(res) && res.length > 0) {
            const tableData = res.map((leaveAdjust) => {
              const leaveLog = leaveAdjust.leaveBalanceAdjustLog || {};
              return {
                alternative_leave_adjust: leaveLog.alternativeLeaveAdjust || 0,
                earned_leave_adjust: leaveLog.earnedLeaveAdjust || 0,
                casual_leave_adjust: leaveLog.casualLeaveAdjust || 0,
                sick_leave_adjust: leaveLog.sickLeaveAdjust || 0,
                maternal_leave_adjust: leaveLog.maternalLeaveAdjust || 0,
                paternal_leave_adjust: leaveLog.paternalLeaveAdjust || 0,
                matrimonial_leave_adjust: leaveLog.matrimonialLeaveAdjust || 0,
                pilgrimage_leave_adjust: leaveLog.pilgrimageLeaveAdjust || 0,
                leave_without_pay_adjust: leaveLog.leaveWithoutPayAdjust || 0,
                created_by: leaveAdjust.createdByName,
                created_at: this.formatDate(leaveLog.createdAt),
              };
            });
            this.allLeaveAdjust.load(tableData);
          } else {
          }
        },
        (error) => {
          this.alertService.showErrorAlert(error);
        });
  }

  //To format the date
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
}
