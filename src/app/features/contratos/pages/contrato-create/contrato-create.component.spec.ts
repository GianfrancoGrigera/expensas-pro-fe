import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratoCreateComponent } from './contrato-create.component';

describe('ContratoCreateComponent', () => {
  let component: ContratoCreateComponent;
  let fixture: ComponentFixture<ContratoCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ContratoCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContratoCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
