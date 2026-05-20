import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-attendance-requests-ui',
  templateUrl: './attendance-requests-ui.component.html',
  styleUrls: ['./attendance-requests-ui.component.scss']
})
export class AttendanceRequestsUiComponent implements OnInit {
  isModalOpen= false;
  constructor() { }

  ngOnInit(): void {
  }


  openModal(){
    this.isModalOpen = true;
  }

  closeModal(){
    this.isModalOpen = false;
  }
}
