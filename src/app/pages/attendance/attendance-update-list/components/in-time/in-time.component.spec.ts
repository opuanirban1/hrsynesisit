import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InTimeComponent } from './in-time.component';

describe('InTimeComponent', () => {
  let component: InTimeComponent;
  let fixture: ComponentFixture<InTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InTimeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
