import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-bar-chart-category-low',
  templateUrl: './bar-chart-category-low.component.html',
  styleUrls: ['./bar-chart-category-low.component.scss']
})
export class BarChartCategoryLowComponent implements OnInit, OnChanges {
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
      this.dashboardNewService.getTopEmployee(this.userId.id, 'asc', this.value).subscribe((response) => {
        // const sortedData = response.replyMessage.sort((a, b) => a.attendanceRate - b.attendanceRate);
        const sortedData = response.replyMessage?.sort((a, b) => {
          if (a.attendanceRate === b.attendanceRate) {
            return b.duration - a.duration;
          } else {
            return b.attendanceRate - a.attendanceRate;
          }

        });


        const dataPoints = sortedData.map((employee) => ({
          label: employee.employeeName, // Set the employee name as the label
          y: employee.attendanceRate,   // Set the attendanceRate as the value
        }));

        // Define chartOptions
        this.chartOptions = {
          // title: {
          //   text: 'Bottom 3 Employees by Attendance',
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

}
