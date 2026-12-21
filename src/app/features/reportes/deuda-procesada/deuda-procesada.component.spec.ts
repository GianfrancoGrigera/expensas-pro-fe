import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeudaProcesadaComponent } from './deuda-procesada.component';

describe('DeudaProcesadaComponent', () => {
  let component: DeudaProcesadaComponent;
  let fixture: ComponentFixture<DeudaProcesadaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DeudaProcesadaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeudaProcesadaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
