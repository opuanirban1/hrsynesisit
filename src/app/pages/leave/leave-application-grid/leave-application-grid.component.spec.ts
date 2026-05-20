import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveApplicationGridComponent } from './leave-application-grid.component';

describe('LeaveApplicationGridComponent', () => {
  let component: LeaveApplicationGridComponent;
  let fixture: ComponentFixture<LeaveApplicationGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeaveApplicationGridComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveApplicationGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

