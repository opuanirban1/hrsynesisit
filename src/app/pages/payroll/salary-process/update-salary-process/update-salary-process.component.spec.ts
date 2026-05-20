import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateSalaryProcessComponent } from './update-salary-process.component';

describe('UpdateSalaryProcessComponent', () => {
  let component: UpdateSalaryProcessComponent;
  let fixture: ComponentFixture<UpdateSalaryProcessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateSalaryProcessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateSalaryProcessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
