import {ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {DatePipe} from '@angular/common';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AttendanceDurationCountInfo} from '../dashboard-model';
import {AlertService} from '../../../services/shared-services/alert.service';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-half-donut-chart',
  templateUrl: './half-donut-chart.component.html',
  styleUrls: ['./half-donut-chart.component.scss'],
})
export class HalfDonutChartComponent implements OnInit, OnChanges {
  @ViewChild(ChartComponent) chart: ChartComponent; // Add this line
  @Input() value: number = null;
  @Input() employeeId: number = null;
  userId: any;
  attendanceDurationCountInfo: AttendanceDurationCountInfo = new AttendanceDurationCountInfo();
  dataAttendance: [];
  data: any;
  options: any;
  currentValue: number = 0;
  remaining: number = 0;
  selectedValue: number = null;

  constructor(private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private alertService: AlertService,
              private cdr: ChangeDetectorRef,
              private authService: AuthenticationService) {
    this.userId = authService.getUser();
    // this.getAttendanceHourCount();
  }

  ngOnInit(): void {

    this.initializeChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log('value:', this.value, ' employeeId:', this.employeeId);
    if (changes['value'] && changes['value'].currentValue !== undefined) {
      this.value = changes['value'].currentValue;
      this.employeeId = changes['employeeId']?.currentValue;
      this.getAttendanceHourCount();
    }
  }

  getAttendanceHourCount() {
    this.dashboardNewService
      .getAttendanceHourCount(this.employeeId == null ? this.userId.id : this.employeeId, this.value)
      .subscribe(data => {
      //this.attendanceDurationCountInfo = data.replyMessage;
      let remaining = (data.replyMessage.requiredWorkingHours
        - data.replyMessage.presentHours);
      let absoluteValue: number = 0;
      if (remaining < 0) {
        absoluteValue = Math.abs(remaining);
        this.remaining = absoluteValue;
        remaining = 0;
      }
      this.data.datasets[0].data = [
        data.replyMessage.presentHours,
        remaining < 0 ? 0 : remaining,
        absoluteValue,
      ];
      this.attendanceDurationCountInfo.requiredWorkingHours = data.replyMessage?.requiredWorkingHours;
      this.attendanceDurationCountInfo.presentHours = data.replyMessage?.presentHours;
      // this.attendanceDurationCountInfo.extraHours <= 0 ? this.attendanceDurationCountInfo.extraHours : 0,
      // Update the needle's position if `currentValue` is fetched from API
      this.currentValue = this.calculateCurrentValue();
      if (this.chart && this.chart.chart) {
        this.chart.chart.update();
      }
    }, error => {
      this.alertService.showSuccessAlertMessage(error.replyMessage);
    });
  }

  // Define the chart type
  type = 'doughnut';

  // Define the chart data
  initializeChart() {
    this.data = {
      // labels: ['Total Working Hours', 'Total Present Hours', 'Extra Effort Hours'],  // Optional labels for segments
      labels: ['Total Working Hours', 'Remaining Required Hour', 'Extra Effort Hours'],  // Optional labels for segments
      // datasets: [
      //   {
      //     data: [0, 0, 0],
      //     backgroundColor: ['#08558b', '#e0e0e0', '#c3d9e8'],
      //     hoverBackgroundColor: ['#08558b', '#e0e0e0', '#c3d9e8'],
      //     borderWidth: 0,
      //   }]
      datasets: [
        {
          data: [0, 0],
          backgroundColor: ['#08558b', '#fb4545', '#9DD0D7'],
          hoverBackgroundColor: ['#08558b', '#fb4545', '#9DD0D7'],
          borderWidth: 0,
        }]
    };

    // Define the chart options for a semi-circle (half-donut) gauge chart
    this.options = {
      responsive: true,
      rotation: Math.PI, // Start from the bottom (half-circle)
      circumference: Math.PI, // Only show half of the chart
      cutoutPercentage: 70, // Thickness of the doughnut
      legend: {
        display: true, // Hide legend
      },
      tooltips: {
        enabled: true,  // Enable tooltips
        callbacks: {
          label: function (tooltipItem, data) {
            // Get the label and value for the hovered segment
            const label = data.labels[tooltipItem.index];
            const value = data.datasets[tooltipItem.datasetIndex].data[tooltipItem.index];
            return `${label}: ${value} hr`; // Customize as per your need
          }
        }
      }
    };
  }

  // Value for the needle (indicator) on the chart
  // currentValue = 85.89;
  // currentValue = (((this.attendanceDurationCountInfo.RequiredWorkingHours +
  //   this.attendanceDurationCountInfo.ExtraHours < 0 ? this.attendanceDurationCountInfo.ExtraHours : 0) / 100)
  //   * this.attendanceDurationCountInfo.PresentHours);

  // Method to calculate the rotation angle for the needle
  getNeedleRotation() {
    const min = 0;     // Minimum value for the gauge
    const max = 100;   // Maximum value for the gauge
    const range = max - min;

    // Calculate the rotation in degrees (180 degrees for the semi-circle range)
    const angle = ((this.currentValue - min) / range) * 180;
    return angle - 90; // Offset by -90 degrees to start from the left
  }

  private calculateCurrentValue() {
    return (this.attendanceDurationCountInfo.presentHours /
      (this.attendanceDurationCountInfo.requiredWorkingHours + this.remaining)) * 100;
  }
}
