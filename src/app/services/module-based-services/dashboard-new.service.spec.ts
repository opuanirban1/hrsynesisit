import { TestBed } from '@angular/core/testing';

import { DashboardNewService } from './dashboard-new.service';

describe('DashboardNewService', () => {
  let service: DashboardNewService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardNewService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
