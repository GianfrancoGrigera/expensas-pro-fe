import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratoEditDrawerComponent } from './contrato-edit-drawer.component';

describe('ContratoEditDrawerComponent', () => {
  let component: ContratoEditDrawerComponent;
  let fixture: ComponentFixture<ContratoEditDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContratoEditDrawerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContratoEditDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
