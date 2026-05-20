import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-bar-chart-category-axis',
  templateUrl: './bar-chart-category-axis.component.html',
  styleUrls: ['./bar-chart-category-axis.component.scss'],
})
export class BarChartCategoryAxisComponent implements OnInit, OnChanges {
  @ViewChild(ChartComponent) chart: ChartComponent;
  @Input() value: number = null;
  userId: any;
  chartOptions: any;

  constructor(private authService: AuthenticationService,
              private dashboardNewService: DashboardNewService) {
    this.userId = authService.getUser();
  }
  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['value'] && changes['value'].currentValue !== undefined) {
      this.value = changes['value'].currentValue;
      this.dashboardNewService.getTopEmployee(this.userId.id, 'desc', this.value).subscribe((response) => {
        // const sortedData = response.replyMessage.sort((a, b) => a.duration - b.duration);
        const sortedData = response.replyMessage?.sort((a, b) => {
          if (a.attendanceRate === b.attendanceRate) {
            return a.duration - b.duration;
          } else {
            return a.attendanceRate - b.attendanceRate;
          }

        });

        const dataPoints = sortedData.map((employee) => ({
          label: employee.employeeName, // Set the employee name as the label
          y: employee.attendanceRate,   // Set the attendanceRate as the value
        }));

        // Define chartOptions
        this.chartOptions = {
          // title: {
          //   text: 'Top 3 Employees by Attendance',
          // },
          animationEnabled: true,
          axisY: {
            includeZero: true,
            maximum: 100,
            suffix: '%', // Showing as percentage
          },
          data: [
            {
              type: 'bar', // Bar chart type
              indexLabel: '{y}%', // Showing the percentage value on top of the bar
              yValueFormatString: '###', // Formatting the percentage
              dataPoints: dataPoints, // Use the dynamically mapped data points
            },
          ],
        };
        this.chart?.chart?.update();
      });
    }
  }

  // chart: any;
  //
  // chartOptions = {
  //   title: {
  //     text: 'Total Impressions by Platforms',
  //   },
  //   animationEnabled: true,
  //   axisY: {
  //     includeZero: true,
  //     suffix: 'K',
  //   },
  //   data: [{
  //     type: 'bar',
  //     indexLabel: '{y}',
  //     yValueFormatString: '#,###K',
  //     dataPoints: [
  //       { label: 'Snapchat', y: 15 },
  //       { label: 'Instagram', y: 20 },
  //       { label: 'YouTube', y: 24 },
  //       { label: 'Twitter', y: 29 },
  //       { label: 'Facebook', y: 73 },
  //     ],
  //   }],
  // };
}
