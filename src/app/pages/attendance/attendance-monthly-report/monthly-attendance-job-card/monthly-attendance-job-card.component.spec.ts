import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyAttendanceJobCardComponent } from './monthly-attendance-job-card.component';

describe('MonthlyAttendanceJobCardComponent', () => {
  let component: MonthlyAttendanceJobCardComponent;
  let fixture: ComponentFixture<MonthlyAttendanceJobCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonthlyAttendanceJobCardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MonthlyAttendanceJobCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
