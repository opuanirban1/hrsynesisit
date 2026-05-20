import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryConfigFixedComponent } from './salary-config-fixed.component';

describe('SalaryConfigFixedComponent', () => {
  let component: SalaryConfigFixedComponent;
  let fixture: ComponentFixture<SalaryConfigFixedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalaryConfigFixedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SalaryConfigFixedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
