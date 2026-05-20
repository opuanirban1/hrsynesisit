import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HolidayYearlyCalendarComponent } from './holiday-yearly-calendar.component';

describe('HolidayYearlyCalendarComponent', () => {
  let component: HolidayYearlyCalendarComponent;
  let fixture: ComponentFixture<HolidayYearlyCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HolidayYearlyCalendarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HolidayYearlyCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
