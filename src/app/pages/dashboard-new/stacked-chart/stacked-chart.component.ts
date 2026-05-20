import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../authentication/authentication.service';
import {AlertService} from '../../../services/shared-services/alert.service';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {HttpClient, HttpParams} from '@angular/common/http';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {API_URLS} from '../../../constants/api-urls';

@Component({
  selector: 'ngx-stacked-chart',
  templateUrl: './stacked-chart.component.html',
  styleUrls: ['./stacked-chart.component.scss'],
})
export class StackedChartComponent implements OnInit {
  userId: any;
  serviceUrl: string = '';
  chartOptions: any;

  constructor(private dashboardNewService: DashboardNewService,
              private http: HttpClient,
              private apiUrlService: ApiUrlService,
              private alertService: AlertService,
              private cdr: ChangeDetectorRef,
              private authService: AuthenticationService) {
    this.userId = authService.getUser();
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });
    // this.getArrivalPattern();
  }

  ngOnInit(): void {
    this.dashboardNewService.getArrivalPattern(this.userId.id).subscribe((response) => {
      const onTimeSeries = {
        type: 'stackedColumn',
        name: 'On Time',
        showInLegend: true,
        dataPoints: response.replyMessage.map((item) => ({
          label: item.day,
          y: item.ontime,
          indexLabel: `${item.ontime === 0 ? '' : item.ontime }`, // Display the y value as a label
          indexLabelFontSize: 12,
          indexLabelFontColor: '#000',
        })),
      };

      const lateSeries = {
        type: 'stackedColumn',
        name: 'Late',
        showInLegend: true,
        dataPoints: response.replyMessage.map((item) => ({
          label: item.day,
          y: item.late,
          indexLabel: `${item.late === 0 ? '' : item.late }`, // Display the y value as a label
          indexLabelFontSize: 12,
          indexLabelFontColor: '#000',
        })),
      };

      const earlySeries = {
        type: 'stackedColumn',
        name: 'Early',
        showInLegend: true,
        dataPoints: response.replyMessage.map((item) => ({
          label: item.day,
          y: item.early,
          indexLabel: `${item.early === 0 ? '' : item.early }`, // Display the y value as a label
          indexLabelFontSize: 12,
          indexLabelFontColor: '#000',
        })),
      };
      // Set the chart options dynamically based on API response
      this.chartOptions = {
        animationEnabled: true,
        toolTip: {
          shared: true,
        },
        legend: {
          horizontalAlign: 'right',
          verticalAlign: 'center',
          reversed: true,
        },
        axisY: {
          includeZero: true,
        },
        data: [onTimeSeries, lateSeries, earlySeries], // Assign the transformed data
      };
    });
  }

  getArrivalPattern() {

  }

  // chartOptions = {
  //   theme: 'dark2',
  //   title: {
  //     text: 'Platform Impressions by Quarter',
  //   },
  //   backgroundColor: '#fdfdfd',
  //   animationEnabled: true,
  //   toolTip: {
  //     shared: true,
  //   },
  //   legend: {
  //     horizontalAlign: 'right',
  //     verticalAlign: 'center',
  //     reversed: true,
  //   },
  //   axisY: {
  //     includeZero: true,
  //   },
  //   data: [{
  //     type: 'stackedColumn',
  //     name: 'Sunday',
  //     showInLegend: true,
  //     dataPoints: [
  //       { label: 'ontime', y: 19729 },
  //       { label: 'late', y: 22127 },
  //       { label: 'early', y: 12654 },
  //     ],
  //   }, {
  //     type: 'stackedColumn',
  //     name: 'Tuesday',
  //     showInLegend: true,
  //     dataPoints: [
  //       { label: 'ontime', y: 19729 },
  //       { label: 'late', y: 22127 },
  //       { label: 'early', y: 12654 },
  //     ],
  //   }, {
  //     type: 'stackedColumn',
  //     name: 'Wednesday',
  //     showInLegend: true,
  //     dataPoints: [
  //       { label: 'ontime', y: 19729 },
  //       { label: 'late', y: 22127 },
  //       { label: 'early', y: 12654 },
  //     ],
  //   }],
  // };
}
