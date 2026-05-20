import {Component, OnInit} from '@angular/core';

import {MENU_ITEMS, MENU_ITEMS_FOR_ONLOAD} from './pages-menu';
import {AuthenticationService} from '../authentication/authentication.service';
import {NbMenuItem} from '@nebular/theme';
import {ApiService} from '../services/shared-services/api.service';
import {API_URLS} from '../constants/api-urls';
import {ApiUrlService} from '../services/shared-services/api-url.service';
import {HttpParams} from '@angular/common/http';
import {EmployeeService} from '../services/module-based-services/employee.service';
import {NbMenuBadgeConfig} from '@nebular/theme/components/menu/menu.service';
import {EmployeeRequestService} from '../services/module-based-services/employee-request.service';
import {LeaveCountService} from '../services/shared-services/leave-count.service';
import {AttendanceCountService} from '../services/shared-services/attendance-count.service';
import {SelfServiceService} from '../services/module-based-services/self-service.service';
import {RequisitionService} from '../services/module-based-services/requisition.service';
import {EvaluationService} from '../services/module-based-services/evaluation.service';

const ADMIN_ROLES = ['ADMIN', 'HR', 'SUPER_ADMIN'] as const;

@Component({
  selector: 'ngx-pages',
  styleUrls: ['pages.component.scss'],
  template: `
    <ngx-one-column-layout>
      <nb-menu style="overflow: auto" [items]="menu"></nb-menu>
      <router-outlet></router-outlet>
    </ngx-one-column-layout>
  `,
})
export class PagesComponent implements OnInit {
  serviceUrl: string;
  menu: NbMenuItem[] = MENU_ITEMS_FOR_ONLOAD;
  userId: any = null;
  userRole: string = '';
  department: string = '';
  isAdministration: boolean;

  ngOnInit(): void {
  }

  requestCount: any;
  leaveRequestCount: any;
  countEmployeeChangeRequest: any = 0;
  pendingResignationApplications: any = 0;
  pendingApplications: any = 0;
  totalApplications: any = 0;
  canAccessPerformanceManagement: boolean = false;
  hasActiveCycle: boolean = false;
  isSupervisor: boolean = false;

  getEmployeeChangeRequest() {
    if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
      this.employeeService.getEmployeeChangeRequestCount().subscribe(
        (x) => {
          this.countEmployeeChangeRequest = x.replyMessage;
        },
        (error) => {
        },
      );
    }
  }

  getIsDepartmentHod() {
    this.employeeService.getIsDepartmentHod(this.userId.id, 'Administration').subscribe(
      (x) => {
        this.isAdministration = x.replyMessage;
      },
      (error) => {
      },
    );
  }

  getRequestCount() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    this.apiService.get(this.serviceUrl + API_URLS.ATTENDANCE.ATTENDANCE_REQUEST_COUNT, params).subscribe(
      (res) => {
        this.requestCount = res;
        this.attendanceCountService.updateAttendanceCount(res);
      });
  }

  getLeaveRequestCount() {
    const params = new HttpParams()
      .set('employeeId', this.userId.id);
    this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_LEAVE_APPLICATION_COUNT, params).subscribe(
      (res) => {
        this.leaveRequestCount = res;
        this.leaveCountService.updateLeaveCount(res);
      });
  }

  getApplicationCount() {
    const url = `${this.serviceUrl}${API_URLS.SELF_SERVICE.SELF_SERVICE_APPLICATION_COUNT}`;
    this.apiService.get(url).subscribe((response: any) => {
      this.pendingResignationApplications = response?.replyMessage?.pendingResignationApplications;
      this.pendingApplications = response?.replyMessage?.pendingApplications;
      this.totalApplications = response?.replyMessage?.totalApplications;
    });
  }

  checkRequisitionAccess() {

    this.requisitionService.list().subscribe({
      next: (response: any) => {
        const data = response?.replyMessage || response;

        if (data.isHR || data.isHOD || data.isLineManager) {

          this.addRequisitionToMenu();
        }
      },
      error: (err) => {

      },
    });
  }

  addRequisitionToMenu() {
    const addToSelfService = (menuItem: NbMenuItem) => {
      if (menuItem.title === 'Self-Service' && menuItem.children) {
        const hasRequisition = menuItem.children.some(child => child.title === 'Requisition');
        if (!hasRequisition) {
          menuItem.children.push(
            {
              title: 'Requisition',
              link: '/pages/self-service/requisition/list',
              icon: 'arrow-right',
            },
          );
        }
      }
      if (menuItem.children) {
        menuItem.children.forEach(child => addToSelfService(child));
      }
    };
    this.menu.forEach(item => addToSelfService(item));
  }

  constructor(private authService: AuthenticationService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private employeeService: EmployeeService,
              private selfService: SelfServiceService,
              private employeeRequestService: EmployeeRequestService,
              private leaveCountService: LeaveCountService,
              private attendanceCountService: AttendanceCountService,
              private requisitionService: RequisitionService,
              private evaluationService: EvaluationService,
  ) {

    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = this.authService.getRole();
    this.userId = authService.getUser();
    this.getEmployeeChangeRequest();
    this.getIsDepartmentHod();
    this.getRequestCount();
    this.getLeaveRequestCount();
    this.getEmployeeProfileDetails();
    this.getApplicationCount();
    setTimeout(() => {
      const userRole = this.authService.getRole();
      // Check performance management access for employees
      if (userRole === 'EMPLOYEE' || (!ADMIN_ROLES.includes(userRole as any))) {
        this.checkPerformanceManagementAccess();
      }

      if (userRole === 'EMPLOYEE') {
        // Create the attendance menu item based on department
        // const attendanceMenuItem = this.department === 'Synesis Health & Wasa, UPHL' ?
        //   {
        //     title: 'Call Center Attendance',
        //     link: '/pages/call-center-attendance',
        //     icon: 'calendar-outline',
        //   } : {};
        if (this.department === 'Synesis Health & Wasa, UPHL') {
          this.menu = [
            {
              title: 'Dashboard',
              icon: 'home-outline',
              link: '/pages/dashboard/home',
              home: true,
            },
            {
              title: 'Organizational Directives',
              icon: 'star-outline',
              link: '/pages/policy',
            },
            {
              title: 'Attendance & Leave',
              badge: this.getBadgeConfig(this.leaveRequestCount + this.requestCount),
              icon: 'calendar-outline',
              link: '/pages/attendance-leave/information',
            },
            {
              title: 'Attendance Job Card',
              icon: 'calendar-outline',
              children: [
                ...(this.userId?.id === 4 ? [{
                  title: 'Attendance Job Card',
                  link: '/pages/attendance',
                  icon: 'arrow-right',
                }] : []),
                {
                  title: 'Call Center',
                  icon: 'arrow-right',
                  children: [
                    {
                      title: 'SB',
                      link: '/pages/call-center-attendance',
                      icon: 'arrow-right',
                    },
                    // {
                    //   title: 'Land',
                    //   link: '/pages/call-center-attendance-land',
                    //   icon: 'arrow-right',
                    // },
                    // {
                    //   title: 'DIP',
                    //   link: '/pages/call-center-attendance-dip',
                    //   icon: 'arrow-right',
                    // },
                  ],
                },
              ],
            },
            {
              title: 'Personal info',
              icon: 'people-outline',
              link: '/pages/employees/employee-info-request',
            },
            {
              title: 'Self-Service',
              icon: 'file-text-outline',
              children: [
                {
                  title: 'Applications List',
                  badge: this.getBadgeConfig(this.pendingApplications),
                  link: '/pages/self-service/list',
                  icon: 'arrow-right',
                },
                {
                  title: 'New Application',
                  link: '/pages/self-service/save',
                  icon: 'arrow-right',
                },
                {
                  title: 'Referral',
                  link: '/pages/self-service/referral/list',
                  icon: 'arrow-right',
                },
                /*{
                  title: 'Resignation',
                  badge: this.getBadgeConfig(this.pendingResignationApplications),
                  link: '/pages/self-service/resignation',
                  icon: 'arrow-right',
                },*/
              ],
            },
            // {
            //   title: 'Call Center Attendance',
            //   link: '/pages/call-center-attendance',
            //   icon: 'calendar-outline',
            // },
            {
              title: 'Holiday Calendar',
              icon: 'calendar-outline',
              link: '/pages/holiday-calendar',
            },
            {
              title: 'Notice Board',
              icon: 'browser',
              link: '/pages/notice-board',
            },
            {
              title: 'Reporting',
              icon: 'layers-outline',
              link: '/pages/reporting',
              children: [
                {
                  title: 'Daily Report',
                  link: '/pages/reporting/daily-attendance',
                  icon: 'arrow-right',
                }, {
                  title: 'Weekly Report',
                  link: '/pages/reporting/weekly-attendance',
                  icon: 'arrow-right',
                },
                {
                  title: 'Monthly Report',
                  link: '/pages/reporting/monthly-attendance',
                  icon: 'arrow-right',
                },
                {
                  title: 'SB Call Center Report',
                  link: '/pages/reporting/month-attendance-call-center',
                  icon: 'arrow-right',
                },
                // {
                //   title: 'Earned Leave Calculator',
                //   link: '/pages/reporting/earned-leave-calculator',
                //   icon: 'arrow-right',
                // },
              ],
            },
          ];
        } else if (this.isAdministration) {
          this.menu = [
            {
              title: 'Dashboard',
              icon: 'home-outline',
              link: '/pages/dashboard/home',
              home: true,
            },
            {
              title: 'Organizational Directives',
              icon: 'star-outline',
              link: '/pages/policy',
            },
            {
              title: 'Attendance & Leave',
              badge: this.getBadgeConfig(this.leaveRequestCount + this.requestCount),
              icon: 'calendar-outline',
              link: '/pages/attendance-leave/information',
            },
            {
              title: 'Personal info',
              icon: 'people-outline',
              link: '/pages/employees/employee-info-request',
            },
            {
              title: 'Self-Service',
              icon: 'file-text-outline',
              children: [
                {
                  title: 'Applications List',
                  badge: this.getBadgeConfig(this.pendingApplications),
                  link: '/pages/self-service/list',
                  icon: 'arrow-right',
                },
                {
                  title: 'New Application',
                  link: '/pages/self-service/save',
                  icon: 'arrow-right',
                },
                {
                  title: 'Referral',
                  link: '/pages/self-service/referral/list',
                  icon: 'arrow-right',
                },
                /*{
                  title: 'Resignation',
                  badge: this.getBadgeConfig(this.pendingResignationApplications),
                  link: '/pages/self-service/resignation',
                  icon: 'arrow-right',
                },*/
              ],
            },
            {
              title: 'Holiday Calendar',
              icon: 'calendar-outline',
              link: '/pages/holiday-calendar',
            },
            {
              title: 'Notice Board',
              icon: 'browser',
              link: '/pages/notice-board',
            },
            {
              title: 'Reporting',
              icon: 'layers-outline',
              link: '/pages/reporting',
              children: [
                {
                  title: 'Daily Report',
                  link: '/pages/reporting/daily-attendance',
                  icon: 'arrow-right',
                }, {
                  title: 'Weekly Report',
                  link: '/pages/reporting/weekly-attendance',
                  icon: 'arrow-right',
                },
                {
                  title: 'Monthly Report',
                  link: '/pages/reporting/monthly-attendance',
                  icon: 'arrow-right',
                },
                // {
                //   title: 'Earned Leave Calculator',
                //   link: '/pages/reporting/earned-leave-calculator',
                //   icon: 'arrow-right',
                // },
              ],
            },
            {
              title: 'Blood Bank',
              icon: 'droplet-outline',
              link: '/pages/blood-info',
            },
          ];
        } else {
          this.menu = [
            {
              title: 'Dashboard',
              icon: 'home-outline',
              link: '/pages/dashboard/home',
              home: true,
            },
            {
              title: 'Organizational Directives',
              icon: 'star-outline',
              link: '/pages/policy',
            },
            {
              title: 'Attendance & Leave',
              badge: this.getBadgeConfig(this.leaveRequestCount + this.requestCount),
              icon: 'calendar-outline',
              link: '/pages/attendance-leave/information',
            },
            {
              title: 'Personal info',
              icon: 'people-outline',
              link: '/pages/employees/employee-info-request',
            },
            {
              title: 'Self-Service',
              icon: 'file-text-outline',
              children: [
                {
                  title: 'Applications List',
                  badge: this.getBadgeConfig(this.pendingApplications),
                  link: '/pages/self-service/list',
                  icon: 'arrow-right',
                },
                {
                  title: 'New Application',
                  link: '/pages/self-service/save',
                  icon: 'arrow-right',
                },
                {
                  title: 'Referral',
                  link: '/pages/self-service/referral/list',
                  icon: 'arrow-right',
                },
                /*{
                  title: 'Resignation',
                  badge: this.getBadgeConfig(this.pendingResignationApplications),
                  link: '/pages/self-service/resignation',
                  icon: 'arrow-right',
                },*/
              ],
            },
            {
              title: 'Holiday Calendar',
              icon: 'calendar-outline',
              link: '/pages/holiday-calendar',
            },
            {
              title: 'Notice Board',
              icon: 'browser',
              link: '/pages/notice-board',
            },
            {
              title: 'Reporting',
              icon: 'layers-outline',
              link: '/pages/reporting',
              children: [
                {
                  title: 'Daily Report',
                  link: '/pages/reporting/daily-attendance',
                  icon: 'arrow-right',
                }, {
                  title: 'Weekly Report',
                  link: '/pages/reporting/weekly-attendance',
                  icon: 'arrow-right',
                },
                {
                  title: 'Monthly Report',
                  link: '/pages/reporting/monthly-attendance',
                  icon: 'arrow-right',
                },
                // {
                //   title: 'Earned Leave Calculator',
                //   link: '/pages/reporting/earned-leave-calculator',
                //   icon: 'arrow-right',
                // },
              ],
            },
          ];
        }
        // if (this.leaveRequestCount === 0 && this.requestCount === 0) {
        //   this.menu = MENU_ITEMS_FOR_EMPLOYEE;
        //   // Update attendance menu item in MENU_ITEMS_FOR_EMPLOYEE
        //   const attendanceIndex = this.menu.findIndex(item => item.title === 'Attendance');
        //   if (attendanceIndex !== -1) {
        //     this.menu[attendanceIndex] = attendanceMenuItem;
        //   }
        // } else if (this.leaveRequestCount === 0) {
        //   this.menu = [
        //     {
        //       title: 'Dashboard',
        //       icon: 'home-outline',
        //       link: '/pages/dashboard/home',
        //       home: true,
        //     },
        //     {
        //       title: 'Organizational Directives',
        //       icon: 'star-outline',
        //       link: '/pages/policy',
        //     },
        //     {
        //       title: 'Attendance & Leave',
        //       icon: 'calendar-outline',
        //       link: '/pages/attendance-leave/information',
        //     },
        //     // {
        //     //   title: 'Attendance Request',
        //     //   badge: this.getBadgeConfig(this.requestCount),
        //     //   icon: 'file-add-outline',
        //     //   link: '/pages/attendance/request',
        //     // },
        //     {
        //       title: 'Personal info',
        //       icon: 'people-outline',
        //       link: '/pages/employees/employee-info-request',
        //     },
        //     attendanceMenuItem, // Use the conditional attendance menu item
        //     {
        //       title: 'Holiday Calendar',
        //       icon: 'calendar-outline',
        //       link: '/pages/holiday-calendar',
        //     },
        //     // {
        //     //   title: 'Leave',
        //     //   icon: 'layout-outline',
        //     //   badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //   children: [
        //     //     {
        //     //       title: 'Leave Requests',
        //     //       badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //       link: '/pages/leave/requests',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Leave History',
        //     //       link: '/pages/leave/application-history',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Apply for Leave',
        //     //       link: '/pages/leave/application',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //   ],
        //     // },
        //     {
        //       title: 'Notice Board',
        //       icon: 'browser',
        //       link: '/pages/notice-board',
        //     },
        //     {
        //       title: 'Reporting',
        //       icon: 'layers-outline',
        //       link: '/pages/reporting',
        //       children: [
        //         {
        //           title: 'Daily Report',
        //           link: '/pages/reporting/daily-attendance',
        //           icon: 'arrow-right',
        //         }, {
        //           title: 'Weekly Report',
        //           link: '/pages/reporting/weekly-attendance',
        //           icon: 'arrow-right',
        //         },
        //         {
        //           title: 'Monthly Report',
        //           link: '/pages/reporting/monthly-attendance',
        //           icon: 'arrow-right',
        //         },
        //       ],
        //     },
        //   ];
        // } else if (this.requestCount === 0) {
        //   this.menu = [
        //     {
        //       title: 'Dashboard',
        //       icon: 'home-outline',
        //       link: '/pages/dashboard/home',
        //       home: true,
        //     },
        //     {
        //       title: 'Organizational Directives',
        //       icon: 'star-outline',
        //       link: '/pages/policy',
        //     },
        //     {
        //       title: 'Attendance & Leave',
        //       icon: 'calendar-outline',
        //       link: '/pages/attendance-leave/information',
        //     },
        //     // {
        //     //   title: 'Attendance Request',
        //     //   icon: 'file-add-outline',
        //     //   link: '/pages/attendance/request',
        //     // },
        //     {
        //       title: 'Personal info',
        //       icon: 'people-outline',
        //       link: '/pages/employees/employee-info-request',
        //     },
        //     attendanceMenuItem, // Use the conditional attendance menu item
        //     {
        //       title: 'Holiday Calendar',
        //       icon: 'calendar-outline',
        //       link: '/pages/holiday-calendar',
        //     },
        //     // {
        //     //   title: 'Leave',
        //     //   icon: 'layout-outline',
        //     //   badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //   children: [
        //     //     {
        //     //       title: 'Leave Requests',
        //     //       badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //       link: '/pages/leave/requests',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Leave History',
        //     //       link: '/pages/leave/application-history',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Apply for Leave',
        //     //       link: '/pages/leave/application',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //   ],
        //     // },
        //     {
        //       title: 'Notice Board',
        //       icon: 'browser',
        //       link: '/pages/notice-board',
        //     },
        //     {
        //       title: 'Reporting',
        //       icon: 'layers-outline',
        //       link: '/pages/reporting',
        //       children: [
        //         {
        //           title: 'Daily Report',
        //           link: '/pages/reporting/daily-attendance',
        //           icon: 'arrow-right',
        //         }, {
        //           title: 'Weekly Report',
        //           link: '/pages/reporting/weekly-attendance',
        //           icon: 'arrow-right',
        //         },
        //         {
        //           title: 'Monthly Report',
        //           link: '/pages/reporting/monthly-attendance',
        //           icon: 'arrow-right',
        //         },
        //       ],
        //     },
        //   ];
        // } else {
        //   this.menu = [
        //     {
        //       title: 'Dashboard',
        //       icon: 'home-outline',
        //       link: '/pages/dashboard/home',
        //       home: true,
        //     },
        //     {
        //       title: 'Organizational Directives',
        //       icon: 'star-outline',
        //       link: '/pages/policy',
        //     },
        //     {
        //       title: 'Attendance & Leave',
        //       icon: 'calendar-outline',
        //       link: '/pages/attendance-leave/information',
        //     },
        //     // {
        //     //   title: 'Attendance Request',
        //     //   badge: this.getBadgeConfig(this.requestCount),
        //     //   icon: 'file-add-outline',
        //     //   link: '/pages/attendance/request',
        //     // },
        //     {
        //       title: 'Personal info',
        //       icon: 'people-outline',
        //       link: '/pages/employees/employee-info-request',
        //     },
        //     attendanceMenuItem, // Use the conditional attendance menu item
        //     {
        //       title: 'Holiday Calendar',
        //       icon: 'calendar-outline',
        //       link: '/pages/holiday-calendar',
        //     },
        //     // {
        //     //   title: 'Leave',
        //     //   icon: 'layout-outline',
        //     //   badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //   children: [
        //     //     {
        //     //       title: 'Leave Requests',
        //     //       badge: this.getBadgeConfig(this.leaveRequestCount),
        //     //       link: '/pages/leave/requests',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Leave History',
        //     //       link: '/pages/leave/application-history',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //     {
        //     //       title: 'Apply for Leave',
        //     //       link: '/pages/leave/application',
        //     //       icon: 'arrow-right',
        //     //     },
        //     //   ],
        //     // },
        //     {
        //       title: 'Notice Board',
        //       icon: 'browser',
        //       link: '/pages/notice-board',
        //     },
        //     {
        //       title: 'Reporting',
        //       icon: 'layers-outline',
        //       link: '/pages/reporting',
        //       children: [
        //         {
        //           title: 'Daily Report',
        //           link: '/pages/reporting/daily-attendance',
        //           icon: 'arrow-right',
        //         }, {
        //           title: 'Weekly Report',
        //           link: '/pages/reporting/weekly-attendance',
        //           icon: 'arrow-right',
        //         },
        //         {
        //           title: 'Monthly Report',
        //           link: '/pages/reporting/monthly-attendance',
        //           icon: 'arrow-right',
        //         },
        //       ],
        //     },
        //   ];
        // }
      } else if (ADMIN_ROLES.includes(userRole as any)) {
        this.menu = [
          {
            title: 'Dashboard',
            icon: 'home-outline',
            link: '/pages/dashboard/home',
            home: true,
          },
          {
            title: 'Organizational Directives',
            icon: 'star-outline',
            link: '/pages/policy',
          },
          {
            title: 'Attendance & Leave',
            badge: this.getBadgeConfig(this.leaveRequestCount + this.requestCount),
            icon: 'calendar-outline',
            link: '/pages/attendance-leave/information',
          },
          // {
          //   title: 'Call Center Attendance',
          //   link: '/pages/call-center-attendance',
          //   icon: 'calendar-outline',
          // },
          {
            title: 'Attendance Job Card',
            icon: 'calendar-outline',
            children: [
              ...(this.userId?.id === 4 ? [{
                title: 'Attendance Job Card',
                link: '/pages/attendance',
                icon: 'arrow-right',
              }] : []),
              {
                title: 'Call Center',
                icon: 'arrow-right',
                children: [
                  {
                    title: 'SB',
                    link: '/pages/call-center-attendance',
                    icon: 'arrow-right',
                  },
                  {
                    title: 'Land',
                    link: '/pages/call-center-attendance-land',
                    icon: 'arrow-right',
                  },
                  {
                    title: 'DIP',
                    link: '/pages/call-center-attendance-dip',
                    icon: 'arrow-right',
                  },
                ],
              },
            ],
          },
          // {
          //   title: 'Attendance Request',
          //   badge: this.getBadgeConfig(this.requestCount),
          //   icon: 'file-add-outline',
          //   link: '/pages/attendance/request',
          // },
          {
            title: 'Departments',
            icon: 'layers-outline',
            link: '/pages/departments',
            children: [
              {
                title: 'List of Departments',
                link: '/pages/departments',
                icon: 'arrow-right',
              },
              {
                title: 'Organogram',
                link: '/pages/organogram',
                icon: 'arrow-right',
              }],
          },
          {
            title: 'Reporting',
            icon: 'layers-outline',
            link: '/pages/reporting',
            children: [
              {
                title: 'Daily Report',
                link: '/pages/reporting/daily-attendance',
                icon: 'arrow-right',
              },
              {
                title: 'Weekly Report',
                link: '/pages/reporting/weekly-attendance',
                icon: 'arrow-right',
              },
              {
                title: 'Monthly Report',
                link: '/pages/reporting/monthly-attendance',
                icon: 'arrow-right',
              },
              {
                title: 'Attendance Report',
                link: '/pages/reporting/daily-attendance-report',
                icon: 'arrow-right',
              },
              // {
              //   title: 'Unadjusted Attd.',
              //   link: '/pages/reporting/unadjusted-attendance-report',
              //   icon: 'arrow-right',
              // },
              {
                title: 'Details Report.',
                link: '/pages/reporting/details-attendance-report',
                icon: 'arrow-right',
              },
              {
                title: 'Earned Leave Report.',
                link: '/pages/reporting/earned-leave-calculator',
                icon: 'arrow-right',
              },
              {
                title: 'Detailed Leave Report',
                link: '/pages/reporting/detailed-leave-report',
                icon: 'arrow-right',
              },
              {
                title: 'Call Center Report',
                icon: 'arrow-right',
                children: [
                  {
                    title: 'SB',
                    link: '/pages/reporting/month-attendance-call-center',
                    icon: 'arrow-right',
                  },
                  {
                    title: 'DIP',
                    link: '/pages/reporting/month-attendance-call-center-dip',
                    icon: 'arrow-right',
                  },
                ],
              },
              // {
              //   title: 'Earned Leave Calculator',
              //   link: '/pages/reporting/earned-leave-calculator',
              //   icon: 'arrow-right',
              // },
            ],
          },
          {
            title: 'Employee',
            icon: 'people-outline',
            link: '/pages/employees',
            children: [
              {
                title: 'Change Request',
                badge: this.getBadgeConfig(this.countEmployeeChangeRequest),
                link: '/pages/employees/employee-info-request-list',
                icon: 'arrow-right',
              },
              {
                title: 'Employees',
                icon: 'arrow-right',
                link: '/pages/employees',
              },
              {
                title: 'Personal info',
                icon: 'people-outline',
                link: '/pages/employees/employee-info-request',
              },
            ],
          },
          {
            title: 'Evaluations',
            icon: 'people-outline',
            link: '/pages/evaluations',
            children: [
              {
                title: 'Evaluation History',
                link: '/pages/evaluations',
                icon: 'arrow-right',
              },
              {
                title: 'Add Evaluation',
                link: '/pages/add-evaluation',
                icon: 'arrow-right',
              },
              {
                title: 'Performance Evaluation',
                link: '/pages/performance-evaluation',
                icon: 'arrow-right',
              },
              {
                title: 'Performance Management Dashboard',
                link: '/pages/performance-evaluation-hr-dashboard',
                icon: 'arrow-right',
              },
            ],
          },
          {
            title: 'Holiday Calendar',
            icon: 'calendar-outline',
            link: '/pages/holiday-calendar',
          },
          {
            title: 'Notice Board',
            icon: 'browser',
            link: '/pages/notice-board',
          },
          {
            title: 'Self-Service',
            icon: 'file-text-outline',
            children: [
              {
                title: 'Applications List',
                badge: this.getBadgeConfig(this.pendingApplications),
                link: '/pages/self-service/list',
                icon: 'arrow-right',
              },
              {
                title: 'New Application',
                link: '/pages/self-service/save',
                icon: 'arrow-right',
              },
              /*{
                title: 'Referral',
                link: '/pages/self-service/referral/list',
                icon: 'arrow-right',
              },*/
              /*{
                title: 'Resignation',
                badge: this.getBadgeConfig(this.pendingResignationApplications),
                link: '/pages/self-service/resignation',
                icon: 'arrow-right',
              },*/
            ],
          },
          // {
          //   title: 'Leave',
          //   badge: this.getBadgeConfig(this.leaveRequestCount),
          //   icon: 'layout-outline',
          //   children: [
          //     {
          //       title: 'Leave Applications',
          //       badge: this.getBadgeConfig(this.leaveRequestCount),
          //       link: '/pages/leave/application-grid',
          //       icon: 'arrow-right',
          //     },
          //     {
          //       title: 'Leave Requests',
          //       link: '/pages/leave/requests',
          //       icon: 'arrow-right',
          //     },
          //     {
          //       title: 'Leave Balance',
          //       link: '/pages/leave/balance',
          //       icon: 'arrow-right',
          //     },
          //     {
          //       title: 'Apply for Leave',
          //       link: '/pages/leave/application',
          //       icon: 'arrow-right',
          //     },
          //     {
          //       title: 'Leave Adjuster',
          //       link: '/pages/leave/leave-adjuster',
          //       icon: 'arrow-right',
          //     },
          //     {
          //       title: 'Leave History',
          //       link: '/pages/leave/leave-history-employees',
          //       icon: 'arrow-right',
          //     },
          //   ],
          // },
          // {
          //   title: 'Encashment',
          //   icon: 'award-outline',
          //   children: [
          //     {
          //       title: 'Earned Leave Encashment',
          //       link: '/pages/leave/earned-leave-encashment',
          //       icon: 'arrow-right',
          //     },
          //   ],
          // },
          {
            title: 'Payroll',
            icon: 'credit-card-outline',
            children: [
              {
                title: 'Salary Head',
                link: '/pages/payroll/salary-head',
                icon: 'arrow-right',
              },
              {
                title: 'Salary Configuration',
                link: '/pages/payroll/salary-configuration',
                icon: 'arrow-right',
              },
              {
                title: 'Salary Process',
                link: '/pages/payroll/salary-process',
                icon: 'arrow-right',
              },
              {
                title: 'Loan Management',
                link: '/pages/payroll/loan',
                icon: 'arrow-right',
              },
              {
                title: 'Festival Bonus',
                link: '/pages/payroll/bonus',
                icon: 'arrow-right',
              },
            ],
          },
          {
            title: 'Projects',
            icon: 'shopping-bag-outline',
            link: '/pages/project',
          },
          {
            title: 'Password Reset of Employee',
            icon: 'sync-outline',
            link: '/pages/password-reset',
          },
          {
            title: 'Setup & Config',
            icon: 'settings-2-outline',
            children: [
              {
                title: 'Designation Config',
                link: '/pages/administration',
                icon: 'arrow-right',
              },
              {
                title: 'Leave Adjuster',
                link: '/pages/leave/leave-adjuster',
                icon: 'arrow-right',
              },
            ],
          },
          {
            title: 'Blood Bank',
            icon: 'droplet-outline',
            link: '/pages/blood-info',
          },
          // {
          //   title: 'Promotion',
          //   icon: 'award-outline',
          // },
          // {
          //   title: 'Evaluation',
          //   icon: 'checkmark-square-outline',
          // },
          // {
          //   title: 'Administration',
          //   icon: 'map-outline',
          //   link: '/pages/admin'
          // },
        ];
      } else {
        this.menu = MENU_ITEMS;
      }

      // Check requisition access after menu is built
      this.checkRequisitionAccess();
    }, 500);

    this.leaveCountService.leaveCount$.subscribe(count => {
      this.leaveRequestCount = count;
      this.updateMenu();
    });

    this.attendanceCountService.attendanceCount$.subscribe(count => {
      this.requestCount = count;
      this.updateAttendanceMenu();
    });
  }

  getBadgeConfig(count: number): NbMenuBadgeConfig | null {
    return count > 0
      ? {text: `${count}`, status: 'danger'} // Text and status for the badge
      : null; // Return null if count is 0 to hide the badge
  }

  getEmployeeProfileDetails() {
    if (this.userId?.id) {
      this.employeeRequestService.getEmployeeProfileDetails(this.userId.id).subscribe(
        (data) => {
          if (data.replyMessage) {
            this.department = data.replyMessage.department;
          }
        },
        (error) => {
          console.error('Error fetching employee profile details:', error);
        },
      );
    }
  }

  private updateMenu() {
    const userRole = this.authService.getRole();

    // First update the Attendance & Leave combined badge
    this.updateAttendanceLeaveMenuItem();

    if (userRole === 'EMPLOYEE') {
      // Find the Leave menu item and update its badge
      const leaveMenuItem = this.menu.find(item => item.title === 'Leave');
      if (leaveMenuItem) {
        // Update parent menu badge
        leaveMenuItem.badge = this.getBadgeConfig(this.leaveRequestCount);

        // Update child menu badge
        if (leaveMenuItem.children) {
          const leaveRequestsItem = leaveMenuItem.children.find(child => child.title === 'Leave Requests');
          if (leaveRequestsItem) {
            leaveRequestsItem.badge = this.getBadgeConfig(this.leaveRequestCount);
          }
        }
      }
    } else if (ADMIN_ROLES.includes(userRole as any)) {
      // Update the main Leave menu badge
      const leaveMenuItem = this.menu.find(item => item.title === 'Leave');
      if (leaveMenuItem) {
        // Update parent menu badge
        leaveMenuItem.badge = this.getBadgeConfig(this.leaveRequestCount);

        // Update the Leave Applications badge in children
        if (leaveMenuItem.children) {
          const leaveApplicationsItem = leaveMenuItem.children.find(child => child.title === 'Leave Applications');
          if (leaveApplicationsItem) {
            leaveApplicationsItem.badge = this.getBadgeConfig(this.leaveRequestCount);
          }
        }
      }
    }
  }

  private updateAttendanceMenu() {
    const userRole = this.authService.getRole();

    // First update the Attendance & Leave combined badge
    this.updateAttendanceLeaveMenuItem();

    if (userRole === 'EMPLOYEE') {
      const attendanceRequestItem = this.menu.find(item => item.title === 'Attendance Request');
      if (attendanceRequestItem) {
        attendanceRequestItem.badge = this.getBadgeConfig(this.requestCount);
      }
    } else if (ADMIN_ROLES.includes(userRole as any)) {
      const attendanceRequestItem = this.menu.find(item => item.title === 'Attendance Request');
      if (attendanceRequestItem) {
        attendanceRequestItem.badge = this.getBadgeConfig(this.requestCount);
      }
    }
  }

  private updateAttendanceLeaveMenuItem() {
    // Find and update the "Attendance & Leave" menu item with combined count
    const attendanceLeaveItem = this.menu.find(item => item.title === 'Attendance & Leave');
    if (attendanceLeaveItem) {
      const totalCount = (this.leaveRequestCount || 0) + (this.requestCount || 0);
      attendanceLeaveItem.badge = this.getBadgeConfig(totalCount);
    }
  }

  checkPerformanceManagementAccess(): void {
    const userRole = this.authService.getRole();
    
    // Check for active cycle for all users (to show Performance Evaluation)
    if (userRole === 'EMPLOYEE' || (!ADMIN_ROLES.includes(userRole as any))) {
      // For employees, check active cycle then verify eligibility
      this.evaluationService.canAccessPerformanceManagement().subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            this.canAccessPerformanceManagement = response.replyMessage.canAccess || false;
            this.isSupervisor = response.replyMessage.isSupervisor || false;
            const hasActiveCycle = response.replyMessage.hasActiveCycle || false;
            const cycleId = response.replyMessage.cycleId;
            const employeeId = this.userId?.id;
            // For non-supervisor employees with an active cycle, verify eligibility before showing menu item
            if (hasActiveCycle && cycleId && employeeId && !this.isSupervisor) {
              this.evaluationService.getEvaluationWithEligibility(employeeId, cycleId).subscribe(
                (eligRes: any) => {
                  const el = eligRes?.replyMessage;
                  this.hasActiveCycle = el?.isEligible !== false;
                  this.addPerformanceManagementToMenu();
                },
                () => {
                  this.hasActiveCycle = hasActiveCycle;
                  this.addPerformanceManagementToMenu();
                }
              );
            } else {
              this.hasActiveCycle = hasActiveCycle;
              this.addPerformanceManagementToMenu();
            }
          }
        },
        (error) => {
          console.error('Error checking performance management access:', error);
          this.canAccessPerformanceManagement = false;
          this.hasActiveCycle = false;
          this.isSupervisor = false;
        }
      );
    } else {
      this.canAccessPerformanceManagement = true;
      this.evaluationService.getAllCycles().subscribe(
        (response: any) => {
          if (response && (response.isSuccess || response.success) && response.replyMessage) {
            const msg = response.replyMessage;
            const cycles = Array.isArray(msg) ? msg : (msg.cycles || []);
            this.hasActiveCycle = cycles.some((cycle: any) => cycle.isActive === true);
            this.isSupervisor = !!msg.isSupervisor;
          }
          this.addPerformanceManagementToMenu();
        },
        (error) => {
          console.error('Error checking cycles:', error);
          this.hasActiveCycle = false;
          this.isSupervisor = false;
          this.addPerformanceManagementToMenu();
        }
      );
    }
  }

  addPerformanceManagementToMenu(): void {
    const userRole = this.authService.getRole();
    
    // Find Evaluations menu item or create it
    let evaluationsMenuItem = this.menu.find(item => item.title === 'Evaluations');
    
    if (!evaluationsMenuItem) {
      // Create Evaluations menu if it doesn't exist
      evaluationsMenuItem = {
        title: 'Evaluations',
        icon: 'people-outline',
        link: '/pages/evaluations',
        children: []
      };
      this.menu.push(evaluationsMenuItem);
    }

    // Ensure children array exists
    if (!evaluationsMenuItem.children) {
      evaluationsMenuItem.children = [];
    }

    // Add Performance Evaluation if there's an active cycle (for all users)
    if (this.hasActiveCycle) {
      const hasPerformanceEvaluation = evaluationsMenuItem.children.some(
        child => child.title === 'Performance Evaluation'
      );
      if (!hasPerformanceEvaluation) {
        evaluationsMenuItem.children.push({
          title: 'Performance Evaluation',
          link: '/pages/performance-evaluation',
          icon: 'arrow-right',
        });
      }
    } else {
      // Remove Performance Evaluation if no active cycle
      evaluationsMenuItem.children = evaluationsMenuItem.children.filter(
        child => child.title !== 'Performance Evaluation'
      );
    }

    // Add Performance Management Dashboard if HR admin
    if (ADMIN_ROLES.includes(userRole as any)) {
      const hasPerformanceManagement = evaluationsMenuItem.children.some(
        child => child.title === 'Performance Management Dashboard'
      );
      if (!hasPerformanceManagement) {
        evaluationsMenuItem.children.push({
          title: 'Performance Management Dashboard',
          link: '/pages/performance-evaluation-hr-dashboard',
          icon: 'arrow-right',
        });
      }
    } else {
      // Remove Performance Management Dashboard for non-HR
      evaluationsMenuItem.children = evaluationsMenuItem.children.filter(
        child => child.title !== 'Performance Management Dashboard'
      );
    }

    // Add Supervisor Dashboard only if the user is a supervisor and there's an active cycle
    if (this.hasActiveCycle && this.isSupervisor) {
      const hasSupervisorDashboard = evaluationsMenuItem.children.some(
        child => child.title === 'Supervisor Dashboard'
      );
      if (!hasSupervisorDashboard) {
        evaluationsMenuItem.children.push({
          title: 'Supervisor Dashboard',
          link: '/pages/performance-evaluation-supervisor-dashboard',
          icon: 'arrow-right',
        });
      }
    } else {
      evaluationsMenuItem.children = evaluationsMenuItem.children.filter(
        child => child.title !== 'Supervisor Dashboard'
      );
    }
  }
}
