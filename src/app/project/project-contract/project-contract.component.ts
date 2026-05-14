import { Component } from '@angular/core';
import { FinancialYearService } from '../../financial-year.service';
import { CommonModule } from '@angular/common';
import { FormGroup,FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { ApiService } from '../../api.services';


@Component({
  selector: 'app-project-contract',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './project-contract.component.html',
  styleUrl: './project-contract.component.scss'
})
export class ProjectContractComponent {
  currentFY = '';
  financialYears: string[] = [];
  selectedRange: any;
  monthsList: string[] = [];
  nextMonthFinanacialList: string[]=[];
  projectContractForm!: FormGroup;
  projectId: any;
  projectContractList: any ;
  projectContract: any;

  constructor(private fyService: FinancialYearService, private fb: FormBuilder,private router:Router,
    private route: ActivatedRoute, private apiService: ApiService){}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.projectId = Number(params.get('projectId'));
    });
    this.projectContractForm = this.fb.group({
      project_id: this.projectId,
      financial_year: ['',Validators.required],
      start_date: ['',Validators.required],
      end_date: ['',Validators.required]
    });

    
    this.currentFY = this.fyService.getCurrentFinancialYear();
    this.financialYears = this.fyService.getFinancialYearList(2); 
    this.monthsList = this.fyService.getMonthsForFinancialYear(this.financialYears[0]);
    this.nextMonthFinanacialList = this.fyService.getMonthsForNextFinancialYear(this.financialYears[0]);
    console.log('finanYear-----', this.financialYears[0]);
    console.log('fY----', this.financialYears);
    console.log('contactFrom----', this.projectContractForm);
   
    this.apiService.getProjectContractData(this.projectId).subscribe((data) =>{
     this.projectContractList = data.ProjectContractList;
    });
    
  }

  onFinancialYearChange(event: any) {
    console.log('event--------------', event);
    const fy = event.target.value;
    console.log('fy--------------', fy);
    this.monthsList = this.fyService.getMonthsForFinancialYear(fy);
    this.nextMonthFinanacialList = this.fyService.getMonthsForNextFinancialYear(fy);
  }
  goBack(){
    this.router.navigate(['/project']);
  }
  onSubmit() {
    if (this.projectContractForm.invalid) {
      console.log("Form invalid");
      return;
    }

    const formData = this.projectContractForm.value;
    console.log("Submitting data:", formData);

    this.apiService.createProjectContract(formData).subscribe(
      res => {
        console.log("Saved Successfully:", res);
        alert("Data saved successfully!");
        window.location.reload(); 
      },
      err => {
        console.error("Error saving data:", err);
        alert("Error while saving data!");
      }
    );
  
}
monthlyTimesheet(projectId:any, financialYear: any){
  this.fyService.setFinancialYear(financialYear);
  this.router.navigate(['monthlytimesheet',projectId]);
}

markAsComplete(projectId:any, financialYear: any){
    alert(projectId);
    alert(financialYear);
    this.fyService.setFinancialYear(financialYear);
    this.router.navigate(['monthlytimesheet',projectId]);
}

}
