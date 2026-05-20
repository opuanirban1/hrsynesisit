import { Component, OnInit } from '@angular/core';


@Component({
  selector: 'ngx-attendance-information-ui',
  templateUrl: './attendance-information-ui.component.html',
  styleUrls: ['./attendance-information-ui.component.scss']
})
export class AttendanceInformationUiComponent implements OnInit {

  filterDivArea:boolean = false;
  profileInformationMainDiv:boolean = false;
  listDataMainDiv:boolean = true;
  jobCardMaidDiv:boolean = true;
  analyticsMaidDiv:boolean = false;
  historyMaidDiv:boolean = false;
  customers: any[] = [];
  constructor() { }

  ngOnInit(): void {
    this.customers = [
      { name: 'John Doe', email: 'john.doe@example.com', phone: '123-456-7890' },
      { name: 'Jane Smith', email: 'jane.smith@example.com', phone: '098-765-4321' },
      { name: 'Sam Wilson', email: 'sam.wilson@example.com', phone: '456-789-1234' },
      { name: 'Mary Brown', email: 'mary.brown@example.com', phone: '321-654-0987' },
      { name: 'John Doe', email: 'john.doe@example.com', phone: '123-456-7890' },
      { name: 'Jane Smith', email: 'jane.smith@example.com', phone: '098-765-4321' },
      { name: 'Sam Wilson', email: 'sam.wilson@example.com', phone: '456-789-1234' },
      { name: 'Mary Brown', email: 'mary.brown@example.com', phone: '321-654-0987' },
    ];
  }

  filterDivButton(){
    this.filterDivArea = true;
  }

  backListButton(){
    this.listDataMainDiv = true;
    this.profileInformationMainDiv = false;
  }

  showDetailsInfo(){
    this.listDataMainDiv = false;
    this.profileInformationMainDiv = true;
  }

  jobCardButton(){
    this.jobCardMaidDiv = true;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = false;
  }
  analyticsButton(){
    this.jobCardMaidDiv = false;
    this.analyticsMaidDiv = true;
    this.historyMaidDiv = false;
  }
  historyButton(){
    this.jobCardMaidDiv = false;
    this.analyticsMaidDiv = false;
    this.historyMaidDiv = true;
  }
}
