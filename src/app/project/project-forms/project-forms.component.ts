import { Component, OnInit,Pipe, PipeTransform } from '@angular/core';
import { FormBuilder, FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun } from 'docx';
import { ApiService } from '../../api.services';
import { Router } from '@angular/router';
import { FinancialYearService } from '../../financial-year.service';

interface WorkOrder {
  id: number;
  project_name: string;
  project_description: string;
  billing_person: string;
  wo_id: number;
  total_hours: number;
  created_at: Date;
}

@Component({
  selector: 'app-project-forms',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './project-forms.component.html',
  styleUrl: './project-forms.component.scss'
})
export class ProjectFormsComponent {
    isLoading: boolean = true;
    projectForm!: FormGroup;
    workOrders: WorkOrder[] = [];
    filteredOrders: WorkOrder[] = [];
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
    financialYears: any;
    
  constructor(private fb: FormBuilder, private apiService: ApiService, private router:Router,
     private fyService:FinancialYearService
  ){}

  // declare var $: any;

  // ngAfterViewInit(): void {
  //   $('.datepicker').datepicker({
  //     format: 'yyyy-mm-dd',
  //     autoclose: true,
  //     todayHighlight: true
  //   });
  // }

  ngOnInit(): void {
    this.financialYears = this.fyService.getFinancialYearList(2); 
      this.projectForm = this.fb.group({
        financial_year:[''],
        project_name: ['', Validators.required],
        other_project_name:[''],
        project_description: ['', Validators.required],
        work_order_id:['',Validators.required],
        project_type:['',Validators.required],
        start_date: ['', Validators.required], 
        end_date: ['', Validators.required], 
      });
      
      this.apiService.getUniqueProjectData().subscribe((data) =>{
        console.log('data---', data);
        this.projectData = data.projectDetails;
      })
    }

  onSubmit(){
   if (this.projectForm.valid) {
    let formValue = { ...this.projectForm.value }; 
    const start_date = formValue.start_date;
    const fin_year = new Date(start_date).getFullYear();
    
    if (formValue.project_name === 'others') {
      formValue.project_name = formValue.other_project_name;
      delete formValue.other_project_name; 
    } 

    formValue = {
      ...formValue,
      financial_year: fin_year
    };

    console.log('wordOrderValue-------',this.projectForm.value);
    this.apiService.postProjectData(formValue).subscribe({
      next: (res) => {
        this.router.navigate(['/project']);
        this.projectForm.reset();
        //this.router.navigate(['/project']);
      },
      error: (err) => {
        console.error('Error creating work order:', err);
      }
    });
    }
  }

  goBack(){
    window.history.back();
    //this.router.navigate(['/project']);
  }
}
function ngAfterViewInit() {
  throw new Error('Function not implemented.');
}

