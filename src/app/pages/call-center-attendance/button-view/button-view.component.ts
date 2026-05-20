import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';
import { AuthenticationService } from '../../../authentication/authentication.service';

@Component({
  selector: 'ngx-button-view',
  template: `
    <button class="btn btn-primary" 
            (click)="onClick()"
            *ngIf="hasEditPermission()">
      Edit
    </button>
  `,
  styles: [`
    .btn-primary {
      background-color: #08558b;
      color: white;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      border: none;
      border-radius: 0.25rem;
      cursor: pointer;
    }

    .btn-primary:hover {
      background-color: #064670;
    }
  `]
})
export class ButtonViewComponent implements ViewCell, OnInit {
  @Input() value: string | number;
  @Input() rowData: any;
  @Output() edit: EventEmitter<any> = new EventEmitter();

  currentUserId: number = null;

  constructor(private authService: AuthenticationService) {
    const user = this.authService.getUser();
    this.currentUserId = user ? +user.id : null;
  }

  hasEditPermission(): boolean {
    return [10181, 10182].includes(this.currentUserId);
  }

  ngOnInit() {
  }

  onClick() {
    if (this.hasEditPermission()) {
      this.edit.emit(this.rowData);
    }
  }
} 