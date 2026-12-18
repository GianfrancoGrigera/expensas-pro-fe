import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsorcioDrawerComponent } from './consorcio-drawer.component';

describe('ConsorcioDrawerComponent', () => {
  let component: ConsorcioDrawerComponent;
  let fixture: ComponentFixture<ConsorcioDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsorcioDrawerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsorcioDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
