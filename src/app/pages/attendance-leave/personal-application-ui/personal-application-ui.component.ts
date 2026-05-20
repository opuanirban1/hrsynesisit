import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-personal-application-ui',
  templateUrl: './personal-application-ui.component.html',
  styleUrls: ['./personal-application-ui.component.scss']
})
export class PersonalApplicationUiComponent implements OnInit {

  isModalOpen= false;
  isModalOpenLeaveBalance= false;
  casualCheck:boolean = false;
  sickCheck:boolean = false;
  earnedCheck:boolean = false;
  alternativeCheck:boolean = false;
  otherleavDescreption:boolean = false;
  matermonialCheck:boolean = false;
  paternalCheck:boolean = false;
  withoutpayCheck:boolean = false;
  dateInputDiv:boolean = false;

  constructor() { }

  ngOnInit(): void {
  }


  openModal(){
    this.isModalOpen = true;
  }

  closeModal(){
    this.isModalOpen = false;
  }


  leaveBox(){
    this.casualCheck=true;
    this.otherleavDescreption=false;
    this.dateInputDiv=true;
  }

  sickleaveBox(){
    this.sickCheck=true;
    this.otherleavDescreption=false;
    this.dateInputDiv=true;
  }

  earnedleaveBox(){
    this.earnedCheck=true;
    this.otherleavDescreption=false;
    this.dateInputDiv=true;
  }

  alternativeleaveBox(){
    this.alternativeCheck=true;
    this.otherleavDescreption=false;
    this.dateInputDiv=true;
  }

  otherLeave(){
    this.otherleavDescreption=true;
  }

  matermonialDiv(){
    this.matermonialCheck=true;
  }
  paternalDiv(){
    this.paternalCheck=true;
  }
  withoutpayDiv(){
    this.withoutpayCheck=true;
  }

}
