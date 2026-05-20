import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryConfigListComponent } from './salary-config-list.component';

describe('SalaryConfigListComponent', () => {
  let component: SalaryConfigListComponent;
  let fixture: ComponentFixture<SalaryConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalaryConfigListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SalaryConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
