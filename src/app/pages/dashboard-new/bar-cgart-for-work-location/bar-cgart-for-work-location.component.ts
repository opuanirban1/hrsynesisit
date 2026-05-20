import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {ChartData, ChartOptions} from 'chart.js';
import {DatePipe} from '@angular/common';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {Router} from '@angular/router';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-bar-cgart-for-work-location',
  templateUrl: './bar-cgart-for-work-location.component.html',
  styleUrls: ['./bar-cgart-for-work-location.component.scss']
})
export class BarCgartForWorkLocationComponent implements OnInit {
  @ViewChild(ChartComponent) chart: ChartComponent;
  @Input() employeeId: number = null;
  userRole: any;
  user: any;
  workLocationInfo: any;

  constructor(private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private authService: AuthenticationService,
              private alertService: AlertService,
              private router: Router) {
    this.userRole = authService.getRole();
    this.user = authService.getUser();
  }

  ngOnInit(): void {
    this.getAbsentCount();

  }

  // ngOnChanges(changes: SimpleChanges) {
  //   if (changes['employeeId'] && changes['employeeId'].currentValue !== undefined) {
  //     this.employeeId = changes['employeeId'].currentValue;
  //     this.getAbsentCount();
  //   } else {
  //     this.getAbsentCount();
  //   }
  // }

  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {label: 'Client Meeting (%)', data: [], backgroundColor: 'rgb(139, 126, 8)', stack: 'Group A'},
      {label: 'On Leave (%)', data: [], backgroundColor: 'rgb(139, 8, 8)', stack: 'Group A'},
      {label: 'Work From Home (%)', data: [], backgroundColor: 'rgb(8, 139, 108)', stack: 'Group A'},
      {label: 'Work From Office (%)', data: [], backgroundColor: 'rgb(8, 85, 139)', stack: 'Group A'},
    ],
  };

  public chartOptions = {
    responsive: true,
    scales: {
      x: {stacked: true},
      y: {stacked: true},
    },
  };

  loadDataFromAPI(): void {
    const replyMessage = this.workLocationInfo;

    // Step 1: Sort data by month
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const sortedData = replyMessage.key.map((key, index) => ({
      month: months[parseInt(key.split('-')[1], 10) - 1],
      workFromOffice: replyMessage.workFromOfficePercentage[index],
      workFromHome: replyMessage.workFromHomePercentage[index],
      onLeave: replyMessage.onLeavePercentage[index],
      clientMeeting: replyMessage.clientMeetingPercentage[index],
    })).sort((a, b) => months.indexOf(a.month) - months.indexOf(b.month));

    // Step 2: Update chart data
    this.barChartData.labels = sortedData.map((item) => item.month);
    this.barChartData.datasets[0].data = sortedData.map((item) => item.clientMeeting);
    this.barChartData.datasets[1].data = sortedData.map((item) => item.onLeave);
    this.barChartData.datasets[2].data = sortedData.map((item) => item.workFromHome);
    this.barChartData.datasets[3].data = sortedData.map((item) => item.workFromOffice);
    // Step 3: Update the chart
    this.chart.chart.update();
  }

  getAbsentCount() {
    this.dashboardNewService.getWorkLocationCount(this.employeeId == null ? this.user.id : this.employeeId).subscribe(data => {
      this.workLocationInfo = data.replyMessage;
      this.loadDataFromAPI();
    });
  }

  // public barChartData: ChartData<'bar'> = {
  //   labels: [
  //     'January', 'February', 'March', 'April', 'May', 'June',
  //     'July', 'August', 'September', 'October', 'November', 'December'
  //   ], // Each bar group (e.g., days or categories)
  //   datasets: [
  //     {
  //       label: 'Client Meeting',
  //       data: [10, 20, 15, 20, 10, 0, 0, 0, 0, 0, 0, 0], // Values for Group A for each category
  //       backgroundColor: 'rgb(139, 126, 8)',
  //       borderColor: 'rgb(17,16,7)',
  //       borderWidth: 1,
  //       stack: 'Group A', // Stack identifier for Group A
  //     },
  //     {
  //       label: 'On Leave',
  //       data: [15, 5, 10, 30, 0, 0, 0, 0, 0, 0, 0, 0],
  //       backgroundColor: 'rgb(139, 8, 8)',
  //       borderColor: 'rgb(12,0,0)',
  //       borderWidth: 1,
  //       stack: 'Group A',
  //     },
  //     {
  //       label: 'Work From Home',
  //       data: [25, 10, 20, 20, 0, 0, 0, 0, 0, 0, 0, 0], // Values for Group B for each category
  //       backgroundColor: 'rgb(8, 139, 108)',
  //       borderColor: 'rgba(31,16,1,0.7)',
  //       borderWidth: 1,
  //       stack: 'Group A', // Stack identifier for Group B
  //     },
  //     {
  //       label: 'Work From Office',
  //       data: [50, 65, 55, 30, 0, 0, 0, 0, 0, 0, 0, 0],
  //       backgroundColor: 'rgb(8, 85, 139)',
  //       borderColor: 'rgb(17,36,49)',
  //       borderWidth: 1,
  //       stack: 'Group A',
  //     },
  //   ],
  // };

  public barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.raw}%`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true, // Stack the bars within each group
      },
      y: {
        beginAtZero: true,
        max: 100, // Set max to 100 for percentage scale
        stacked: true, // Stack the bars within each group
        ticks: {
          callback: function (value) {
            return value + '%'; // Add % sign to y-axis labels
          },
        },
      },
    },
  };
}
