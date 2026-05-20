import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HrOfficialComponent } from './hr-official.component';

describe('HrOfficialComponent', () => {
  let component: HrOfficialComponent;
  let fixture: ComponentFixture<HrOfficialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HrOfficialComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HrOfficialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
