import {Component, Input, OnInit} from '@angular/core';

@Component({
  selector: 'ngx-is-seen',
  templateUrl: './is-seen.component.html',
  styleUrls: ['./is-seen.component.scss']
})
export class IsSeenComponent implements OnInit {
  @Input() value: string | number;
  @Input() rowData: any;
  seen: string;

  constructor() {
  }

  ngOnInit(): void {
    this.get();
  }

  get() {
    if (this.rowData.seen) {
      this.seen = 'Seen';
    } else {
      this.seen = 'Not seen yet';
    }
  }

  colour(seen: string) {
    if (seen === 'Seen') {
      return '#02d946';
    } else {
      return '#f60404';
    }
  }
}
