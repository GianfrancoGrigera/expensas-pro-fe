import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsorcioHistorialDrawerComponent } from './consorcio-historial-drawer.component';

describe('ConsorcioHistorialDrawerComponent', () => {
  let component: ConsorcioHistorialDrawerComponent;
  let fixture: ComponentFixture<ConsorcioHistorialDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsorcioHistorialDrawerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsorcioHistorialDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
