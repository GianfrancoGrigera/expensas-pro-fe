import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CargarExpensasDialogComponent } from './cargar-expensas-dialog.component';

describe('CargarExpensasDialogComponent', () => {
  let component: CargarExpensasDialogComponent;
  let fixture: ComponentFixture<CargarExpensasDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CargarExpensasDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CargarExpensasDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
