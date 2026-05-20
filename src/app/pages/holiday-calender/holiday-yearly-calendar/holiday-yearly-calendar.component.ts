import { Component, OnInit, Input } from '@angular/core';
import { CalendarService } from '../../../services/shared-services/calendar.service';

@Component({
  selector: 'ngx-holiday-yearly-calendar',
  templateUrl: './holiday-yearly-calendar.component.html',
  styleUrls: ['./holiday-yearly-calendar.component.scss']
})
export class HolidayYearlyCalendarComponent implements OnInit {
  @Input() holidays: { date: string, description: string }[] = [];
  dateRange: { from: string; to: string } | null = null;

  public currentDate: Date = new Date();
  public currentMonth: number;
  public currentYear: number;
  public monthDays: number[][] = [];
  public months: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  constructor(private calendarService: CalendarService) {
    this.currentMonth = this.currentDate.getMonth();
    this.currentYear = this.currentDate.getFullYear();
  }

  ngOnInit(): void {
    this.generateCalendar();
    this.calendarService.dateRange$.subscribe((range) => {
      this.dateRange = range;
      if (range?.from) {
        const fromDate = new Date(range.from);
        this.focusOnDate(fromDate);
      }
      this.generateCalendar();
    });
  }

  focusOnDate(date: Date): void {
    this.currentMonth = date.getMonth();
    this.currentYear = date.getFullYear();
  }

  generateCalendar(): void {
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const firstDayIndex = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const days: number[][] = [];
    let week: number[] = [];

    // Fill initial blank spaces
    for (let i = 0; i < firstDayIndex; i++) {
      week.push(0);
    }

    // Fill days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      if (week.length === 7) {
        days.push(week);
        week = [];
      }
      week.push(day);
    }

    // Fill remaining blank spaces
    while (week.length < 7) {
      week.push(0);
    }
    days.push(week);

    this.monthDays = days;
  }

  changeMonth(offset: number): void {
    this.currentMonth += offset;

    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }

    this.generateCalendar();
  }

  isHoliday(day: number): string | null {
    const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const holiday = this.holidays.find(holiday => holiday.date === dateStr);
    return holiday ? holiday.description : null;
  }

  isToday(day: number): boolean {
    const today = new Date();
    return (
      day === today.getDate() &&
      this.currentMonth === today.getMonth() &&
      this.currentYear === today.getFullYear()
    );
  }

  isWithinRange(day: number): boolean {
    if (!this.dateRange) return false;

    const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const currentDate = new Date(dateStr);
    const fromDate = new Date(this.dateRange.from);
    const toDate = new Date(this.dateRange.to);

    return currentDate >= fromDate && currentDate <= toDate;
  }

}
