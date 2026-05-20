import {ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {ChartData, ChartOptions} from 'chart.js';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {DatePipe} from '@angular/common';
import {AttendanceInTimeCount} from '../dashboard-model';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-doughnut-chart-for-check-in-time',
  templateUrl: './doughnut-chart-for-check-in-time.component.html',
  styleUrls: ['./doughnut-chart-for-check-in-time.component.scss'],
})
export class DoughnutChartForCheckInTimeComponent implements OnInit, OnChanges {
  @ViewChild(ChartComponent) chart: ChartComponent;
  @Input() value: number = null;
  @Input() employeeId: number = null;
  userId: any;
  attendanceInTimeCount: AttendanceInTimeCount = new AttendanceInTimeCount();
  month: any;

  constructor(private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private alertService: AlertService,
              private cdr: ChangeDetectorRef,
              private authService: AuthenticationService) {
    this.userId = authService.getUser();
    this.getAttendanceInTimeCount();
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['value'] && changes['value'].currentValue !== undefined) {
      this.value = changes['value'].currentValue;
      this.employeeId = changes['employeeId']?.currentValue;
      this.getAttendanceInTimeCount();
    }
  }

  getAttendanceInTimeCount() {
    this.dashboardNewService
      .getAttendanceInTimeCount(this.employeeId == null ? this.userId.id : this.employeeId, this.value)
      .subscribe(data => {
        this.attendanceInTimeCount = data.replyMessage;
        this.doughnutChartData.datasets[0].data = [
          this.attendanceInTimeCount.beforeNineThirty,
          this.attendanceInTimeCount.afterNineThirty,
          this.attendanceInTimeCount.early,
          this.attendanceInTimeCount.lessThenSixHours,
        ];
        this.doughnutChartData.labels = [ this.attendanceInTimeCount.beforeNineThirty == null ? 'Before 11:00am' : 'Before 11:00am ' + this.attendanceInTimeCount.beforeNineThirty + ' days',
           this.attendanceInTimeCount.afterNineThirty == null || 'null' ? 'After 11:00am ' : 'After 11:00am ' + this.attendanceInTimeCount.afterNineThirty + ' days',
          this.attendanceInTimeCount.early == null ? 'Early leaving ' : 'Early leaving ' +  this.attendanceInTimeCount.early + ' days',
          this.attendanceInTimeCount.lessThenSixHours == null ? 'Less Then Six Hours ' : 'Less Then Six Hours ' + this.attendanceInTimeCount.lessThenSixHours + ' days'];
        // Update the needle's position if `currentValue` is fetched from API
        // if (this.chart && this.chart.chart) {
        //   this.chart.chart.update();
        // }
        this.chart.chart.update();
      });
  }

  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Before 11:00am', 'After 11:00am', 'Early leaving', 'Less Then Six Hours'], // Labels for the segments
    datasets: [
      {
        data: [0.83, 43.49, 55.68, 0], // Data values for each segment
        backgroundColor: [
          'rgb(83,161,66)',
          'rgb(191, 144, 203)',
          'rgb(185, 0, 91)',
          'rgb(245,6,6)',
        ],
        hoverBackgroundColor: [
          'rgb(83,161,66)',
          'rgb(191, 144, 203,1)',
          'rgb(185, 0, 91,1)',
          'rgb(246,4,4)',
        ],
      },
    ],
  };

  public doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: {
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.raw}%`;
          },
        },
      },
      legend: {
        position: 'top', // Position the legend on top
      },
    },
    elements: {
      arc: {
        borderWidth: 2, // Border width around each segment
      },
    },
    cutout: '50%', // Create the "hole" in the middle of the doughnut
  };
}
