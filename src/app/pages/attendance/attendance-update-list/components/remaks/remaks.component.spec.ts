import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemaksComponent } from './remaks.component';

describe('RemaksComponent', () => {
  let component: RemaksComponent;
  let fixture: ComponentFixture<RemaksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RemaksComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RemaksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
