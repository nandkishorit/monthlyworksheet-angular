import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingpersonFormsComponent } from './billingperson-forms.component';

describe('BillingpersonFormsComponent', () => {
  let component: BillingpersonFormsComponent;
  let fixture: ComponentFixture<BillingpersonFormsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillingpersonFormsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillingpersonFormsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
