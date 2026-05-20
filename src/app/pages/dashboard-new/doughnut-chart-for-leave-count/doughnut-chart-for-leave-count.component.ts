import {ChangeDetectorRef, Component, Input, OnInit, ViewChild} from '@angular/core';
import {ChartData, ChartOptions} from 'chart.js';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {DatePipe} from '@angular/common';
import {LeaveAvailableSpend} from '../dashboard-model';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-doughnut-chart-for-leave-count',
  templateUrl: './doughnut-chart-for-leave-count.component.html',
  styleUrls: ['./doughnut-chart-for-leave-count.component.scss']
})
export class DoughnutChartForLeaveCountComponent implements OnInit {
  @ViewChild(ChartComponent) chart: ChartComponent;
  @Input() employeeId: number = null;
  userId: any;
  leaveAvailableSpend: LeaveAvailableSpend = new LeaveAvailableSpend();

  constructor(private datePipe: DatePipe,
              private dashboardNewService: DashboardNewService,
              private alertService: AlertService,
              private cdr: ChangeDetectorRef,
              private authService: AuthenticationService) {
    this.userId = authService.getUser();
    this.getLeaveAvailableSpend();
  }

  ngOnInit(): void {
  }

  getLeaveAvailableSpend() {
    this.dashboardNewService
      .getLeaveAvailableSpend(this.employeeId == null ? this.userId.id : this.employeeId).subscribe(data => {
      this.leaveAvailableSpend = data;
      this.doughnutChartData.datasets[0].data = [
        this.leaveAvailableSpend?.availableLeave,
        this.leaveAvailableSpend?.casualLeave,
        this.leaveAvailableSpend?.sickLeave,
        this.leaveAvailableSpend?.alternativeLeave,
        this.leaveAvailableSpend?.matrimonialLeave,
        this.leaveAvailableSpend?.paternalLeave,
      ];
      this.doughnutChartData.labels = [
        this.leaveAvailableSpend?.availableLeave === 0 ? 'Available' : 'Available ' + this.leaveAvailableSpend?.availableLeave + ' days',
        this.leaveAvailableSpend?.casualLeave === 0 ? 'Casual' : 'Casual ' + this.leaveAvailableSpend?.casualLeave + ' days',
        this.leaveAvailableSpend?.sickLeave === 0 ? 'Sick' : 'Sick ' + this.leaveAvailableSpend?.sickLeave + ' days',
        this.leaveAvailableSpend?.alternativeLeave === 0 ? 'Alternative' : 'Alternative ' + this.leaveAvailableSpend?.alternativeLeave + ' days',
        this.leaveAvailableSpend?.matrimonialLeave === 0 ? 'Matrimonial' : 'Matrimonial ' + this.leaveAvailableSpend?.matrimonialLeave + ' days',
        this.leaveAvailableSpend?.paternalLeave === 0 ? 'Paternal/Maternal' : 'Paternal/Maternal ' + this.leaveAvailableSpend?.paternalLeave + ' days',
      ];
      // Update the needle's position if `currentValue` is fetched from API
      // if (this.chart && this.chart.chart) {
      //   this.chart.chart.update();
      // }
      this.chart.chart.update();
    });
  }

  public doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Available', 'Casual', 'Sick', 'Alternative', 'Matrimonial', 'Paternal/Maternal'],
    datasets: [
      {
        data: [80.78, 6.67, 6.59, 3.34, 2.62, 0], // Data values for each segment
        backgroundColor: [
          'rgb(125, 229, 237)', // Color for Client Meeting
          'rgb(217, 137, 181)', // Color for On Leave
          'rgb(44, 217, 197)', // Color for Work From Office
          'rgb(255, 173, 188)', // Color for Work From Home
          'rgb(246, 117, 168)', // Color for Work From Office
          'rgb(117, 246, 169)', // Color for Work From Home
        ],
        hoverBackgroundColor: [
          'rgb(125, 229, 237, 1)', // Hover color for Client Meeting
          'rgb(217, 137, 181, 1)', // Hover color for On Leave
          'rgb(44, 217, 197, 1)', // Hover color for Work From Office
          'rgb(255, 173, 188, 1)', // Hover color for Work From Home
          'rgb(246, 117, 168, 1)', // Hover color for Work From Office
          'rgb(117, 246, 169, 1)', // Hover color for Work From Home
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
