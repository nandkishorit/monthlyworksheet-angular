import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingpersonComponent } from './billingperson.component';

describe('BillingpersonComponent', () => {
  let component: BillingpersonComponent;
  let fixture: ComponentFixture<BillingpersonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillingpersonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillingpersonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
