import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganoChildComponent } from './organo-child.component';

describe('OrganoChildComponent', () => {
  let component: OrganoChildComponent;
  let fixture: ComponentFixture<OrganoChildComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganoChildComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganoChildComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
