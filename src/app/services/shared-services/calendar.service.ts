import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CalendarService {

  constructor() { }

  private dateRangeSource = new BehaviorSubject<{ from: string; to: string } | null>(null);
  dateRange$ = this.dateRangeSource.asObservable();

  updateDateRange(dateRange: { from: string; to: string } | null): void {
    
    this.dateRangeSource.next(dateRange);
  }
}
