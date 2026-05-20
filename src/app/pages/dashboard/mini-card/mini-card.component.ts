import {Component, ElementRef, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-mini-card',
  templateUrl: './mini-card.component.html',
  styleUrls: ['./mini-card.component.scss'],
})
export class MiniCardComponent implements OnInit {

  title: string;
  @Input('count') count: number;
  icon: string;
  status: string;

  constructor(private elementRef: ElementRef) {
    this.title = elementRef.nativeElement.getAttribute('title');
    this.count = elementRef.nativeElement.getAttribute('count');
    this.icon = elementRef.nativeElement.getAttribute('icon');
    this.status = elementRef.nativeElement.getAttribute('status');
  }

  ngOnInit(): void {
  }

}
