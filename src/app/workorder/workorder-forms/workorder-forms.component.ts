import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators,ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../api.services';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-workorder-form',
  standalone:true,
  imports:[CommonModule,MatFormFieldModule,MatInputModule,MatButtonModule,
    ReactiveFormsModule,
  ],
  templateUrl: './workorder-forms.component.html',
  styleUrls: ['./workorder-forms.component.scss']
})
export class WorkorderFormsComponent implements OnInit {
  workOrderForm!: FormGroup;
  route: any;
  projectData: any;
  userData: any;
  woId: any;
  developers: any | undefined;

  months: string[] = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];
  constructor(private fb: FormBuilder, private apiService: ApiService,private router:Router) {}

  ngOnInit(): void {
    this.workOrderForm = this.fb.group({
      id:[''],
      billing_person: ['', Validators.required],
      total_hours: ['', Validators.required],
      comments:[''],
      financial_year:['2025-26',Validators.required],
      month: [this.getCurrentMonth(),Validators.required]
    });
    this.apiService.getProjectData().subscribe((data) =>{
    
     this.projectData = data.projectDetails;
    })
    this.apiService.getUsersData().subscribe((data) =>{
      this.userData = data.userDetails;
    })
     console.log('workOrder----123-------', this.workOrderForm.value);
  }

  onSubmit(): void {
    if (this.workOrderForm.valid) {
      console.log('workOrder-----------', this.workOrderForm.value);
      const formValue = this.workOrderForm.value;
      
      const formValueId = formValue.id;
      const arr = formValueId.split(",");
      const numArr = arr.map(Number);  
      const projectId= numArr[0];
      const woId= numArr[1];

      const payload = {
          wo_id:woId,
          project_id: projectId,          
          billing_person: formValue.billing_person,
          total_hours: formValue.total_hours,
          comments: formValue.comments,
          financial_year: formValue.financial_year,
          month: formValue.month
      };
      this.apiService.postWorkOrderData(payload).subscribe({
        next: (res) => {
          console.log('Work Order Created:', res);
          alert('Work Order Created Successfully!');
          this.workOrderForm.reset();
          this.router.navigate(['/workorder']);
        },
        error: (err) => {
          console.error('Error creating work order:', err);
        }
      });
    }
  }
  onWorkOrderChange(event:any){
   const Id =  event.target.value;
  
   if(Id){
      this.apiService.getDevelopersByWorkOrder(Id).subscribe((res: any) => {
      console.log("Developers:", res);
      this.developers = res.userDetails; 
      });
    } else {
    this.developers = []; 
  }
  }
  getCurrentMonth(): string {
    const now = new Date();
    return this.months[now.getMonth()]; // index 0 = January
  }
}
