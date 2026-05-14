import { Component,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api.services';
import { FormGroup,FormBuilder,ReactiveFormsModule } from '@angular/forms';
import { Router,ActivatedRoute,RouterModule} from '@angular/router';
import { debounce, debounceTime } from 'rxjs';
declare var bootstrap: any;
import { AuthService } from '../../auth.service';
import { FinancialYearService } from '../financial-year.service';
import { AlertService } from '../alert.service';

interface projectData {
  id: number;
  project_name: string;
  project_description: string;
  work_order_id: string;
  financial_year: string;
  created_at: Date;
}

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,RouterModule],
  templateUrl: './project.component.html',
  styleUrl: './project.component.scss'
})
export class ProjectComponent {
  showModal = false;
  showDrawer = false;
  filterForm!: FormGroup;
  
  projectData : projectData[] = []; // original Data
  filterDataList: projectData[] = []; // Filter data;
  projectDataList: any;
  order: any;
  years: string[] = ['2025-26'];
  months: string[] = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];
  financialYears: string[] = [];
  currentFinancialYear: string =''; 
  assignedUserWithProject: any ;
  user: any;
  roles: any;
  userId: any;
  uId: any;
  currentFY: any;
  currentfinancialYears: any;

  pageSize = 10;          
  currentPage = 1;
  totalItems = 0;
  allOrders: any[] = [];
  pagedOrders: any[] = [];
  currentYear:any;
  constructor(private apiService: ApiService,private fb: FormBuilder,private router:Router,
    private authService:AuthService,private fyService: FinancialYearService,
    private alertService: AlertService,private route: ActivatedRoute ){}
  
  ngOnInit(): void{
    this.user = this.authService.getUser();
    this.roles = this.authService.getRole();
    this.uId    = this.authService.getUserId(); 
    this.currentFY = this.generateFinancialYears();
    this.currentYear = new Date().getFullYear();
    //this.financialYears = this.fyService.getFinancialYearList(2); 
    this.filterForm = this.fb.group({
      year: [''],
      project: ['']
    });
    
    this.apiService.getProjectListData(this.uId).subscribe((data) =>{
        console.log('uId++++++++++', this.uId);
        this.projectData = data.projectDetails;
        console.log('projectData+++++++++++++', this.projectData);
        this.financialYears = [
        ...new Set(
          this.projectData
            .map((item: any) => item.financial_year)
            .filter(Boolean)
        )
      ];
      this.filterForm.patchValue({ year: '2026' });
      console.log('fyrs----',this.financialYears);
    })

    
    
    this.filterForm.valueChanges
      .pipe(debounceTime(300))
      .subscribe(val => {
        const now = new Date().toISOString();
        console.log('Triggered at:', now, 'Value:', val);
        this.applyFilters(val);
    });
    if(this.roles == 'developer'){
     
      this.apiService.getAssignedProjectOfDevelopers(this.uId).subscribe((data) =>{
      this.projectData = data.projectDetails;
      this.projectDataList = data.projectDetails;
    })
    }
    if(this.roles == 'manager'){
      this.getProjectLists();
    }
  }
  
  // getProjectLists(){
  //   this.apiService.getProjectListData().subscribe((data) =>{
  //     this.projectData = data.projectDetails;
  //     this.projectDataList = data.projectDetails;
  //     //const totalCount = this.projectData.length;
  //   })
  // }
  getProjectLists(){
    this.apiService.getProjectListData(this.uId).subscribe((data) =>{
      this.projectData = data.projectDetails;
      this.projectDataList = data.projectDetails;
      this.totalItems = this.projectDataList.length;
      this.setPage(1); 
  })
  }

  createProject(){
    this.router.navigate(['/project/create']);
    console.log('Create Oder !!');
  }

  
  resetFilters(){
    //this.filterForm.reset();
    this.filterForm.reset({
      year: null,
      project: ''
    });
    this.projectDataList = [...this.projectData];
  }

  applyFilters(filters: any) {
    const { year, project } = filters;
    console.log('year----',year);
    console.log('project----',project);
    this.projectDataList = this.projectData.filter(order => {
      const createdDate = new Date(order.created_at); 
      //const matchesYear = "2025-26";
      const matchesYear = year ? order.financial_year === year : true;
      const matchesProject = project ? order.project_name.toLowerCase().includes(project.toLowerCase()) : true;
      console.log('matchY----', matchesYear);
      console.log('matchP----', matchesProject);
      return matchesYear  && matchesProject;
    });
  }

  generateFinancialYears() {
      const today = new Date();
      const currentYear = today.getFullYear();
      const month = today.getMonth() + 1; 

      const nextYearShort = (currentYear +1).toString().slice(-2);
      const prevYearShort = (currentYear).toString().slice(-2);
      if (month >= 4) {
        this.currentFinancialYear = `${currentYear}-${nextYearShort}`;
      } else {
        this.currentFinancialYear = `${currentYear - 1}-${prevYearShort}`;
      }

      this.currentfinancialYears = [
        `${currentYear - 1}-${(currentYear).toString().slice(-2)}`,
        this.currentFinancialYear,
      ];
  }

  editProject(projectId: any){
    this.router.navigate(['/edit-project',projectId]);
  }

  viewAssignedUsers(projectId:any){
     this.apiService.viewAssignedUserWithProject(projectId).subscribe((data) =>{
     this.assignedUserWithProject = data.assignedUsers || [];
    });
  }
  
  createTime(projectId: any){
    this.router.navigate(['/monthlytimesheet',projectId]);
    //this.router.navigate(['/timesheet',projectId]);
  }
  projectContract(projectId: any){
    
    this.router.navigate(['/project-contract',projectId]);
    console.log('Create Oder !!');
  }
  async deleteProject(projectId: any ){
    const confirmed = await this.alertService.confirm("Are you sure you to delete?");
    if(!confirmed) return
    this.apiService.deleteProject(projectId).subscribe({
    next: (res) => {
      window.location.reload();
      console.log("Project deleted", res);
    },
    error: (err) => {
      console.error("Failed to delete project", err);
    }
  });
  }
  
  setPage(page: number) {
    this.currentPage = page;
    const startIndex = (page - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedOrders = this.allOrders.slice(startIndex, endIndex);
  }
}
