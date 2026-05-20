import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LeaveSharedService {
  private employeeIdSource = new Subject<string>();

  employeeId$ = this.employeeIdSource.asObservable();

  // Call this method to pass the employee ID to other components
  emitEmployeeId(employeeId: string) {
    this.employeeIdSource.next(employeeId);
  }

  constructor() { }
}
