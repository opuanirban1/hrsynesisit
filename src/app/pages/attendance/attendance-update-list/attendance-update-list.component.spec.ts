import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceUpdateListComponent } from './attendance-update-list.component';

describe('AttendanceUpdateListComponent', () => {
  let component: AttendanceUpdateListComponent;
  let fixture: ComponentFixture<AttendanceUpdateListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AttendanceUpdateListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AttendanceUpdateListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
