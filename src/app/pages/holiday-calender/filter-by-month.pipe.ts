import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterByMonth'
})
export class FilterByMonthPipe implements PipeTransform {

  transform(holidays: { date: string, description: string }[], month: string, year: number): any {
    const monthIndex = new Date(`${month} 1, ${year}`).getMonth();
    return holidays.filter(holiday => {
      const holidayDate = new Date(holiday.date);
      return holidayDate.getMonth() === monthIndex && holidayDate.getFullYear() === year;
    });
  }

}
