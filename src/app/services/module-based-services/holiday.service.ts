import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {NbDateService} from '@nebular/theme';
import {AlertService} from '../shared-services/alert.service';
import {ApiUrlService} from '../shared-services/api-url.service';
import {ApiService} from '../shared-services/api.service';
import {API_URLS} from '../../constants/api-urls';

@Injectable({
  providedIn: 'root'
})
export class HolidayService {

  serviceUrl: string = '';

  constructor(
    private apiService: ApiService,
    private apiUrlService: ApiUrlService
  ) {
    this.apiUrlService.getUrl().subscribe((x) => {
      this.serviceUrl = x.url;
    });

  }

  saveHoliday(value: any) {
    return this.apiService.post(this.serviceUrl + API_URLS.HOLIDAY.COMMON_URL, value);
  }

  getAllHolidays() {
    return this.apiService.get(this.serviceUrl + API_URLS.HOLIDAY.COMMON_URL);
  }

  getHolidaysListNextThreeMonth() {
    return this.apiService.get(this.serviceUrl + API_URLS.HOLIDAY.HOLIDAY_NEXT_THREE_MONTH);
  }

  getHolidaysBetween(startDate: string, endDate: string) {
    const url = `${this.serviceUrl}${API_URLS.HOLIDAY.MONTHLY_HOLIDAYS}?startDate=${startDate}&endDate=${endDate}`;
    return this.apiService.get(url);
  }

  getHolidayBydatewise(value: any) {
    return this.apiService.get(this.serviceUrl + API_URLS.HOLIDAY.DATE_WISE_HOLIDAYS, value);
  }

}
