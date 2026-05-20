import {Component, OnInit} from '@angular/core';
import {NbColorHelper, NbThemeService} from '@nebular/theme';
import {ApiUrlService} from '../../../services/shared-services/api-url.service';
import {ApiService} from '../../../services/shared-services/api.service';
import {ChartData} from './pip-chart.model';

@Component({
  selector: 'ngx-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
})
export class PieChartComponent implements OnInit {

  options: any;
  themeSubscription: any;
  pieChartLabel: string[] = ['GP', 'BL', 'ROBI', 'TELETALK'];
  chartData: ChartData[];
  serviceUrl: String;

  constructor(private _theme: NbThemeService,
              private apiService: ApiService,
              private apiUrlService: ApiUrlService) {
    this.apiUrlService.getUrl().subscribe(x => {
      this.serviceUrl = x.url;
    });
  }

  ngOnInit(): void {
    this.getCountAllDepartmentEmployee();
  }


  getCountAllDepartmentEmployee() {
    this.apiService.get(this.serviceUrl + '/count-all-department-employee').subscribe(
      (x) => {
        this.chartData = x.replyMessage;
        this.loadPieChart();
      },
      (error) => {
      },
    );
  }

  loadPieChart() {
    this.themeSubscription = this._theme.getJsTheme().subscribe(config => {

      console.log(config);
      const colors = config?.variables;
      const echarts: any = config.variables?.echarts;

      this.options = {
        color: [colors.warningLight, colors.infoLight, colors.dangerLight, colors.successLight, colors.primaryLight],
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b} : {c} ({d}%)',
        },
        series: [
          {
            name: 'Department:',
            type: 'pie',
            radius: '80%',
            center: ['50%', '50%'],
            data: this.chartData,
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: echarts?.itemHoverShadowColor,
              },
            },
            label: {
              normal: {
                textStyle: {
                  color: echarts?.textColor,
                },
              },
            },
            labelLine: {
              normal: {
                lineStyle: {
                  color: echarts?.axisLineColor,
                },
              },
            },
          },
        ],
      };
    });
  }

}
