import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkorderuploadComponent } from './workorderupload.component';

describe('WorkorderuploadComponent', () => {
  let component: WorkorderuploadComponent;
  let fixture: ComponentFixture<WorkorderuploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkorderuploadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkorderuploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
