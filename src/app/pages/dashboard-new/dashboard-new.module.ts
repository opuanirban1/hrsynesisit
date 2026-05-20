import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardNewComponent } from './dashboard-new/dashboard-new.component';
import {
    NbCardModule,
    NbIconModule,
    NbOptionModule,
    NbRouteTabsetModule,
    NbSelectModule,
    NbTabsetModule
} from '@nebular/theme';
import { DashboardPersonalComponent } from './dashboard-personal/dashboard-personal.component';
import {DashboardNewRoutingModule} from './dashboard-new-routing.module';
import { DashboardUiComponent } from './dashboard-ui/dashboard-ui.component';
import { HalfDonutChartComponent } from './half-donut-chart/half-donut-chart.component';
import {ChartModule} from 'angular2-chartjs';
import { BarCgartForWorkLocationComponent } from './bar-cgart-for-work-location/bar-cgart-for-work-location.component';
import { DoughnutChartForLeaveCountComponent } from './doughnut-chart-for-leave-count/doughnut-chart-for-leave-count.component';
import { DoughnutChartForCheckInTimeComponent } from './doughnut-chart-for-check-in-time/doughnut-chart-for-check-in-time.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { ManagerialDashboardComponent } from './managerial-dashboard/managerial-dashboard.component';
import { StackedChartComponent } from './stacked-chart/stacked-chart.component';
import {CanvasJSAngularChartsModule} from '@canvasjs/angular-charts';
import { LeaveChartComponent } from './leave-chart/leave-chart.component';
import { BarChartCategoryAxisComponent } from './bar-chart-category-axis/bar-chart-category-axis.component';
import {EmployeesModule} from '../employees/employees.module';
import { AreaChartComponent } from './area-chart/area-chart.component';
import { HalfDonutChartWorkHoursComponent } from './half-donut-chart-work-hours/half-donut-chart-work-hours.component';
import { BarCgartForWorkAverageLocationComponent } from './bar-cgart-for-work-average-location/bar-cgart-for-work-average-location.component';
import { BarChartCategoryLowComponent } from './bar-chart-category-low/bar-chart-category-low.component';
import {Ng2SmartTableModule} from 'ng2-smart-table';




@NgModule({
  declarations: [
    DashboardNewComponent,
    DashboardPersonalComponent,
    DashboardUiComponent,
    HalfDonutChartComponent,
    BarCgartForWorkLocationComponent,
    DoughnutChartForLeaveCountComponent,
    DoughnutChartForCheckInTimeComponent,
    ManagerialDashboardComponent,
    StackedChartComponent,
    LeaveChartComponent,
    BarChartCategoryAxisComponent,
    AreaChartComponent,
    HalfDonutChartWorkHoursComponent,
    BarCgartForWorkAverageLocationComponent,
    BarChartCategoryLowComponent],
  imports: [
    DashboardNewRoutingModule,
    CommonModule,
    NbTabsetModule,
    NbCardModule,
    NbRouteTabsetModule,
    NbIconModule,
    ChartModule,
    ReactiveFormsModule,
    CanvasJSAngularChartsModule,
    EmployeesModule,
    Ng2SmartTableModule,
    FormsModule,
    NbOptionModule,
    NbSelectModule,
  ],
  exports: [
    HalfDonutChartComponent,
    BarCgartForWorkLocationComponent,
    DoughnutChartForLeaveCountComponent,
    DoughnutChartForCheckInTimeComponent
  ]
})
export class DashboardNewModule { }
