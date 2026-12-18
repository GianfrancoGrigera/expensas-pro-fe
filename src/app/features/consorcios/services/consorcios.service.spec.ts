import { TestBed } from '@angular/core/testing';

import { ConsorciosService } from './consorcios.service';

describe('ConsorciosService', () => {
  let service: ConsorciosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConsorciosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
