import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../api.services';
import { Router,ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AlertService } from '../../alert.service';
import { AuthService } from '../../../auth.service';

@Component({
  selector: 'app-pms',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './pms.component.html',
  styleUrl: './pms.component.scss'
})
export class PmsComponent {
  userId: any;
 
  visibleWeek: string[] = [];
  currentMonthName: string = '';
  currentYear: number = new Date().getFullYear();
  currentWeekIndex = 0;
  totalWeeks = 0;
  isHolidayEnabled: boolean = false; 
  currentMonthDays: any[] = []; 
  
  totalHours: any;
  projectId!: string;
  month!: any;
  financialYear= '2025-26';
  finYear: any;
  approvalStatus: any;
  user: any;
  roles: any;
  uId: any;
  canEdit: boolean = true;
  canSendApproval: boolean = false;
  managerId: any;
  projectIds: any;
  constructor(private apiService:ApiService,private router:Router, private route: ActivatedRoute,
    private alertService: AlertService,private authService: AuthService
  ){}

  ngOnInit(): void {
    this.user = this.authService.getUser();
    this.roles = this.authService.getRole();
    this.uId    = Number(this.authService.getUserId());

    this.route.queryParamMap.subscribe(params => {
      this.projectId = params.get('projectId')!;
      const urlMonth = params.get('month');
      this.finYear = params.get('year');
      const month = urlMonth ? urlMonth : '';
      this.month = month.split('-').join(' ');
      console.log('month++++++++++++++++++++', this.month);
      this.approvalStatus= params.get('status');
      // this.month = params.get('month')!;
      // this.selectedMonth = rawMonth.split('-').join(' ');
      console.log('month----', this.month);
    });
    this.route.paramMap.subscribe(params => {
      this.userId = Number(params.get('userId'));
     
    })
    
    this.apiService.getProjectById(this.projectId).subscribe((res: any) => {
      const assignedManager = res.assignManagersofProject || [];
      console.log('assignedManegr---', assignedManager);
      this.managerId = assignedManager.map((item: any) => item.id);
      console.log('managerId+++', this.managerId);
    });
    this.generateMonthDays();
    this.getPMSdata();
    this.setPermissions();
  }

  // ngOnChanges() {
  //   if (this.isHolidayEnabled) {
  //     this.currentMonthDays.forEach(d => {
  //       if (d.isWeekend && !d.hours) {
  //         d.hours = 8;
  //       }
  //     });
  //   }
  // }
  
  // generateMonthDays() {
  //   const now = new Date();
  //   const monthIndex = new Date(`${this.month} 1, ${now.getFullYear()}`).getMonth();
  //   console.log('mIndex---',monthIndex );
  //   const daysInMonth = new Date(this.currentYear, monthIndex + 1, 0).getDate();
  //   console.log('dIndex---',daysInMonth );
  //   this.currentMonthDays = [];
  //   for (let day = 1; day <= daysInMonth; day++) {
  //     const date = new Date(this.currentYear, monthIndex, day);
  //     const weekday = date.toLocaleDateString('en-GB', { weekday: 'short' });

  //     this.currentMonthDays.push({
  //       date: date.toLocaleDateString('en-GB'),
  //       day: weekday,
  //       isWeekend: weekday === 'Sat' || weekday === 'Sun',
  //       hours: 0,
  //       description: '',
  //       leave: false,
  //       isHoliday: false
  //     });
  //   }
  // }

  generateMonthDays() {

    if (!this.month || !this.currentYear) {
      this.currentMonthDays = [];
      return;
    }

    const monthMap: any = {
      January: 0,
      February: 1,
      March: 2,
      April: 3,
      May: 4,
      June: 5,
      July: 6,
      August: 7,
      September: 8,
      October: 9,
      November: 10,
      December: 11
    };

    const monthName = this.month.replace('-', ' ').split(' ')[0];
    const monthIndex = monthMap[monthName];

    if (monthIndex === undefined) {
      console.error('Invalid month:', this.month);
      this.currentMonthDays = [];
      return;
    }

    const daysInMonth = new Date(this.currentYear, monthIndex + 1, 0).getDate();

    this.currentMonthDays = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(this.currentYear, monthIndex, day);
      const weekday = dateObj.toLocaleDateString('en-GB', { weekday: 'short' });

      this.currentMonthDays.push({
        date: dateObj.toLocaleDateString('en-GB'),
        day: weekday,
        isWeekend: weekday === 'Sat' || weekday === 'Sun',
        hours: 0,
        description: '',
        leave_or_holiday: false,
        isHoliday: false
      });
    }
  }

  onHolidayToggle(day: any) {
    if (day.isHoliday) {
      day.hours = 0;
      day.description = '';
      day.leave = false;
    }
  }

  getTotalHours() {
    return this.currentMonthDays.reduce(
      (sum, d) => sum + (Number(d.hours) || 0),
      0
    );
  }

  loadUserData(userId: any){
    this.apiService.getProjectById(userId).subscribe((res: any) => {
    });
  }

  goBack(){
    window.history.back();
  }

  updateVisibleWeek(): void {
    const start = this.currentWeekIndex * 7;
    const end = start + 7;
    this.visibleWeek = this.currentMonthDays.slice(start, end);
  }

  nextWeek(): void {
    if (this.currentWeekIndex < this.totalWeeks - 1) {
      this.currentWeekIndex++;
      this.updateVisibleWeek();
    }
  }

  prevWeek(): void {
    if (this.currentWeekIndex > 0) {
      this.currentWeekIndex--;
      this.updateVisibleWeek();
    }
  }

  savePMSData() {
    alert('Testing++++');
    console.log('currentMonth+++++', this.currentMonthDays);
    const body = {
      pms_daily: this.currentMonthDays.map(d => ({
        date: d.date,
        day: d.day,
        hours: d.hours, 
        description: d.description,
        leave_or_holiday: d.leave_or_holiday === true
      })),
      financial_year:this.finYear,
      total_hours: this.getTotalHours(),
      
    };
    
    console.log('Sending+++++++++++++++:', body);
    this.apiService.setPMSdailyForUsers(this.projectId,this.month,this.userId,body).subscribe({
      next: (res: any) => {
          this.alertService.success('PMS data saved successfully!');
          // setTimeout(() => {
          //   window.history.back();
          // }, 2000); 
        
          console.log(res);
        },
        error: (err) => {
          console.error('Error:', err);
          this.alertService.success('Error PMS Data !');
          // window.location.reload();
        }
    });
  }

  // getPMSdata() {
  //   this.apiService.getPMSdailyForUsers(this.projectId, this.month, this.userId, this.financialYear)
  //     .subscribe({
  //       next: (res) => {
  //         console.log('Raw Response:', res);

  //         if (res && res.data && res.data.data && res.data.data.length > 0) {
  //           const rawData = res.data.data[0];
  //           const dataArray = Object.keys(rawData).map(key => rawData[key]);

            
  //           const sortedData = dataArray.sort((a, b) => {
  //             const [dayA, monthA, yearA] = a.date.split('/').map(Number);
  //             const [dayB, monthB, yearB] = b.date.split('/').map(Number);
  //             return new Date(yearA, monthA - 1, dayA).getTime() - new Date(yearB, monthB - 1, dayB).getTime();
  //           });

            
  //           this.currentMonthDays = this.currentMonthDays.map(dayObj => {
  //             const existing = sortedData.find(d => d.date === dayObj.date);
  //             return existing ? { ...dayObj, ...existing } : dayObj;
  //           });
  //           console.log('currentMonthDays----------------', this.currentMonthDays);
  //           this.totalHours = res.data.total_hours || 0;
  //         } else {
  //           console.warn('⚠️ No data found for this month. Showing default list.');
          
  //         }
  //       },
  //       error: (err) => {
  //         console.error("❌ Error fetching PMS data:", err);
  //       }
  //     });
  // }

  getPMSdata() {
    this.apiService.getPMSdailyForUsers(
      this.projectId, this.month, this.userId, this.finYear
    ).subscribe({
      next: (res) => {
        if (res?.data?.data?.length > 0) {
          const rawData = res.data.data[0];
          const dataArray = Object.keys(rawData).map(k => rawData[k]);

          const sortedData = dataArray.sort((a, b) => {
            const [d1, m1, y1] = a.date.split('/').map(Number);
            const [d2, m2, y2] = b.date.split('/').map(Number);
            return new Date(y1, m1 - 1, d1).getTime() - new Date(y2, m2 - 1, d2).getTime();
          });

          this.currentMonthDays = this.currentMonthDays.map(day => {
            const isWeekend = (day.day === 'Sat' || day.day === 'Sun');
            const existing = sortedData.find(d => d.date === day.date);

            return {
              ...day,
              isWeekend,
              hours: existing ? existing.hours : (!isWeekend ? 8 : null),
              description: existing ? existing.description : "",
              leave_or_holiday: existing ? existing.leave_or_holiday : false,
              isHoliday: existing ? existing.isHoliday : false
            };
          });
          console.log('currentDays-----------5---------', this.currentMonthDays);
          this.totalHours = this.getTotalHours();
        } else {
          
          this.currentMonthDays = this.currentMonthDays.map(day => {
            const isWeekend = (day.day === 'Sat' || day.day === 'Sun');
            return {
              ...day,
              isWeekend,
              hours: !isWeekend ? 8 : null,
              description: "",
              leave_or_holiday: false,
              isHoliday: false
            };
          });
          this.totalHours = this.getTotalHours();
        }
      },
      error: err => console.error("Error:", err)
    });
  }

  generateMonthStructure(monthName: string, year: number) {
    const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth(); // Convert month name → number (0-11)
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthDays = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, monthIndex, day);
      const dayName = dateObj.toLocaleString('en-US', { weekday: 'short' }); // Mon, Tue, etc.

      monthDays.push({
        date: `${String(day).padStart(2, '0')}/${String(monthIndex + 1).padStart(2, '0')}/${year}`,
        day: dayName,
        hours: 0,
        description: "",
        leave_or_holiday: "no"
      });
    }
    return monthDays;
  }

  onLeaveToggle(d: any) {
    if (d.leave) {
      d.hours = null;
      d.description = '';
    } else {
      if (!d.isWeekend && !d.isHoliday) {
        d.hours = d.hours || 8;  
      }
    }
  }

  // getTotalHours() {
  //   return this.currentMonthDays
  //     ?.filter(d => !d.leave_or_holidays && !d.isWeekend && !d.isHoliday)
  //     ?.reduce((sum, x) => sum + (Number(x.hours) || 0), 0);
  // }

  
  onLeaveHolidayToggle(d: any) {
    if (d.leave_or_holiday) {
      d.hours = 0;
      d.description = '';
    } else {
      d.hours = 8;
      d.description = '';
    }

    this.totalHours = this.getTotalHours();
  }

  async sendForApproval(){
    const confirmed =await this.alertService.confirm("Are you sure send for approval?");
    if (!confirmed) return;

    const payload = {
      module_type: 'PMS',
      module_record_id: this.userId,
      project_id: this.projectId,
      user_id: this.userId,
      manager_id: this.managerId[0] ,
      month:this.month,
      financial_year:this.finYear
    };

    console.log('payload++++++++++++++++++', payload);
     this.apiService.getApprovalStatus(payload).subscribe({
      next: (res) => window.history.back(),
      error: (err) => console.error('Error:', err)
      
    }); 
  }

  setPermissions() {
    if (this.approvalStatus === 'APPROVED') {
      this.canEdit = false;
      this.canSendApproval = false;
      return;
    }

    this.canEdit = true;
    this.canSendApproval = this.roles === 'developer';
  }

}

