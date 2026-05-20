import {ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';

@Component({
  selector: 'ngx-leave-chart',
  templateUrl: './leave-chart.component.html',
  styleUrls: ['./leave-chart.component.scss'],
})
export class LeaveChartComponent implements OnInit, OnChanges {
  @Input() value: number = null;
  userId: any;
  chartOptions: any = null;

  constructor(private authService: AuthenticationService,
              private dashboardNewService: DashboardNewService,
              private cdr: ChangeDetectorRef) {
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    if (this.value) {
      this.loadChartData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] && changes['value'].currentValue !== undefined) {
      this.value = changes['value'].currentValue;
      this.loadChartData();
    }
  }

  private loadChartData(): void {
    // Reset chart options to trigger view update
    this.chartOptions = null;
    this.cdr.detectChanges();

    this.dashboardNewService.getMonthlyLeaveDistribution(this.userId.id, this.value).subscribe((response) => {
      const dataPoints = [
        {label: 'Casual', y: response.casualLeave || 0},
        {label: 'Sick', y: response.sickLeave || 0},
        {label: 'Maternal', y: response.maternalLeave || 0},
        {label: 'Paternal', y: response.paternalLeave || 0},
        {label: 'Earned', y: response.earnedLeave || 0},
        {label: 'Matrimonial', y: response.matrimonialLeave || 0},
        {label: 'Alternative', y: response.alternativeLeave || 0},
      ];

      // Create new chart options
      this.chartOptions = {
        animationEnabled: true,
        title: {
          text: 'Leave Types',
          // fontSize: 16,
          // fontFamily: 'Poppins'
        },
        axisY: {
          title: 'Number of Leaves Days',
          // gridThickness: 1,
          // gridColor: "#e5e5e5",
          // lineThickness: 1,
          // gridDashType: "dash",
          // interval: 1,
          // minimum: 0
        },
        axisX: {
          labelAngle: -45,
        },
        // dataPointWidth: 35,
        data: [
          {
            type: 'column',
            dataPoints: dataPoints,
            color: 'rgba(173, 216, 230, 0.5)', // Light blue color for the bars
          },
          {
            type: 'scatter',
            markerType: 'circle',
            markerColor: '#005b8f', // Dark blue for circles
            markerSize: 20,
            dataPoints: dataPoints.map((point) => ({
              ...point,
              indexLabel: `${point.y === 0 ? '' : point.y}`,
              indexLabelFontSize: 12,
              indexLabelFontColor: '#fff',
              indexLabelFontFamily: 'Poppins',
            })),
          },
        ],
      };

      // Force change detection
      this.cdr.detectChanges();
    });
  }

  // chartOptions = {
  //   animationEnabled: true,
  //   title: {
  //     text: 'Leave Types',
  //   },
  //   axisY: {
  //     title: 'Number of Leaves',
  //     interval: 30,
  //   },
  //   axisX: {
  //     labelAngle: 0,
  //   },
  //   data: [
  //     {
  //       // Main column bars
  //       type: 'column',
  //       dataPoints: [
  //         {label: 'Sick', y: 60},
  //         {label: 'Casual', y: 75},
  //         {label: 'Earned', y: 40},
  //         {label: 'Alternative', y: 30},
  //         {label: 'Paternal', y: 45},
  //         {label: 'Maternal', y: 30},
  //         {label: 'Marital', y: 30},
  //       ],
  //       color: 'rgba(173, 216, 230, 0.5)', // Light blue color for the bars
  //     },
  //     {
  //       // Circles on top of each bar
  //       type: 'scatter',
  //       markerType: 'circle',
  //       markerColor: '#005b8f', // Dark blue for circles
  //       markerSize: 15,
  //       dataPoints: [
  //         {label: 'Sick', y: 60},
  //         {label: 'Casual', y: 75},
  //         {label: 'Earned', y: 40},
  //         {label: 'Alternative', y: 30},
  //         {label: 'Paternal', y: 45},
  //         {label: 'Maternal', y: 30},
  //         {label: 'Marital', y: 30},
  //       ],
  //     },
  //   ],
  // };
}
