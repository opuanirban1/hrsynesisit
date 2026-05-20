import {Component, Input, OnInit} from '@angular/core';
import {Router} from '@angular/router';

@Component({
  selector: 'ngx-link',
  templateUrl: './link.component.html',
  styleUrls: ['./link.component.scss']
})
export class LinkComponent implements OnInit {

  public linkText: string;
  public id: number;

  constructor(private router: Router) {
  }

  @Input()
  public value: string;

  @Input()
  rowData: any;

  ngOnInit() {
    this.linkText = this.value;
    this.id = this.rowData.id;
  }

  redirectToView() {
    sessionStorage.setItem('employeeViewId', String(this.id));
    this.router.navigate(['/pages/employees/profile/view']);
  }
}
