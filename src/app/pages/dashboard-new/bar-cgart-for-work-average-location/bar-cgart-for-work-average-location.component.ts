import {Component, OnInit} from '@angular/core';
import {DashboardNewService} from '../../../services/module-based-services/dashboard-new.service';
import {AuthenticationService} from '../../../authentication/authentication.service';

interface FontSizes {
  title: number;
  axis: number;
  legend: number;
  tooltip: number;
  indexLabel: {
    small: number;
    medium: number;
    large: number;
  };
}

interface ChartDataSeries {
  name: string;
  color: string;
  percentageKey: string;
  indexLabelThreshold: number;
}

@Component({
  selector: 'ngx-bar-cgart-for-work-average-location',
  templateUrl: './bar-cgart-for-work-average-location.component.html',
  styleUrls: ['./bar-cgart-for-work-average-location.component.scss']
})
export class BarCgartForWorkAverageLocationComponent implements OnInit {
  user: any;
  chartOptions: any;

  private readonly BREAKPOINTS = {
    SMALL: 768,
    TABLET: 1024
  };

  private readonly CHART_SERIES: ChartDataSeries[] = [
    { name: 'Work From Office', color: '#004B8D', percentageKey: 'workFromOfficePercentage', indexLabelThreshold: 0 },
    { name: 'Work From Home', color: '#0074D9', percentageKey: 'workFromHomePercentage', indexLabelThreshold: 1 },
    { name: 'On Leave', color: '#4192D9', percentageKey: 'onLeavePercentage', indexLabelThreshold: 1 },
    { name: 'Client Meeting', color: '#7ABAF2', percentageKey: 'clientMeetingPercentage', indexLabelThreshold: 1 },
    { name: 'Absent', color: '#D94A1E', percentageKey: 'absentRatioPercentage', indexLabelThreshold: 0 }
  ];

  constructor(
    private dashboardNewService: DashboardNewService,
    private authService: AuthenticationService
  ) {
    this.user = authService.getUser();
  }

  ngOnInit(): void {
    this.dashboardNewService.getAverageWorkLocationCount(this.user.id).subscribe(data => {
      const replyMessage = data.replyMessage;
      const months = replyMessage?.key?.map((month) => new Date(month));
      const fontSizes = this.getResponsiveFontSizes();

      this.chartOptions = {
        animationEnabled: true,
        title: {
          text: `Work Location Distribution - ${new Date().getFullYear()}`,
          fontSize: fontSizes.title,
        },
        axisX: {
          tickThickness: 0,
          interval: 1,
          intervalType: 'month',
          valueFormatString: 'MMM',
          labelFontSize: fontSizes.axis,
        },
        toolTip: {
          shared: true,
          fontSize: fontSizes.tooltip,
        },
        axisY: {
          lineThickness: 0,
          tickThickness: 0,
          interval: 20,
          suffix: '%',
          labelFontSize: fontSizes.axis,
        },
        legend: {
          verticalAlign: 'center',
          horizontalAlign: 'right',
          reversed: true,
          fontSize: fontSizes.legend,
        },
        data: this.createChartDataSeries(replyMessage, months, fontSizes),
      };
    });
  }

  private getResponsiveFontSizes(): FontSizes {
    const width = window.innerWidth;
    const isSmallDevice = width <= this.BREAKPOINTS.SMALL;
    const isTablet = width > this.BREAKPOINTS.SMALL && width <= this.BREAKPOINTS.TABLET;

    return {
      title: isSmallDevice ? 14 : isTablet ? 16 : 20,
      axis: isSmallDevice ? 9 : isTablet ? 10 : 12,
      legend: isSmallDevice ? 9 : isTablet ? 10 : 12,
      tooltip: isSmallDevice ? 10 : 12,
      indexLabel: {
        small: isSmallDevice ? 4 : isTablet ? 4 : 5,
        medium: isSmallDevice ? 7 : isTablet ? 8 : 10,
        large: isSmallDevice ? 8 : isTablet ? 10 : 12,
      }
    };
  }

  private createChartDataSeries(replyMessage: any, months: Date[], fontSizes: FontSizes): any[] {
    return this.CHART_SERIES.map((series, seriesIndex) => {
      const percentage = replyMessage[series.percentageKey];
      
      // Determine font size based on series index
      let indexLabelSize: number;
      if (seriesIndex === 0) { // Work From Office
        indexLabelSize = fontSizes.indexLabel.large;
      } else if (seriesIndex === 2 || seriesIndex === 4) { // On Leave or Absent
        indexLabelSize = fontSizes.indexLabel.medium;
      } else { // Work From Home or Client Meeting
        indexLabelSize = fontSizes.indexLabel.small;
      }

      return {
        name: series.name,
        showInLegend: true,
        type: 'stackedColumn100',
        color: series.color,
        dataPoints: months?.map((month, index) => {
          const value = percentage[index];
          const shouldShowLabel = series.indexLabelThreshold === 0 
            ? value !== 0 
            : value >= series.indexLabelThreshold;

          return {
            x: month,
            y: value,
            indexLabel: shouldShowLabel ? `${value}%` : '',
            indexLabelFontSize: indexLabelSize,
            indexLabelFontColor: '#fff',
          };
        }),
      };
    });
  }
}
