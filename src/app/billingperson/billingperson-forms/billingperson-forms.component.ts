import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../api.services';
import { FormGroup,FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { debounce, debounceTime } from 'rxjs';



@Component({
  selector: 'app-billingperson-forms',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './billingperson-forms.component.html',
  styleUrl: './billingperson-forms.component.scss'
})
export class BillingpersonFormsComponent {
  isLoading: boolean = true;
  userForm!: FormGroup;
  
  order: any;
  years: number[] = [2024,2025];
  months: string[] = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];
  workOrderLists: any;
  route: any;
  event: any;
  projectData: any;
  projectDetails: any;
  constructor(private fb: FormBuilder, private apiService: ApiService, private router:Router){}

  ngOnInit(): void {
        this.userForm = this.fb.group({
          first_name:['',Validators.required],
          last_name: ['', Validators.required],
          email:['',Validators.required],
          emp_id:[''],
          roles:['',Validators.required],
          // work_order_id:['',Validators.required],
          job_type:['On-Role']
        });

        this.apiService.getProjectData().subscribe((data)=>{
      console.log('data----', data);
      this.projectDetails = data.projectDetails;
    });
  }
  onSubmit(){
   if (this.userForm.valid) {
    let formValue = { ...this.userForm.value }; // copy form values
    console.log('`formValue`-----', formValue);
    // if (formValue.project_name === 'others') {
    //   formValue.project_name = formValue.other_project_name;
    //   delete formValue.other_project_name; // optional, agar backend ko nahi chahiye
    // }

    console.log('wordOrderValue-------',this.userForm.value);
    this.apiService.postUserData(formValue).subscribe({
      next: (res) => {
        alert('User Created Successfully!');
        this.userForm.reset();
        window.history.back();
       // this.router.navigate(['/users']);
      },
      error: (err) => {
        console.error('Error creating work order:', err);
      }
    });
    }
  }
  getProjectList(){
    this.apiService.getProjectData().subscribe((data)=>{
      console.log('data----', data);
      this.projectDetails = data.projectDetails;
    });
  }
  goBack(){
    window.history.back();
    //this.router.navigate(['/project']);
  }
}



