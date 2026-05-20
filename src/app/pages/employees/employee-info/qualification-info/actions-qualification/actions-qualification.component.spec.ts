import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionsQualificationComponent } from './actions-qualification.component';

describe('ActionsQualificationComponent', () => {
  let component: ActionsQualificationComponent;
  let fixture: ComponentFixture<ActionsQualificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActionsQualificationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActionsQualificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
