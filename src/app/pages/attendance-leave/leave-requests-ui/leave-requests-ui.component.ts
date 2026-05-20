import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-leave-requests-ui',
  templateUrl: './leave-requests-ui.component.html',
  styleUrls: ['./leave-requests-ui.component.scss']
})
export class LeaveRequestsUiComponent implements OnInit {

  isModalOpen= false;
  isModalOpenLeaveBalance= false;
  constructor() { }

  ngOnInit(): void {
  }


  openModal(){
    this.isModalOpen = true;
  }

  closeModal(){
    this.isModalOpen = false;
  }

  openModalLeaveBalance(){
    this.isModalOpenLeaveBalance = true;
  }

  closeModalLeaveBalance(){
    this.isModalOpenLeaveBalance = false;
  }
}
