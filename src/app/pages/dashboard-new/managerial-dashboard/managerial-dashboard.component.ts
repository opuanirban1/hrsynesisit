import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {DatePipe} from '@angular/common';
import {LinkComponent} from '../../employees/link/link.component';
import {CustomEditorComponent} from '../../employees/custom-editor/custom-editor.component';
import {EmployeeStatusComponent} from '../../employees/employee-status/employee-status.component';
import {ActionsComponent} from '../../employees/actions/actions.component';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {LocalDataSource} from 'ng2-smart-table';
import {settings} from 'cluster';
import {FileType} from '../../attendance/attendance.model';
import {saveAs} from '@progress/kendo-file-saver';
import {ApiService} from '../../../services/shared-services/api.service';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {API_URLS} from '../../../constants/api-urls';
import {Router} from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'ngx-managerial-dashboard',
  templateUrl: './managerial-dashboard.component.html',
  styleUrls: ['./managerial-dashboard.component.scss']
})
export class ManagerialDashboardComponent implements OnInit {
  filterDivArea: boolean = false;
  liveDate: string;
  date: Date = new Date();
  user: any;
  source: LocalDataSource = new LocalDataSource();
  teamName: string;
  serviceUrl: string;
  attendanceSummary: any;
  attendanceAll: any[];
  topEmployees: any[] = [];
  bottomEmployees: any[] = [];

  isModalOpen = false;
  isModalOpenSamll = false;

  modalTitle: any;
  userRole: any;
  currentDate: string;
  hideTimeColumns: boolean = false;
  hideWorkLocationColumn: boolean = false;
  showClientNameColumn: boolean = false;
  hideStatusColumn: boolean = false;
  hideLeaveTypeColumn: boolean = false;
  IsDepartmentHodOrSupervisor: boolean;
  month: number = new Date().getMonth() + 1;
  topEmployeesMonth: number = new Date().getMonth() + 1;
  bottomEmployeesMonth: number = new Date().getMonth() + 1;
  monthValue: number = new Date().getMonth() + 1;
  monthValueForAttendance: number = new Date().getMonth() + 1;
  currentMonthDisplay: string;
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
  getMonth: any;
  teamReportDetails: any[] = [];
  isTeamReportModalOpen = false;
  selectedTeamName: string;
  searchText: string = '';
  modalSearchText: string = '';

  constructor(private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private alertService: AlertService,
              private cdr: ChangeDetectorRef,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService,
              private authService: AuthenticationService,
              private router: Router) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    this.userRole = authService.getRole();
    this.user = authService.getUser();
    this.getIsDepartmentHodOrSupervisor();
    this.onDateChange(new Date().getMonth() + 1);

    // Set current month display
    const currentMonth = this.options.find(opt => opt.value === new Date().getMonth() + 1);
    this.currentMonthDisplay = currentMonth ? `${currentMonth.viewValue}${this.datePipe.transform(this.date, ', yyyy')}` : '';
  }

  formatDate(date: Date) {
    return this.datePipe.transform(date, 'MMMM dd,yyyy');
  }

  ngOnInit(): void {
    // if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN') {
    this.getTeamReport();
    this.getAttendanceSummary();
    this.getTopEmployees();
    // this.getAttendanceStatusList();
    this.liveDate = this.formatDate(this.date);
    this.getMonth = new Date().getMonth() + 1;

    // } else {
    //   this.router.navigate(['/pages/dashboard/home']);
    // }
  }

  getIsDepartmentHodOrSupervisor() {
    this.dashboardNewService.getIsDepartmentHodOrSupervisor(this.user.id).subscribe(values => {
      this.IsDepartmentHodOrSupervisor = values.replyMessage;
      if (this.userRole === 'ADMIN' || this.userRole === 'SUPER_ADMIN' || this.IsDepartmentHodOrSupervisor) {

      } else {
        this.router.navigate(['/pages/dashboard/home']);
      }
    }, error => {
      this.alertService.showSuccessAlertMessage(error.error.replyMessage);
    });
  }

  openModalPresent(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Present Employees';
    this.isModalOpen = true;
  }

  openModalAbsent(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Absent Employees';
    this.isModalOpen = true;
    this.hideWorkLocationColumn = true;
    this.hideTimeColumns = true;

  }

  openModalOffice(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Working from Office';
    this.isModalOpen = true;
    this.hideWorkLocationColumn = true;
    this.hideTimeColumns = false;

  }


  closeModal() {
    this.isModalOpen = false;
    this.hideTimeColumns = false;
    this.hideWorkLocationColumn = false;
    this.hideStatusColumn = false;
    this.modalSearchText = '';
  }

  openModalSamlHome(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Working from Home';
    this.isModalOpenSamll = true;
    this.hideWorkLocationColumn = true;
    this.hideTimeColumns = false;
    this.showClientNameColumn = false;
  }

  openModalSamlClient(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Employees Attending Client Meeting';
    this.isModalOpenSamll = true;
    this.hideWorkLocationColumn = true;
    this.hideTimeColumns = false;
    this.showClientNameColumn = true;
    this.hideStatusColumn = true;

  }

  openModalSamlOnLeave(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Employees On Leave';
    this.isModalOpenSamll = true;
    this.hideWorkLocationColumn = true;
    this.hideTimeColumns = true;
    this.showClientNameColumn = false;
    this.hideLeaveTypeColumn = true;
  }

  openModalSamlLate(attendanceStatus: string) {
    this.getAttendanceStatusList(attendanceStatus);
    this.modalTitle = 'Late Arrivals';
    this.isModalOpenSamll = true;
    this.hideTimeColumns = false;
  }

  closeModalSmall() {
    this.isModalOpenSamll = false;
    this.hideWorkLocationColumn = false;
    this.hideStatusColumn = false;
    this.showClientNameColumn = false;
    this.hideLeaveTypeColumn = false;
    this.modalSearchText = '';
  }

  filterDivButton() {
    this.filterDivArea = !this.filterDivArea;
  }

  getTeamReport() {
    this.dashboardNewService.getTeamReport(this.teamName).subscribe(data => {
      this.source = data.replyMessage;
    });
  }

  settings = {
    actions: {
      add: false,
      edit: false,
      delete: false,
    },
    columns: {
      teamName: {
        title: 'Team Name',
        type: 'string',
        filter: false,
        sort: false,
      },
      presentMember: {
        title: 'Present Member',
        type: 'number',
        filter: false,
        sort: false,
      },
      absentMember: {
        title: 'Absent Member',
        type: 'number',
        filter: false,
        sort: false,
      },
      totalMember: {
        title: 'Total Member',
        type: 'number',
        filter: false,
        sort: false,
      },
      workFromOffice: {
        title: 'Work From Office',
        type: 'number',
        filter: false,
        sort: false,
      },
      // officialEmail: {
      //   title: "Email",
      //   type: "string",
      //   filter: false,
      //   sort: false
      // },
      workFromHome: {
        title: 'Work From Home',
        type: 'number',
        filter: false,
        sort: false,
      },
      // preview: {
      //   title: 'Preview',  // Add a column for preview
      //   type: 'custom',
      //   filter: false,
      //   sort: false,
      //   renderComponent: PreviewComponent,  // Render PreviewComponent
      // },
    },
    pager: {
      perPage: 10,
    },
    mode: 'external',
    hideSubHeader: true,
  };

  getAttendanceSummary() {
    this.dashboardNewService.getAttendanceSummary(this.user.id).subscribe(data => {
      this.attendanceSummary = data.replyMessage;
    });
  }

  getAttendanceStatusList(attendanceStatus: string) {
    this.dashboardNewService.getAttendanceStatusList(this.user.id, attendanceStatus).subscribe(data => {
      this.attendanceAll = data.replyMessage;
    });
  }

  downloadWeeklyAttendanceReport() {
    const title = `Team report `;

    this.apiService.get(this.serviceUrl + API_URLS.PROJECT.GET_TEAM_REPORT_EXCEL).subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL, res.replyMessage, title);
        }
      }, (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading weekly report');
      },
    );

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
        // fileName = fileName + '.xls';
        fileName = fileName + '.xls';
      } else if (fileType === FileType.EXCEL_XLSX) {
        input = 'data:application/excel;base64,';
        // fileName = fileName + '.xls';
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

  onDateChange(newDate: number): void {
    const option = this.options.find((item) => item.value === newDate);
    this.currentDate = option.viewValue;
    this.getTopEmployees();
  }

  onUserRowSelect(event: any) {
    const projectName = event.data.teamName;
    this.getTeamReportDetails(projectName);
  }

  getTeamReportDetails(projectName: string) {
    this.selectedTeamName = projectName;
    this.dashboardNewService.getTeamReportDetails(projectName).subscribe(
      (response) => {
        if (response.success) {
          this.teamReportDetails = response.replyMessage;
          this.isTeamReportModalOpen = true;
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error fetching team report details');
      }
    );
  }

  filterTeamReportDetails(): any[] {
    if (!this.searchText) return this.teamReportDetails;

    return this.teamReportDetails.filter(item =>
      item.employeeName.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  filterModalAttendanceList(): any[] {
    if (!this.modalSearchText) return this.attendanceAll;

    return this.attendanceAll.filter(item =>
      item.employeeName.toLowerCase().includes(this.modalSearchText.toLowerCase())
    );
  }

  closeTeamReportModal() {
    this.isTeamReportModalOpen = false;
  }

  applyFilter(): void {

    if (this.month) {

      if (this.month === (new Date().getMonth() + 1)) {
        window.location.reload();
      } else {
        // Call your chart update logic here
        this.monthValue = this.month;
        this.getTeamReport();
        this.filterDivArea = false;
      }

    }
  }

  downloadPageAsPDF() {
    // Constants
    const PDF_CONFIG = {
      imgWidth: 208,
      pageHeight: 295,
      format: 'a4' as const,
      orientation: 'p' as const,
      domUpdateDelay: 100
    };

    const container = document.querySelector('.container') as HTMLElement;
    if (!container) {
      this.alertService.showErrorAlert('Error generating PDF');
      return;
    }

    // Find break section and validate
    const breakElement = container.querySelector('#pdf-page-break-section') as HTMLElement;
    if (!breakElement) {
      this.alertService.showErrorAlert('Error: Could not find page break section');
      return;
    }

    // Find break container (direct child of container)
    const allChildren = Array.from(container.children) as HTMLElement[];
    const breakContainer = this.findBreakContainer(breakElement, container, allChildren);
    if (!breakContainer) {
      this.alertService.showErrorAlert('Error: Could not find page break section container');
      return;
    }

    const breakIndex = allChildren.indexOf(breakContainer);
    if (breakIndex === -1) {
      this.alertService.showErrorAlert('Error: Could not find page break section index');
      return;
    }

    // Style management
    const originalStyles: Array<{ element: HTMLElement; styles: { display: string; visibility: string; height: string; overflow: string } }> = [];

    const hideElements = (startIndex: number, endIndex: number) => {
      for (let i = startIndex; i < endIndex; i++) {
        const element = allChildren[i];
        originalStyles.push({
          element,
          styles: {
            display: element.style.display,
            visibility: element.style.visibility,
            height: element.style.height,
            overflow: element.style.overflow
          }
        });
        element.style.display = 'none';
        element.style.visibility = 'hidden';
        element.style.height = '0';
        element.style.overflow = 'hidden';
      }
    };

    const restoreStyles = () => {
      originalStyles.forEach(({ element, styles }) => {
        element.style.display = styles.display;
        element.style.visibility = styles.visibility;
        element.style.height = styles.height;
        element.style.overflow = styles.overflow;
      });
      originalStyles.length = 0;
    };

    const handleError = (error: any, context: string) => {
      restoreStyles();
      this.alertService.showErrorAlert('Error generating PDF');
      console.error(`Error generating PDF (${context}):`, error);
    };

    // Cleanup function for html2canvas
    const cleanupElements = (clonedDoc: Document) => {
      const selectors = [
        { selector: '.needle', style: { display: 'none' } },
        { selector: '.chart', style: { boxShadow: 'none', border: 'none', background: 'transparent' } },
        { selector: '.cardCustom', style: { boxShadow: 'none', border: '1px solid #e0e0e0' } },
        { selector: '.downloadBtn, .downloadBtn-icon', style: { display: 'none' } }
      ];

      selectors.forEach(({ selector, style }) => {
        clonedDoc.querySelectorAll(selector).forEach(el => {
          Object.assign((el as HTMLElement).style, style);
        });
      });
    };

    // Add canvas to PDF with pagination
    const addCanvasToPdf = (pdf: jsPDF, canvas: HTMLCanvasElement, imgWidth: number, pageHeight: number) => {
      const imgHeight = canvas.height * imgWidth / canvas.width;
      const contentDataURL = canvas.toDataURL('image/png');
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
    };

    // Capture first part (sections 1-6)
    hideElements(breakIndex, allChildren.length);

    setTimeout(() => {
      html2canvas(container, { onclone: cleanupElements })
        .then(firstCanvas => {
          restoreStyles();

          // Capture second part (sections 7-9)
          hideElements(0, breakIndex);

          setTimeout(() => {
            html2canvas(container, { onclone: cleanupElements })
              .then(secondCanvas => {
                restoreStyles();

                const pdf = new jsPDF(PDF_CONFIG.orientation, 'mm', PDF_CONFIG.format);

                // Add first part
                addCanvasToPdf(pdf, firstCanvas, PDF_CONFIG.imgWidth, PDF_CONFIG.pageHeight);

                // Add new page for sections 7-9
                pdf.addPage();

                // Add second part
                addCanvasToPdf(pdf, secondCanvas, PDF_CONFIG.imgWidth, PDF_CONFIG.pageHeight);

                // Save the PDF
                pdf.save('managerial-dashboard.pdf');
              })
              .catch(error => handleError(error, 'second part'));
          }, PDF_CONFIG.domUpdateDelay);
        })
        .catch(error => handleError(error, 'first part'));
    }, PDF_CONFIG.domUpdateDelay);
  }

  private findBreakContainer(breakElement: HTMLElement, container: HTMLElement, allChildren: HTMLElement[]): HTMLElement | null {
    // If breakElement is a direct child, return it
    if (breakElement.parentElement === container) {
      return breakElement;
    }

    // Find the parent that is a direct child of container
    let current: HTMLElement | null = breakElement.parentElement as HTMLElement;
    while (current && current !== container) {
      if (current.parentElement === container) {
        return current;
      }
      current = current.parentElement as HTMLElement;
    }

    return null;
  }

  getTopEmployees() {
    // Get top employees (desc order)
    this.dashboardNewService.getTopEmployeesV2(this.user.id, 'desc', this.topEmployeesMonth).subscribe(
      (response) => {
        if (response.success) {
          const sortedDataDesc = response.replyMessage?.sort((a, b) => {
            if (a.presentDays === b.presentDays) {
              return b.duration - a.duration;
            } else {
              return b.presentDays - a.presentDays;
            }
          });
          this.topEmployees = sortedDataDesc;
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error fetching top employees data');
      }
    );

    // Get bottom employees (asc order)
    this.dashboardNewService.getTopEmployeesV2(this.user.id, 'asc', this.bottomEmployeesMonth).subscribe(
      (response) => {
        if (response.success) {
          const sortedDataAsc = response.replyMessage?.sort((a, b) => {
            if (a.presentDays === b.presentDays) {
              return a.duration - b.duration;
            } else {
              return a.presentDays - b.presentDays;
            }
          });
          this.bottomEmployees = sortedDataAsc;
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error fetching bottom employees data');
      }
    );
  }

  onTopEmployeesMonthChange(newDate: number): void {
    const option = this.options.find((item) => item.value === newDate);
    this.topEmployeesMonth = newDate;
    // Call API only for top employees
    this.dashboardNewService.getTopEmployeesV2(this.user.id, 'desc', this.topEmployeesMonth).subscribe(
      (response) => {
        if (response.success) {
          const sortedDataDesc = response.replyMessage?.sort((a, b) => {
            if (a.presentDays === b.presentDays) {
              return b.duration - a.duration;
            } else {
              return b.presentDays - a.presentDays;
            }
          });
          this.topEmployees = sortedDataDesc;
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error fetching top employees data');
      }
    );
  }

  onBottomEmployeesMonthChange(newDate: number): void {
    const option = this.options.find((item) => item.value === newDate);
    this.bottomEmployeesMonth = newDate;
    // Call API only for bottom employees
    this.dashboardNewService.getTopEmployeesV2(this.user.id, 'asc', this.bottomEmployeesMonth).subscribe(
      (response) => {
        if (response.success) {
          const sortedDataAsc = response.replyMessage?.sort((a, b) => {
            if (a.presentDays === b.presentDays) {
              return a.duration - b.duration;
            } else {
              return a.presentDays - b.presentDays;
            }
          });
          this.bottomEmployees = sortedDataAsc;
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error fetching bottom employees data');
      }
    );
  }

  downloadTopEmployeesExcel() {
    const title = `Top_Employees_${this.options.find(opt => opt.value === this.topEmployeesMonth)?.viewValue}_${new Date().getFullYear()}`;

    this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_TOP_EMPLOYEE_V2_EXCEL + '?employeeId=' + this.user.id + '&month=' + this.topEmployeesMonth + '&sortOrder=desc').subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL_XLSX, res.replyMessage, title);
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading top employees report');
      }
    );
  }

  downloadBottomEmployeesExcel() {
    const title = `Bottom_Employees_${this.options.find(opt => opt.value === this.bottomEmployeesMonth)?.viewValue}_${new Date().getFullYear()}`;

    this.apiService.get(this.serviceUrl + API_URLS.LEAVE.GET_TOP_EMPLOYEE_V2_EXCEL + '?employeeId=' + this.user.id + '&month=' + this.bottomEmployeesMonth + '&sortOrder=asc').subscribe(
      (res) => {
        if (res.success) {
          this.downloadFile(FileType.EXCEL_XLSX, res.replyMessage, title);
        }
      },
      (error) => {
        this.alertService.showErrorAlert('Error occurred while downloading bottom employees report');
      }
    );
  }

}
