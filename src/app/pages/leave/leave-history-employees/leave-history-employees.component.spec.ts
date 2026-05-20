import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveHistoryEmployeesComponent } from './leave-history-employees.component';

describe('LeaveHistoryEmployeesComponent', () => {
  let component: LeaveHistoryEmployeesComponent;
  let fixture: ComponentFixture<LeaveHistoryEmployeesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeaveHistoryEmployeesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveHistoryEmployeesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
