import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-show-date',
  templateUrl: './show-date.component.html',
  styleUrls: ['./show-date.component.scss']
})
export class ShowDateComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: any;
  @Input() rowData: any;

  constructor() {
  }

  ngOnInit(): void {
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options = {weekday: 'long', day: 'numeric', month: 'short'};
    const day = this.getMonthName(dateString);
    const year = date.getFullYear();
    const ordinalSuffix = this.getOrdinalSuffix(date.getDate());
    return `${ordinalSuffix} ${day}, ${year}`;
  }

  getOrdinalSuffix(day: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const relevantDigits = (day < 30) ? day % 20 : day % 30;
    const suffix = (relevantDigits <= 3) ? suffixes[relevantDigits] : suffixes[0];
    return `${day}${suffix}`;
  }

  getMonthName(dateString: string): string {
    const date = new Date(dateString);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthIndex = date.getMonth();
    return months[monthIndex];
  }

}
