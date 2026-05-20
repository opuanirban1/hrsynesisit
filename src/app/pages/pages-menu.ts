import { NbMenuItem } from "@nebular/theme";

export const MENU_ITEMS: NbMenuItem[] = [
  {
    title: "Dashboard",
    icon: "home-outline",
    link: "/pages/dashboard/home",
    home: true,
  },
  {
    title: "Organizational Directives",
    icon: "star-outline",
    link: "/pages/policy",
  },
  {
    title: "Attendance & Leave",
    icon: "calendar-outline",
    link: "/pages/attendance-leave",
  },
  {
    title: "Attendance",
    icon: "calendar-outline",
    link: "/pages/attendance",
  },
  {
    title: "Attendance Request",
    // badge: {
    //   text: '99+',
    //   status: 'danger',
    // },
    icon: "file-add-outline",
    link: "/pages/attendance/request",
  },
  {
    title: "Self-Service",
    icon: "file-text-outline",
    children: [
      {
        title: "Applications List",
        link: "/pages/self-service/list",
        icon: "arrow-right",
      },
      {
        title: "New Application",
        link: "/pages/self-service/save",
        icon: "arrow-right",
      },
      {
        title: "Referral",
        link: "/pages/self-service/referral/list",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Departments",
    icon: "layers-outline",
    link: "/pages/departments",
    children: [
      {
        title: "List of Departments",
        link: "/pages/departments",
        icon: "arrow-right",
      },
      {
        title: "Organogram",
        link: "/pages/organogram",
        icon: "arrow-right",
      },
      {
        title: "Designation",
        link: "/pages/administration",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Reporting",
    icon: "layers-outline",
    link: "/pages/reporting",
    children: [
      {
        title: "Daily Report",
        link: "/pages/reporting/daily-attendance",
        icon: "arrow-right",
      },
      {
        title: "Weekly Report",
        link: "/pages/reporting/weekly-attendance",
        icon: "arrow-right",
      },
      {
        title: "Monthly Report",
        link: "/pages/reporting/monthly-attendance",
        icon: "arrow-right",
      },
      // {
      //   title: "Earned Leave Calculator",
      //   link: "/pages/reporting/earned-leave-calculator",
      //   icon: "arrow-right",
      // },
      {
        title: "Detailed Leave Report",
        link: "/pages/reporting/detailed-leave-report",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Employee",
    icon: "people-outline",
    link: "/pages/employees",
    children: [
      {
        title: "Change Request",
        link: "/pages/employees/employee-info-request-list",
        icon: "arrow-right",
      },
      {
        title: "Employees",
        icon: "arrow-right",
        link: "/pages/employees",
      },
      {
        title: "Personal info",
        icon: "people-outline",
        link: "/pages/employees/employee-info-request",
      },
    ],
  },
  {
    title: "Evaluations",
    icon: "people-outline",
    link: "/pages/evaluations",
    children: [
      {
        title: "Evaluation History",
        link: "/pages/evaluations",
        icon: "arrow-right",
      },
      {
        title: "Add Evaluation",
        link: "/pages/add-evaluation",
        icon: "arrow-right",
      },
      {
        title: "Performance Evaluation",
        link: "/pages/performance-evaluation",
        icon: "arrow-right",
      },
      {
        title: "Performance Management Dashboard",
        link: "/pages/performance-evaluation-hr-dashboard",
        icon: "arrow-right",
      },
    ],
  },

  {
    title: "Holiday Calendar",
    icon: "calendar-outline",
    link: "/pages/holiday-calendar",
  },
  {
    title: "Notice Board",
    icon: "browser",
    link: "/pages/notice-board",
  },

  {
    title: "Leave",
    icon: "layout-outline",
    children: [
      {
        title: "Leave Applications",
        link: "/pages/leave/application-grid",
        icon: "arrow-right",
      },
      {
        title: "Leave Requests",
        link: "/pages/leave/requests",
        icon: "arrow-right",
      },
      {
        title: "Leave Balance",
        link: "/pages/leave/balance",
        icon: "arrow-right",
      },
      {
        title: "Apply for Leave",
        link: "/pages/leave/application",
        icon: "arrow-right",
      },
      {
        title: "Leave Adjuster",
        link: "/pages/leave/leave-adjuster",
        icon: "arrow-right",
      },
      {
        title: "Leave History",
        link: "/pages/leave/leave-history-employees",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Payroll",
    icon: "credit-card-outline",
    children: [
      {
        title: "Salary Head",
        link: "/pages/payroll/salary-head",
        icon: "arrow-right",
      },
      {
        title: "Salary Configuration",
        link: "/pages/payroll/salary-configuration",
        icon: "arrow-right",
      },
      {
        title: "Salary Process",
        link: "/pages/payroll/salary-process",
        icon: "arrow-right",
      },
      {
        title: "Loan Management",
        link: "/pages/payroll/loan",
        icon: "arrow-right",
      },
      {
        title: "Festival Bonus",
        link: "/pages/payroll/bonus",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Projects",
    icon: "shopping-bag-outline",
    link: "/pages/project",
  },
  {
    title: "Password Reset of Employee",
    icon: "sync-outline",
    link: "/pages/password-reset",
    home: true,
  },

  // {
  //   title: 'Increment',
  //   icon: 'trending-up-outline',
  // },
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

export const MENU_ITEMS_FOR_EMPLOYEE: NbMenuItem[] = [
  {
    title: "Dashboard",
    icon: "home-outline",
    link: "/pages/dashboard/home",
    home: true,
  },
  {
    title: "Organizational Directives",
    icon: "star-outline",
    link: "/pages/policy",
  },
  {
    title: 'Attendance & Leave',
    icon: 'calendar-outline',
    link: '/pages/attendance-leave/information',
  },
  {
    title: "Self-Service",
    icon: "file-text-outline",
    children: [
      {
        title: "Applications List",
        link: "/pages/self-service/list",
        icon: "arrow-right",
      },
      {
        title: "New Application",
        link: "/pages/self-service/save",
        icon: "arrow-right",
      },
      {
        title: "Referral",
        link: "/pages/self-service/referral/list",
        icon: "arrow-right",
      },
    ],
  },
  {
    title: "Personal info",
    icon: "people-outline",
    link: "/pages/employees/employee-info-request",
  },
  {
    title: "Holiday Calendar",
    icon: "calendar-outline",
    link: "/pages/holiday-calendar",
  },
  {
    title: "Notice Board",
    icon: "browser",
    link: "/pages/notice-board",
  },
  {
    title: "Reporting",
    icon: "layers-outline",
    link: "/pages/reporting",
    children: [
      {
        title: "Daily Report",
        link: "/pages/reporting/daily-attendance",
        icon: "arrow-right",
      },
      {
        title: "Weekly Report",
        link: "/pages/reporting/weekly-attendance",
        icon: "arrow-right",
      },
      {
        title: "Monthly Report",
        link: "/pages/reporting/monthly-attendance",
        icon: "arrow-right",
      },
      // {
      //   title: "Earned Leave Calculator",
      //   link: "/pages/reporting/earned-leave-calculator",
      //   icon: "arrow-right",
      // },
    ],
  },
];
export const MENU_ITEMS_FOR_ONLOAD: NbMenuItem[] = [
  {
    title: "Dashboard",
    icon: "home-outline",
    link: "/pages/dashboard/home",
    home: true,
  },
  {
    title: "Organizational Directives",
    icon: "star-outline",
    link: "/pages/policy",
  },
];
