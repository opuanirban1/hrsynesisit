import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';

import {NoticeBoardRoutingModule} from './notice-board-routing.module';
import {NoticeBoardComponent} from './notice-board/notice-board.component';
import {
  NbButtonModule,
  NbCardModule,
  NbIconModule,
  NbInputModule,
  NbOptionModule,
  NbSelectModule, NbTooltipModule
} from "@nebular/theme";
import {ReactiveFormsModule} from "@angular/forms";
import {Ng2SmartTableModule} from "ng2-smart-table";
import {NoticeDownloadComponent} from './notice-download/notice-download.component';
import {NoticeStatusButtonComponent} from './notice-status-button/notice-status-button.component';


@NgModule({
  declarations: [
    NoticeBoardComponent,
    NoticeDownloadComponent,
    NoticeStatusButtonComponent
  ],
  imports: [
    CommonModule,
    NoticeBoardRoutingModule,
    NbCardModule,
    ReactiveFormsModule,
    NbOptionModule,
    NbSelectModule,
    NbInputModule,
    NbIconModule,
    NbButtonModule,
    Ng2SmartTableModule,
    NbTooltipModule
  ]
})
export class NoticeBoardModule {
}
