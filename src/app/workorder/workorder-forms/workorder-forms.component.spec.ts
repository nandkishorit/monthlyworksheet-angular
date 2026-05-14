import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkorderFormsComponent } from './workorder-forms.component';

describe('WorkorderFormsComponent', () => {
  let component: WorkorderFormsComponent;
  let fixture: ComponentFixture<WorkorderFormsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkorderFormsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkorderFormsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
