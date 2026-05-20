import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyAttendanceOfAllEmployeeComponent } from './monthly-attendance-of-all-employee.component';

describe('MonthlyAttendanceOfAllEmployeeComponent', () => {
  let component: MonthlyAttendanceOfAllEmployeeComponent;
  let fixture: ComponentFixture<MonthlyAttendanceOfAllEmployeeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MonthlyAttendanceOfAllEmployeeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MonthlyAttendanceOfAllEmployeeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
