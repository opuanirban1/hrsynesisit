import { TestBed } from '@angular/core/testing';

import { LeaveSharedService } from './leave-shared.service';

describe('LeaveService', () => {
  let service: LeaveSharedService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LeaveSharedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
