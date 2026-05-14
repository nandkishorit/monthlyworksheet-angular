import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { ApiService } from '../../api.services';
import { Router,ActivatedRoute,RouterModule } from '@angular/router';
import { FormGroup,FormBuilder,ReactiveFormsModule,FormsModule  } from '@angular/forms';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
import { AlertService } from '../../alert.service';
import { AuthService } from '../../../auth.service';
import { FinancialYearService } from '../../financial-year.service';

@Component({
  selector: 'app-timesheet',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,FormsModule,RouterModule],
  templateUrl: './timesheet.component.html',
  styleUrl: './timesheet.component.scss'
})
export class TimesheetComponent {
  filterForm !: FormGroup;
  selectedDevelopers: any[]=[];
  projectId: any;
  projectDetails: any;
  years: number[] = [2024,2025];
  id: any;
  dev: any;
  months: string[] = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];
  currenMonth: any;
  totalHours: number=0;
  totalSum: number = 0;
  totalSumTMProject: number =0;
  month :any;
  financialYear = '2025-26';
  totalPMSSum: number =0;
  user: any;
  roles: any;
  uId: any;
  finYear: any; 
  startDate: any;
  endDate: any;
  startEndYear: any;
  filteredMonths: any [] = [];
  monthBetweenFinYear: { month: string }[] = [];
  selectedMonth: any ;
  currentMonth: any;
  fullYear: any;
  managerId: any;
  constructor(private apiService: ApiService, private router:Router, 
    private route: ActivatedRoute, private fb:FormBuilder, private alertService: AlertService,
    private authService: AuthService, private fyService:FinancialYearService
  ){
  }
  ngOnInit(): void{
    this.user = this.authService.getUser();
    this.roles = this.authService.getRole();
    this.uId    = Number(this.authService.getUserId());
    console.log('roles....', this.roles );
    console.log('Uid....', this.uId );
    const now = new Date();
    this.currenMonth= this.months[now.getMonth()];
    
    this.filterForm = this.fb.group({
      year: [''],
      month: [''],
      project: ['']
    });

    this.filterForm.valueChanges.subscribe(val => {
       console.log('val----',val);
       // this.applyFilters(val);
    });
    
    // this.route.paramMap.subscribe(params => { 
    //   this.projectId = Number(params.get('projectId'));
      
    //   this.selectedMonth = params.get('month') || this.selectedMonth || '';
    //   console.log('monthselected------2------', this.selectedMonth);
    //   if (this.projectId) {
    //     this.loadProjectData(this.projectId);
    //   }
    // });
    this.route.paramMap.subscribe(params => {
    this.projectId = Number(params.get('projectId'));

      if (this.projectId) {
        this.loadProjectData(this.projectId);
      }
    });
    
    this.route.queryParams.subscribe(query => {
      const month =  query['month'] || this.selectedMonth || '';
      this.selectedMonth = month.split('-').join(' ');
      //this.selectedMonth = query['month'] || this.selectedMonth || '';
      console.log('monthselected------2------', this.selectedMonth);
    });

    this.finYear = this.fyService.getFinancialYear();
  }

  loadProjectData(id: number) {
    
    this.apiService.getProjectById(id).subscribe((res: any) => {
      this.projectDetails = res.projectDetailsById[0];
      const assignedUsers = res.assignedUsersofProject || [];
      const approvalList  = res.approvalStatusOfUsers || [];
      const assignedManager = res.assignManagersofProject || [];
      console.log('assignedManegr---', assignedManager);
      this.managerId = assignedManager.map((item: any) => item.id);
      console.log('managerId+++', this.managerId);
      //this.selectedDevelopers = res.assignedUsersofProject;
      this.startDate = this.projectDetails.start_date;
      this.endDate   = this.projectDetails.end_date;
      // const developerIds = this.selectedDevelopers.map((dev: any) => dev.id);
      // console.log('Developer IDs:', developerIds);

      // const isAssignedDeveloper = this.selectedDevelopers.some(
      //   (dev: any) => dev.id === this.uId
      // );
      
      // console.log('Is Assigned Developer:', isAssignedDeveloper);
      // const startYear = new Date(this.startDate).getFullYear();
      // const endYear = new Date(this.endDate).getFullYear();
      // this.startEndYear = `${startYear}-${String(endYear).slice(-2)}`;

      const startDate = new Date(this.startDate);
      const year = startDate.getFullYear();
      this.fullYear = startDate.getFullYear();
      console.log('year-------------', year);
      const month = startDate.getMonth(); 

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
      this.selectedDevelopers = assignedUsers.map((user: any) => {
       console.log('month--22--',this.selectedMonth);
       console.log('year---222-',this.fullYear);
       console.log('year---333---',this.projectDetails.id);
       const approval = approvalList.find(
          (a: any) => 
            a.user_id === user.id && 
            a.project_id === this.projectDetails.id &&      
            a.month === this.selectedMonth
            
        );
        console.log('Appro++++++++++++', approval);
        return {
          ...user,
          approval_status: approval ? approval.status : 'NOT_REQUESTED',
          days_left: approval ? approval.days_left : null,
          is_expired: approval ? approval.is_expired === 1 : false,
          approval_requested_at: approval ? approval.approval_requested_at : null,
          approval_remarks: approval ? approval.remarks : null
        };
      });

      console.log('Final Developers List:', this.selectedDevelopers);

      this.monthBetweenFinYear = this.fyService.getMonthsBetweenFinYear(
        this.startDate,
        this.endDate
      ) as { month: string }[];

            this.filteredMonths = [...this.monthBetweenFinYear];
           
      const isAssignedDeveloper = this.selectedDevelopers.some(
        (dev: any) => dev.id === this.uId
      );

      
      // if (this.roles.includes('developer')) {
      
      //   console.log('roles----id---',this.uId);
      //   this.selectedDevelopers = this.selectedDevelopers.filter(
      //     (dev: any) => dev.id === this.uId
      //   );
      //   console.log('selDev-------', this.selectedDevelopers);
      //   } else {
      //     this.selectedDevelopers = this.selectedDevelopers;
      //   }

      if (this.projectDetails.project_type === 'fixed') {
         this.getProjectWorkHours(
          this.projectId,
          this.selectedMonth || '',
          //this.financialYear
          //this.startEndYear
          this.fullYear
        );
      } 
      if (this.projectDetails.project_type === 'T&M') {
       
        this.getHoursForPMS(
          this.projectId,
          this.selectedMonth || '',
          //this.financialYear
          //this.startEndYear
          this.fullYear
        );
      }
    });
  }
  
  goBack(){
    this.router.navigate(['/monthlytimesheet',this.projectId]);
    //window.history.back();
  }
 
  // createPMS(userId: any) {
  //   const projectId = this.route.snapshot.paramMap.get('projectId'); 
  //   // this.month = decodeURIComponent(params['month']);
  //   //const month = this.route.snapshot.paramMap.get('month') || '';
  //   this.route.queryParams.subscribe(params => {
  //     this.month = params['month'] || '';
  //   });
  //   const startDate = new Date(this.startDate);
  //   const year = startDate.getFullYear();
  //   console.log('yr------', year);
  //   const finYear = this.route.snapshot.paramMap.get('year') || '';
  //   console.log('fyr------', finYear);
  //   this.selectedMonth = month;
  //   this.router.navigate(['/createPMS', userId], { 
  //     queryParams: { projectId, month, year }
  //   });
  // }
  createPMS(userId: any, approvalStatus:any) {
    
    const projectId = this.route.snapshot.paramMap.get('projectId');
    const startDate = new Date(this.startDate);
    const year = startDate.getFullYear();
    this.route.queryParams.subscribe(query => {
    const month = query['month'] || '';
    
    this.month = month;
    this.selectedMonth = month;
    console.log('selectedMonth++++', this.selectedMonth );
    this.router.navigate(
          ['/createPMS', userId],
          {
            queryParams: {
              projectId: projectId,
              month: month,
              year: year,
              status:approvalStatus
            }
          }
        );

      });
  }

  updateHours(index: number, event: any) {
    console.log('i-----',index);
    const value = event.target.value;
    this.selectedDevelopers[index].hours = value;
    this.totalHours = this.selectedDevelopers.reduce(
        (sum: number, dev: any) => sum + (parseFloat(dev.hours) || 0), 0
    );
    console.log('Updated Total Hours:', this.totalHours);
  }

  async saveProjectHours(projectId: any,month:any) {
    const confirmed =await this.alertService.confirm("Are you sure want to update?");
    if (!confirmed) return;
    
    const payload = this.selectedDevelopers.map((dev: { id: any; hours: any; })=> ({
      project_id: this.projectDetails.id,
      month:month,
      user_id: dev.id,
      hours: dev.hours || 0, 
      //financial_year: this.startEndYear,
      financial_year: this.fullYear,
    }));
    
    console.log('Payload to send:', payload);
    this.apiService.userWorkHours(payload).subscribe({
      next: (res) =>  this.loadProjectData(this.projectId),
      error: (err) => console.error('Error:', err)
      
    });
    //this.router.navigate(['']);
  }

  getCurrentMonth(): string {
    const now = new Date();
    console.log('Now---', now);
    console.log('getMonth-----',this.months[now.getMonth()]);
    return this.months[now.getMonth()]; 
  }

  getProjectWorkHours(projectId: number,month:any, year:any) {
    console.log('pr-----2---', projectId);
    console.log('mt-----3---', month);
    console.log('yr------4--', year);
    this.apiService.getProjectWorkHours(projectId,month,year).subscribe((res: any) => {
    console.log("Fetched hours:", res.TimeSheetList);
    console.log('selectDev--111----',this.selectedDevelopers);
    this.totalSum = res.TimeSheetList.reduce((sum: number, item: any) => {
      console.log('item----', item);
        return sum + (Number(item.hours) || 0);
      }, 0);

    console.log("Total Hours:", this.totalSum);
    this.selectedDevelopers = (this.selectedDevelopers).map(dev => {
      console.log('development-----',dev);
      const found = res.TimeSheetList.find((r: { user_id: any; }) => r.user_id === dev.id);
      console.log('found-----',found);
      return { ...dev, hours: found?.hours ?? 0 };
    });
  });
  }

  createMonthlyTimeSheet(userId: any){
    this.router.navigate(['/monthlytimesheet',userId]);
  }

  toggleMonthlyView(devId: number) {
    this.selectedDevelopers = this.selectedDevelopers.map(dev => {
      if (dev.id === devId) {
        if (!dev.monthlyData || dev.monthlyData.length === 0) {
          dev.monthlyData = [
            { name: 'January', hours: '', remarks: '' },
            { name: 'February', hours: '', remarks: '' },
            { name: 'March', hours: '', remarks: '' },
            { name: 'April', hours: '', remarks: '' },
            { name: 'May', hours: '', remarks: '' },
            { name: 'June', hours: '', remarks: '' },
            { name: 'July', hours: '', remarks: '' },
            { name: 'August', hours: '', remarks: '' },
            { name: 'September', hours: '', remarks: '' },
            { name: 'October', hours: '', remarks: '' },
            { name: 'November', hours: '', remarks: '' },
            { name: 'December', hours: '', remarks: '' }
          ];
        }
        dev.showMonths = !dev.showMonths;
        if (dev.showMonths) {
          this.getWorkHoursMonthlyForUsers(this.projectId, dev.id, "2025-26");
        }
      } else {
        dev.showMonths = false;
      }
      console.log('dev------', dev);
      return dev;
    });
  }

  updateMonthlyHours(dev: any) {
    console.log(`Monthly data for ${dev.first_name}:`, dev.monthlyData);
    alert(`✅ Monthly data updated for ${dev.first_name}!`);
  }

  saveMonthlyData(order: any) {
    console.log('Order----------',order);
    const validMonths = order.monthlyData.filter((item: { hours: number }) => item.hours > 0);
    console.log('monthlyData----',validMonths);
    const monthNames = validMonths.map((item: { name: any; }) => item.name);
    const hours = validMonths.map((item: { hours: any; }) => item.hours);
    console.log('names-----',monthNames);
    console.log('hours-----',hours);
   if (validMonths.length > 0) {
    const payload = {
      user_id: order.id,
      month: monthNames,
      financial_year: "2025-26",
      hours: hours
    };
   
    console.log('Saving monthly data:', payload);
    this.apiService.setMonthlyTimeSheetForUsers(this.projectId,payload).subscribe(()=>{
    });
    alert(`✅ ${order.first_name}'s monthly data saved successfully!`);
    }
  }

  getWorkHoursMonthlyForUsers(projectId: number, userId: any, year: any) {
    this.apiService.getWorkHoursMonthlyForUsers(projectId, userId, year).subscribe((res: any) => {
      console.log("Fetched hours:", res.MonthlyTimeSheetList);
      console.log('Before update selectedDevelopers:', this.selectedDevelopers);
      this.selectedDevelopers = this.selectedDevelopers.map(dev => {
        if (dev.id === userId) {
          
          dev.monthlyData = this.months.map(month => {
          
            const found = res.MonthlyTimeSheetList.find(
              (item: any) => item.month === month
            );

            return {
              name: month,
              hours: found ? Number(found.hours) : 0,
              remarks: found?.remarks || ''
            };
          });

          dev.hours = dev.monthlyData.reduce((sum: number, m: any) => sum + m.hours, 0);
        }
        return dev;
      });

      console.log('After update selectedDevelopers:', this.selectedDevelopers);
    });
  }
  
  getHoursForPMS(projectId: number, month: string, year: any) {
    console.log('pr--------', projectId);
    console.log('mt--------', month);
    console.log('yr--------', year);
    this.apiService.getHoursForPMS(projectId, month, year).subscribe({
      next: (res: any) => {
        console.log('response----4---', res);
        console.log("working hours:", res.data.results);
        console.log('Selected Developers before update:', this.selectedDevelopers);
        const results = res.data.results || [];
        this.totalPMSSum = results.reduce((sum: number, item: any) => {
          return sum + (Number(item.total_hours) || 0);
        }, 0);

        console.log("Total Hours (Sum of all developers):", this.totalPMSSum);

        this.selectedDevelopers = this.selectedDevelopers.map(dev => {
          const found = results.find((r: any) =>
            r.project_id === projectId &&
            r.month === month &&
            r.user_id === dev.id
          );
          return {
            ...dev,
            hours: found ? Number(found.total_hours) : 0   
          };
        });

        this.selectedDevelopers = [...this.selectedDevelopers];
        console.log("Updated Developers with Hours:", this.selectedDevelopers);
      },
      error: (err) => {
        console.error("❌ Error fetching PMS hours:", err);
      }
    });
  }

  getUniqueSheetName(workbook: any, name: string) {
    let newName = name;
    let counter = 1;

    while (workbook.getWorksheet(newName)) {
      newName = `${name} (${counter})`;
      counter++;
    }

    return newName;
  }

  async exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const grouped = this.selectedDevelopers.reduce((acc: any, dev: any) => {
    console.log('developemnt---------', dev);
    const key = dev.project_id;
    //const woKey = dev.work_order_id || dev.wo_id || dev.wo || null;
      if (!acc[key]) {
        acc[key] = {
          project_name: this.projectDetails.project_name,
          project_description: this.projectDetails.project_description,
          wo_id: this.projectDetails.work_order_id,
          rows: []
        };
      }

      acc[key].rows.push({
        name: dev.first_name +' ' +dev.last_name,
        hours: Number(dev.hours) || 0,
        wo: this.projectDetails.work_order_id,
        comment: dev.comments || ""
      });

      return acc;

    }, {} as Record<number, any>);

    // --- MASTER TAB ---
    const masterSheet = workbook.addWorksheet('Master');
    let currentRow = 1;
  
    Object.values(grouped).forEach((order: any) => {
      // Project Title
      masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
      masterSheet.getCell(`A${currentRow}`).value = order.project_name;
      masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
      masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 14, color: { argb: '000000' } };
      masterSheet.getCell(`A${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4F81BD' } };
      currentRow++;
  
      // Project Description
      masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
      masterSheet.getCell(`A${currentRow}`).value = order.project_description;
      masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
      masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: '000000' } };
      masterSheet.getCell(`A${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8D9D5' } };
      currentRow++;
  
      // Table Header
      const headerRow = masterSheet.addRow(['Name', 'Hours', 'WO', 'Comments']);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'BDD7EE' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
      currentRow++;
  
      // Rows
      const rows = order.rows;
      rows.forEach((r: any, i: number) => {
        const row = masterSheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
        row.height = 20;
        row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
      });
  
      // Merge WO_ID cells if multiple rows
      if (rows.length > 1) {
        masterSheet.mergeCells(`C${currentRow}:C${currentRow + rows.length - 1}`);
      }
  
      currentRow += rows.length;
  
      // Total Row (fill only used cells)
      const totalHours = rows.reduce((sum: number, r: any) => sum + r.hours, 0);
      const totalRow = masterSheet.addRow(['Total', totalHours, '', '']);
      totalRow.font = { bold: true };
      totalRow.height = 20;
      for (let i = 1; i <= 4; i++) {
        totalRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE699' } };
      }
  
      currentRow += 2; // gap before next project
    });
  
    masterSheet.columns = [
      { width: 25 }, // Name
      { width: 10 }, // Hours
      { width: 12 }, // WO
      { width: 40 }, // Comments
    ];
  
   
    Object.values(grouped).forEach((order: any) => {
      //  const sheetName = this.getUniqueSheetName(workbook, order.project_name);
      //  const sheet = workbook.addWorksheet(sheetName);
      const sheet = workbook.addWorksheet(order.project_name);
      let rowNum = 1;
  
      
      sheet.mergeCells(`A${rowNum}:D${rowNum}`);
      sheet.getCell(`A${rowNum}`).value = order.project_name;
      sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center', vertical: 'middle' };
      sheet.getCell(`A${rowNum}`).font = { bold: true, size: 14, color: { argb: '000000' } };
      sheet.getCell(`A${rowNum}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4F81BD' } };
      rowNum++;
  
     
      sheet.mergeCells(`A${rowNum}:D${rowNum}`);
      sheet.getCell(`A${rowNum}`).value = order.project_description;
      sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center', vertical: 'middle' };
      sheet.getCell(`A${rowNum}`).font = { bold: true, size: 12, color: { argb: '000000' } };
      sheet.getCell(`A${rowNum}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8D9D5' } };
      rowNum++;
  
   
      const headerRowSheet = sheet.addRow(['Name', 'Hours', 'WO', 'Comments']);
      headerRowSheet.eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'BDD7EE' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
      rowNum++;
  
     
      const rows = order.rows;
      rows.forEach((r: any, i: number) => {
        const row = sheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
        row.height = 20;
        row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
      });
  
      if (rows.length > 1) {
        sheet.mergeCells(`C${rowNum}:C${rowNum + rows.length - 1}`);
      }
      rowNum += rows.length;
  
      
      const totalHours = rows.reduce((sum: number, r: any) => sum + r.hours, 0);
      const totalRow = sheet.addRow(['Total', totalHours, '', '']);
      totalRow.font = { bold: true };
      totalRow.height = 20;
      for (let i = 1; i <= 4; i++) {
        totalRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE699' } };
      }
  
      sheet.columns = [
        { width: 25 },
        { width: 10 },
        { width: 12 },
        { width: 40 },
      ];
    });
    const selectedMonth = this.filterForm.get('month')?.value || 'AllMonths';
    const selectedYear = this.filterForm.get('year')?.value || 'AllYear';
    const projectName= this.projectDetails.project_name
    
    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(new Blob([buffer]), `MonthlyTimeSheet_${projectName}_${this.selectedMonth}_${this.financialYear}.xlsx`);
  }

  onMonthChange(event: any) {
    const selected = event?.target?.value;
    if (!selected) return;
    this.selectedMonth = selected;
    //this.router.navigate(['/timesheet', this.projectId, this.selectedMonth]);
    this.router.navigate(['/timesheet', this.projectId],{
      queryParams:{month: this.selectedMonth }
    });
    this.loadProjectData(this.projectId);
  }

  async sendForApproval(order: any) {
    console.log('order++++++++++++++++', order);
    const confirmed =await this.alertService.confirm("Are you sure send for approval?");
    if (!confirmed) return;
    
    const payload = {
      module_type: order.project_type === 'TM' ? 'PMS' : 'TIMESHEET',
      module_record_id: order.id,
      project_id: this.projectId,
      user_id: this.uId,
      manager_id: this.managerId[0],
      month:this.selectedMonth,
      financial_year:this.fullYear
    };
    console.log('payload++++++++++++++++++', payload);
     this.apiService.getApprovalStatus(payload).subscribe({
      next: (res) =>  this.loadProjectData(this.projectId),
      error: (err) => console.error('Error:', err)
      
    });
  
}

  async approveOrder(order: any) {
    const confirmed =await this.alertService.confirm("Are you sure want to approve?");
    if (!confirmed) return;
    
    console.log('order+++---------------------', order);
    this.apiService.updateApprovalStatus({
      project_id: this.projectId,
      user_id: order.id,
      status: 'APPROVED',
      remarks: null,
      manager_id: order.manager_id || '37',
      month:this.selectedMonth,
      financial_year:this.fullYear
    }).subscribe(() => {
      order.approval_status = 'APPROVED';
    });
  }

  rejectOrder(order: any) {
    console.log('order-----123-----', order);
    const remarks = prompt('Enter rejection reason');
    console.log('order----111------', remarks);
    if (!remarks) return;

    this.apiService.updateRejectionStatus({
      project_id: this.projectId,
      user_id: order.id,
      status: 'REJECTED',
      remarks:remarks,
   
      month:this.selectedMonth,
      financial_year:this.fullYear
    }).subscribe(() => {
      order.approval_status = 'REJECTED';
      order.remarks = remarks;
    });
  }

  refreshPage() {
    this.loadProjectData(this.projectId);
  }

  isPMSAllowed(order: any): boolean {
    return (
      this.roles === 'developer' &&
      this.projectDetails.project_type !== 'fixed' &&
      this.selectedMonth &&
      order.id === this.uId
    );
  }
}
