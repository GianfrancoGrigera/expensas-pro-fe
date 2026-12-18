import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsorcioListComponent } from './consorcio-list.component';

describe('ConsorcioListComponent', () => {
  let component: ConsorcioListComponent;
  let fixture: ComponentFixture<ConsorcioListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsorcioListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsorcioListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
