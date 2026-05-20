import {ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {DailyAttendance} from '../dashboard-model';
import {ChartComponent} from 'angular2-chartjs';

@Component({
  selector: 'ngx-area-chart',
  templateUrl: './area-chart.component.html',
  styleUrls: ['./area-chart.component.scss'],
})
export class AreaChartComponent implements OnInit, OnChanges {
  @ViewChild(ChartComponent) chart: ChartComponent;
  @Input() value: number = null;
  userId: any;
  dailyAttendanceList: DailyAttendance[] = [];
  dailyAttendance: DailyAttendance = new DailyAttendance();
  dailyAttendances: any[] = [];
  year = new Date().getFullYear();
  chartOptions: any;

  constructor(private authService: AuthenticationService,
              private dashboardNewService: DashboardNewService,
              private cdr: ChangeDetectorRef) {
    this.userId = authService.getUser();
  }

  ngOnInit(): void {
    // this.initializeChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    // this.initializeChart();
    if (changes['value'] && changes['value'].currentValue !== undefined) {
      this.value = changes['value'].currentValue;
      this.getDailyAttendance();
    }
  }

  // chartOptions = {
  //   animationEnabled: true,
  //   title: {
  //     text: 'Music Album Sales by Year',
  //   },
  //   axisY: {
  //     title: 'Percentage',
  //     suffix: '%',
  //     maximum: 100,
  //     minimum: 0,
  //   },
  //   data: [{
  //     type: 'splineArea',
  //     color: 'rgba(54,158,173,.7)',
  //     xValueFormatString: 'YYYY',
  //     dataPoints: [
  //       {x: new Date(2004, 0), y: 2506000},
  //       {x: new Date(2005, 0), y: 2798000},
  //       {x: new Date(2006, 0), y: 3386000},
  //       {x: new Date(2007, 0), y: 6944000},
  //       {x: new Date(2008, 0), y: 6026000},
  //       {x: new Date(2009, 0), y: 2394000},
  //       {x: new Date(2010, 0), y: 1872000},
  //       {x: new Date(2011, 0), y: 2140000},
  //       {x: new Date(2012, 0), y: 7289000},
  //       {x: new Date(2013, 0), y: 4830000},
  //       {x: new Date(2014, 0), y: 2009000},
  //       {x: new Date(2015, 0), y: 2840000},
  //       {x: new Date(2016, 0), y: 2396000},
  //       {x: new Date(2017, 0), y: 1613000},
  //       {x: new Date(2018, 0), y: 2821000},
  //       {x: new Date(2019, 0), y: 2000000},
  //       {x: new Date(2020, 0), y: 1397000},
  //     ],
  //   }],
  // };
  initializeChart() {
    this.chartOptions = {
      animationEnabled: true,
      title: {
        text: 'Attendance Ratio Over Time',
      },
      axisY: {
        title: 'Attendance Ratio',
        suffix: '%',
        maximum: 100,
        minimum: 0,
      },
      axisX: {
        labelAngle: -45,
        valueFormatString: '######', // Format X-axis labels
      },
      data: [
        {
          type: 'splineArea',
          color: 'rgba(54,158,173,.7)',
          dataPoints: [],
        },
      ],
    };
  }

  getDailyAttendance() {
    this.dashboardNewService.getDailyAttendance(this.userId?.id, this.value).subscribe(data => {
      this.dailyAttendances = data.replyMessage;

      const dataPoints = data.replyMessage.map((item) => ({
        label: item.key, // Convert key to Date object
        y: item.attendanceRatio, // Use attendanceRatio as y value
      }));
      this.chartOptions = {
        animationEnabled: true,
        title: {
          text: 'Attendance Ratio Over Time',
        },
        axisY: {
          title: 'Attendance Ratio',
          suffix: '%',
          maximum: 100,
          minimum: 0,
        },
        axisX: {
          labelAngle: -45,
          valueFormatString: '######', // Format X-axis labels
        },
        data: [
          {
            type: 'splineArea',
            color: 'rgba(54,158,173,.7)',
            dataPoints: [...dataPoints.map((point) => ({
              ...point,
              indexLabel: `${point.y === 0 ? '' : point.y + '%'}`, // Display the y value as a label
              indexLabelFontSize: 12,
              indexLabelFontColor: '#000', // Black color for the label
            }))],
          },
        ],
      };
      this.chart?.chart?.update();


      // this.chartOptions.data[0].dataPoints = [...dataPoints];
      // Define chart options
      // this.chartOptions = {
      //   animationEnabled: true,
      //   title: {
      //     text: 'Attendance Ratio Over Time',
      //   },
      //   axisY: {
      //     title: 'Attendance Ratio',
      //     suffix: '%',
      //     maximum: 100,
      //     minimum: 0,
      //   },
      //   axisX: {
      //     labelAngle: -45,
      //     valueFormatString: '######', // Format X-axis labels
      //   },
      //   data: [
      //     {
      //       type: 'splineArea',
      //       color: 'rgba(54,158,173,.7)',
      //       dataPoints: dataPoints,
      //     },
      //   ],
      // };
    });
  }

}
