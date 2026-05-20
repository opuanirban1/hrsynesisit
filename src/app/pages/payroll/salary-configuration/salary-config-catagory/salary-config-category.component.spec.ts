import {ComponentFixture, TestBed} from '@angular/core/testing';

import {SalaryConfigCategoryComponent} from './salary-config-category.component';

describe('SalaryConfigCatagoryComponent', () => {
  let component: SalaryConfigCategoryComponent;
  let fixture: ComponentFixture<SalaryConfigCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SalaryConfigCategoryComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SalaryConfigCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
