import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoticeDownloadComponent } from './notice-download.component';

describe('NoticeDownloadComponent', () => {
  let component: NoticeDownloadComponent;
  let fixture: ComponentFixture<NoticeDownloadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NoticeDownloadComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NoticeDownloadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
