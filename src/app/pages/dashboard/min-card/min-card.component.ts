import {Component, ElementRef, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-min-card',
  templateUrl: './min-card.component.html',
  styleUrls: ['./min-card.component.scss'],
})
export class MinCardComponent implements OnInit {
  title: string;
  @Input('balance') balance: number;
  @Input('spend') spend: number;
  icon: string;
  status: string;

  constructor(private elementRef: ElementRef) {
    this.title = elementRef.nativeElement.getAttribute('title');
    this.balance = elementRef.nativeElement.getAttribute('balance');
    this.spend = elementRef.nativeElement.getAttribute('spend');
    this.icon = elementRef.nativeElement.getAttribute('icon');
    this.status = elementRef.nativeElement.getAttribute('status');
  }

  ngOnInit(): void {
  }


}
