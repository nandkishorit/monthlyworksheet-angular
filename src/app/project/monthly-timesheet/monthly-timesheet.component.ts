import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule,FormBuilder,ReactiveFormsModule,FormGroup } from '@angular/forms';
import { Router,ActivatedRoute,RouterModule  } from '@angular/router';
import { ApiService } from '../../api.services';
import { FinancialYearService } from '../../financial-year.service';

@Component({
  selector: 'app-monthly-timesheet',
  standalone: true,
  imports: [CommonModule,FormsModule,RouterModule,ReactiveFormsModule],
  templateUrl: './monthly-timesheet.component.html',
  styleUrl: './monthly-timesheet.component.scss'
})
export class MonthlyTimesheetComponent {
    currentYear:any;
    projectId: any;
    totalHours: number=0;
    projectDetails: any;
    months: string[] = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December'
    ];
    selectedDevelopers: any[]=[];
    totalSum : number =0;
    //monthHours: { [key: string]: number } = {};
    financialYear = '2025-26';
    monthHoursList: any;
    totalWorkHours: number =0;
    financialYears: string[] = [];
    projectContractDuration: any;
    currentFinanaceYear: any;
    projectStartMonth: any;
    projectEndMonth: any;
    allMonthsList: any;
    selectedMonth: string = '';
    //filteredMonths: string[] = [];
    projectForm!: FormGroup;
    finYear: any;
    selectedFinYear: any;
    startDate: any;
    endDate: any;
    startEndYear: any;
    //monthBetweenFinYear: any;
    filteredMonths: any [] = [];
    monthBetweenFinYear: { month: string }[] = [];
    monthHours: { [key: string]: number } = {};
    rows: any[] = [];
    monthYearWiseList: any;
    monthOrder: any;
    fullYear: any;

    constructor(private router:Router, private route: ActivatedRoute,private apiService:ApiService,
      private fyService: FinancialYearService,private fb: FormBuilder
    ){}

    ngOnInit(): void {
      this.route.paramMap.subscribe(params => {
        this.projectId = Number(params.get('projectId'));
        if (this.projectId) {
          this.loadProjectData(this.projectId);
        }
      });

      this.financialYears = this.fyService.getFinancialYearList(2);
      this.finYear = this.fyService.getFinancialYear();
      console.log('thisYear-----------', this.finYear);
      
      this.projectForm = this.fb.group({
        financial_year: ['']
      });
      console.log("Financial Year:", this.finYear);

      if (this.finYear) {
        this.projectForm.patchValue({
          financial_year: this.finYear
        });
      } else {
        this.projectForm.patchValue({
          financial_year: this.fyService.getCurrentFinancialYear()
        });
      }

      const payload = {
        financial_year: this.finYear || this.fyService.getCurrentFinancialYear()
      };
      
      this.apiService.getProjectContractDuration(this.projectId, payload).subscribe((res: any) => {

        this.projectContractDuration = res.projectContractDuration;
        this.projectStartMonth = res.projectContractDuration[0].start_date;
        this.projectEndMonth = res.projectContractDuration[0].end_date;

        this.allMonthsList = this.fyService.getMonthsBetween(
          this.projectStartMonth,
          this.projectEndMonth
        );

        this.filteredMonths = this.allMonthsList;
        console.log('filetredMonths----------', this.filteredMonths);
      });
      //this.addRow();
    }
 
    // createWorkTime(projectId:any,month: string, index: number){
    //   this.router.navigate(['/timesheet',projectId,month]);
    // }

    createWorkTime(projectId: any, month: string, index: number) {
      const safeMonth = month.replace(' ', '-');
      this.router.navigate(
        ['/timesheet', projectId],
        {
          queryParams: {
            month: safeMonth   
          }
        }
      );
    }

    // loadProjectData(id: number) {
    //   this.apiService.getProjectById(id).subscribe((res: any) => {
    //     this.projectDetails= res.projectDetailsById[0];
    //     const assignedUsersList= res.assignedUsersofProject;
    //     console.log('assignedUsersLists-----', assignedUsersList);
    //     console.log('projectDetails------',this.projectDetails);
    //     this.selectedDevelopers = assignedUsersList;
    //     console.log('sDEv-----', this.selectedDevelopers);
    //     this.totalHours = this.selectedDevelopers.reduce(
    //       (sum: number, dev: any) => sum + (parseFloat(dev.hours) || 0), 0
    //     );
    //     this.getMonthlyTotalHours(this.projectId,this.financialYear);
    //     // startDate and endDate
    //     this.startDate = this.projectDetails.start_date;
    //     this.endDate = this.projectDetails.end_date; 

    //     const startYear = new Date(this.startDate).getFullYear();
    //     const endYear = new Date(this.endDate).getFullYear();
    //     // Financial year format: 2025-26
    //     this.startEndYear = `${startYear}-${String(endYear).slice(-2)}`;
    //     this.monthBetweenFinYear= this.fyService.getMonthsBetweenFinYear(this.startDate,this.endDate);
    //     console.log('monthBetween----', this.monthBetweenFinYear);
    //   });
    // }
    loadProjectData(id: number) {
      this.apiService.getProjectById(id).subscribe((res: any) => {
        this.projectDetails = res.projectDetailsById[0];
        this.selectedDevelopers = res.assignedUsersofProject || [];

        this.totalHours = this.selectedDevelopers.reduce(
          (sum: number, dev: any) => sum + (parseFloat(dev.hours) || 0),
          0
        );
        
        this.startDate = this.projectDetails.start_date;
        this.endDate = this.projectDetails.end_date;

        // const startYear = new Date(this.startDate).getFullYear();
        // console.log('startY---', startYear);
        // const endYear = new Date(this.endDate).getFullYear();
        // console.log('endY---', endYear);

        // this.startEndYear = `${startYear}-${String(endYear).slice(-2)}`;
        // console.log('startNewYear---', this.startEndYear);

        const startDate = new Date(this.startDate);
        const year = startDate.getFullYear();
        const month = startDate.getMonth(); 
        this.fullYear = startDate.getFullYear();
        let fyStart: number;
        let fyEnd: number;

        if (month >= 3) { 
          fyStart = year;
          fyEnd = year + 1;
        } else { 
          fyStart = year - 1;
          fyEnd = year;
        }

        this.startEndYear = `${fyStart}-${String(fyEnd).slice(-2)}`;

        console.log('startNewYear---', this.startEndYear);

        this.monthBetweenFinYear =
        this.fyService.getMonthsBetweenFinYear(this.startDate, this.endDate);

        this.filteredMonths = [...this.monthBetweenFinYear];
        console.log('filteredMonth-------', this.filteredMonths);
        // this.getMonthlyTotalHours(this.projectId, this.financialYear);
        // this.getMonthYearWise(this.projectId, this.financialYear);
        // this.getMonthlyTotalHours(this.projectId, this.startEndYear);
        // this.getMonthYearWise(this.projectId, this.startEndYear);
        this.getMonthlyTotalHours(this.projectId, this.fullYear);
        this.getMonthYearWise(this.projectId, this.fullYear);
      });
    }

    goBack(){
      this.router.navigate(['project']);
      //window.history.back();
    }
    
  // getMonthlyTotalHours(projectId: number, year: any) {
  //     this.monthHoursList = [];
  //     this.monthHours = {};
  //     this.totalWorkHours = 0;

  //     const projectType = this.projectDetails?.project_type;
      
  //     if (!this.filteredMonths || this.filteredMonths.length === 0) {
  //       console.warn('No filtered months available');
  //       return;
  //     }

  //     this.filteredMonths.forEach((monthName: string) => {

  //       if (!monthName) return;

  //       const api$ = projectType === 'fixed'
  //         ? this.apiService.getProjectWorkHours(projectId, monthName, year)
  //         : this.apiService.getHoursForPMS(projectId, monthName, year);

  //       api$.subscribe({
  //         next: (res: any) => {

  //           let total = 0;

  //           if (projectType === 'fixed') {
  //             const list = res?.TimeSheetList || [];
  //             total = list.reduce(
  //               (sum: number, item: any) => sum + (Number(item.hours) || 0),
  //               0
  //             );
  //           } else {
  //             const results = res?.data?.results || [];
  //             total = results.reduce(
  //               (sum: number, item: any) => sum + (Number(item.total_hours) || 0),
  //               0
  //             );
  //           }

  //           this.monthHoursList.push({ month: monthName, total });
  //           this.monthHours[monthName] = total;
  //           this.totalWorkHours = this.monthHoursList.reduce(
  //             (sum: number, item: any) => sum + Number(item.total || 0),
  //             0
  //           );

  //           console.log(`${monthName} total hours:`, total);
  //         },
  //         error: err => {
  //           console.error('Error fetching hours for', monthName, err);
  //         }
  //       });

  //     });
  // }
    getMonthlyTotalHours(projectId: number, year: string) {
      this.monthHoursList = [];
      this.monthHours = {};
      this.totalWorkHours = 0;

      const projectType = this.projectDetails?.project_type;

      if (!this.filteredMonths?.length) {
        console.warn('No filtered months available');
        return;
      }

      this.filteredMonths.forEach((m: any) => {

        const monthName = m.month;   

        if (!monthName) return;

        const api$ =
          projectType === 'fixed'
            ? this.apiService.getProjectWorkHours(projectId, monthName, year)
            : this.apiService.getHoursForPMS(projectId, monthName, year);

        api$.subscribe({
          next: (res: any) => {

            let total = 0;

            if (projectType === 'fixed') {
              const list = res?.TimeSheetList ?? [];
              total = list.reduce(
                (sum: number, item: any) => sum + (+item.hours || 0),
                0
              );
            } else {
              const results = res?.data?.results ?? [];
              total = results.reduce(
                (sum: number, item: any) => sum + (+item.total_hours || 0),
                0
              );
            }

            
            this.monthHoursList.push({ month: monthName, total });
            this.monthHours[monthName] = total;
            this.totalWorkHours += total;
            console.log(`${monthName} → ${total} hrs`);
          },
          error: err => {
            console.error(`Error fetching hours for ${monthName}`, err);
          }
        });
      });
    }
    
    onMonthChange(event: any) {
      this.selectedMonth = event.target.value;

      if (this.selectedMonth === '1') {
      
        this.filteredMonths = [...this.monthBetweenFinYear];
      } else {
      
        this.filteredMonths = this.monthBetweenFinYear.filter(
          (m: any) => m.month === this.selectedMonth
        );
      }

      console.log('Selected Month =', this.selectedMonth);
      console.log('Filtered Months =', this.filteredMonths);
    }

    onFinYearChange(event: any){
      this.selectedFinYear = event.target.value;
      
      const payload = {
          financial_year: this.selectedFinYear || this.fyService.getCurrentFinancialYear()
      };
        
      this.apiService.getProjectContractDuration(this.projectId, payload).subscribe((res: any) => {

        this.projectContractDuration = res.projectContractDuration;
        this.projectStartMonth = res.projectContractDuration[0].start_date;
        this.projectEndMonth = res.projectContractDuration[0].end_date;

        this.allMonthsList = this.fyService.getMonthsBetween(
          this.projectStartMonth,
          this.projectEndMonth
        );

        this.filteredMonths = this.allMonthsList;
        console.log('filetredMonths----------', this.filteredMonths);
      });
    }

    // addRow() {
    //   this.rows.push({
    //     month: '',
    //     hours: 0,
    //     isEdit: true   
    //   });
    // }

    saveRow(index: number,projectId: any) {
      const row = this.rows[index];
      alert(projectId);
      if (!row.month) {
        alert('Please enter month');
        return;
      }
      row.isEdit = false; 
    }

    editRow(index: number) {
      this.rows[index].isEdit = true;
    }

    getMonthYearWise(projectId: number, financialYear: string) {
        console.log('projectId---', projectId);
        console.log('financialYear---', financialYear);
        if (!projectId || !financialYear) return;
        const payload = {
          "financial_year":financialYear,
          "project_type":this.projectDetails?.project_type
        }
        
        this.apiService.getMonthYearWise(projectId, payload).subscribe({
          next: (res: any) => {

            const data = res?.projectDetails || [];
            console.log('data-----------', data);
            this.rows = [];
            if (data.length > 0) {
              
              this.rows = data.map((item: any) => ({
                month: item.month,     
                hours: item.hours,    
                isEdit: false
              }))
              //  .sort((a: any, b: any) => {
              //       return (
              //         this.months.indexOf(a.month) -
              //         this.months.indexOf(b.month)
              //       );
              //     });
            } else {
              this.rows = [];
              //this.addNewRow();
            }
          },
          error: err => console.error(err)
        });
    }

    addNewRow() {
      this.rows.push({
        month: '',
        hours: 0,
        isEdit: true
      });
    }
    addMonthlyTimeSheet(projectId: any){
      this.router.navigate(['/timesheet',projectId]);
    }

    deleteWorkTime(projectId:any,month: string){
    }
}
