import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

@Component({
  selector: 'ngx-project-name',
  templateUrl: './project-name.component.html',
  styleUrls: ['./project-name.component.scss']
})
export class ProjectNameComponent implements OnInit {
  renderValue: string;
  serviceUrl: string;
  @Input() value: boolean;
  @Input() rowData: any;
  @Output() customEvent = new EventEmitter<string>();


  constructor() {
  }

  ngOnInit(): void {
  }

  emitCustomEvent() {
    this.customEvent.emit('Custom event data');
  }

}
