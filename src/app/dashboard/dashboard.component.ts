import { Component } from '@angular/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormGroup,FormBuilder,ReactiveFormsModule } from '@angular/forms';
import { Router,ActivatedRoute,RouterModule } from '@angular/router';
import { ApiService } from '../api.services';
import { debounce, debounceTime } from 'rxjs';
declare var bootstrap: any;
import { AuthService } from '../../auth.service';
import { FinancialYearService } from '../financial-year.service';
import { AlertService } from '../alert.service';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexLegend,
  ApexPlotOptions,
  ApexTooltip,
  ApexDataLabels,
  ApexStroke,
  ApexGrid
} from 'ng-apexcharts';

interface User {
  name: string;
  data: number[];
}

interface projectData {
  id: number;
  project_name: string;
  project_description: string;
  work_order_id: string;
  financial_year: string;
  created_at: Date;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgApexchartsModule, FormsModule,CommonModule,ReactiveFormsModule,RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {

  objectKeys = Object.keys;
  filterForm!: FormGroup;
  
  selectedProject = 'CLASSLINK';
  selectedYear = 2025;
  selectedMonth = 'Jan';
  showAllUsers = false;

  months: string[] = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ];

 
  totalUsers = 48;
  activeProjects = 12;
  pendingApprovals = 7;
  monthlyHours = 1240;

  user: any;
  roles: any;
  userId: any;
  uId: any;
  currentFY: any;
  currentfinancialYears: any;

  projectData : any; 
  filterDataList: any[] = []; 
  projectDataList: any;
  financialYears: any[] = [];
  projectList: any[] = [];  
  currentYear: any;
  projectLists: any[] = [];
  notifications: any[] = [];
  notificationsCount: any;
  projectDetails: any;
  isFiltered = false;
  isUserFlip = false;
  isProjectFlip = false;
  isPendingApproval = false;
  isTotalHoursFlip = false;
  leftUsers: any[] = [];
  rightUsers: any[] = [];
  totalHoursofUsers: any;
  totalHoursofUsersCount: any;
  totalHoursSum: any;
  /* ================= CHARTS ================= */
  summarySeries: ApexAxisChartSeries = [];
  summaryChart: ApexChart = { type: 'line', height: 260, toolbar: { show: false } };
  summaryXAxis: ApexXAxis = { categories: this.months, title: { text: 'Months' } };

  userMonthSeries: ApexAxisChartSeries = [];
  userMonthChart: ApexChart = { type: 'bar', height: 380, toolbar: { show: false } };
  userMonthPlotOptions: ApexPlotOptions = { bar: { horizontal: true, barHeight: '55%', borderRadius: 4 } };
  userMonthXAxis: ApexXAxis = { categories: [], title: { text: 'Hours Worked' } };

  allProjectsSeries: ApexAxisChartSeries = [];
  allProjectsChart: ApexChart = { type: 'bar', stacked: true, height: 400, toolbar: { show: false } };
  allProjectsXAxis: ApexXAxis = { categories: this.months };
  allProjectsPlotOptions: ApexPlotOptions = { bar: { columnWidth: '50%', borderRadius: 4 } };
  allProjectsTooltip: ApexTooltip = { y: { formatter: (val:number) => `${val} hrs` } };
  allProjectsLegend: ApexLegend = { position: 'bottom' };

  multiProjectSeries: ApexAxisChartSeries = [];
  multiProjectChart: ApexChart = { type: 'bar', stacked: true, height: 420, toolbar: { show: false } };
  multiProjectXAxis: ApexXAxis = { categories: this.months };
  multiProjectLegend: ApexLegend = { position: 'bottom' };
  multiProjectTooltip: ApexTooltip;

  /* ================= COMMON UI ================= */
  tooltip: ApexTooltip = { y: { formatter: (val:number) => `${val} hrs` } };
  legend: ApexLegend = { position: 'bottom', fontSize: '12px' };
  dataLabels: ApexDataLabels = { enabled: false };
  stroke: ApexStroke = { width: 1, colors: ['#fff'] };
  grid: ApexGrid = { strokeDashArray: 4 };

  /* ================= DEMO DATA ================= */
  private data: Record<string, User[]> = {
    CLASSLINK: [
      { name: 'Suraj', data: [40,42,38,45,41,43,44,42,46,47,45,48] },
      { name: 'Amit', data: [32,30,34,33,35,32,31,34,36,37,35,36] },
      { name: 'Rohit', data: [25,26,28,27,29,30,31,29,32,33,31,34] },
      { name: 'Neha', data: [22,24,23,25,24,26,27,26,28,29,27,30] }
    ]
  };

  private allProjectsData: Record<string, number[]> = {
    'CLASSLINK': [450,430,470,480,460,500,520,510,490,480,470,500],
    'PMS Tool': [300,320,310,330,340,350,360,370,380,390,400,410],
    'Project X': [150,160,155,170,180,175,160,170,165,160,170,175],
    'HR Tool': [120,130,125,135,140,145,150,155,160,165,170,175]
  };

  private projectsUsersData: Record<string, Record<string, number[]>> = {
    'CLASSLINK': {
      'Suraj': [40,42,38,45,41,43,44,42,46,47,45,48],
      'Amit': [32,30,34,33,35,32,31,34,36,37,35,36],
      'Rohit': [25,26,28,27,29,30,31,29,32,33,31,34]
    },
    'PMS Tool': {
      'Neha': [22,24,23,25,24,26,27,26,28,29,27,30],
      'Vikas': [18,19,20,21,22,23,22,21,23,24,23,25]
    },
    'Project X': {
      'Ravi': [30,32,34,35,31,33,32,34,33,35,36,34],
      'Ankit': [20,22,21,23,25,22,24,23,21,22,23,24]
    }
  };

  constructor(private apiService: ApiService,private fb: FormBuilder,private router:Router,
    private authService:AuthService,private fyService: FinancialYearService,private alertService: AlertService,
    private route: ActivatedRoute,
  ) {

    this.loadDashboardData();
    this.loadAllProjectsData();
    this.loadMultiProjectUsersChart();
    this.loadMultiProjectChart();
   
    this.multiProjectTooltip = {
      shared: false,
      custom: ({ seriesIndex, dataPointIndex }) => {
        const projectName = this.multiProjectSeries[seriesIndex].name as string;
        const users = this.projectsUsersData[projectName] || {};
        let html = `<div style="padding:8px;font-size:12px"><strong>${projectName} – ${this.months[dataPointIndex]}</strong><br/>`;
        Object.entries(users).forEach(([user, data]) => {
          html += `${user}: ${data[dataPointIndex]} hrs<br/>`;
        });
        html += '</div>';
        return html;
      }
    };
  }
  
  ngOnInit(): void {
    this.uId = this.authService.getUserId();
    this.roles = this.authService.getRole();
    console.log('Roles+++++++', this.roles);
    this.currentYear = new Date().getFullYear();
    
    this.filterForm = this.fb.group({
      year: [''],
      month: [''],
      project: ['']
    });
    
    this.loadDashboardCount();
    this.loadLoggedInProjectList();
    this.loadApprovalNotification();
    this.loadTotalHoursOfUsers();
    this.apiService.getProjectListData(this.uId).subscribe((data) => {
    this.projectList = data.projectDetails;
      this.financialYears = [
        ...new Set(
          this.projectList
            .map((item: any) => item.financial_year)
            .filter(Boolean)
        )
      ];
      this.filterForm.patchValue(
        { year: this.currentYear },
        { emitEvent: false }
      );

      console.log('projectList++++', this.projectList);
      console.log('financialYears++++', this.financialYears);
  });

  this.filterForm.valueChanges
    .pipe(debounceTime(300))
    .subscribe(filters => {

      if (!filters.year && !filters.month && !filters.project) {
        return;
      }
      console.log('filters+++++++++++++++++++++++++++', filters);
      this.applyFilters(filters);
    });
  }

  ngOnChanges() {
    this.splitUsers();
  }

  splitUsers() {
    const mid = Math.ceil(this.notifications.length / 2);
    this.leftUsers = this.notifications.slice(0, mid);
    this.rightUsers = this.notifications.slice(mid);
  
  }
  applyFilters(filters: any) {
    this.isFiltered = true;
    this.apiService.getProjectCountList(
      this.uId,
      filters.year || null,
    ).subscribe(res => {
      console.log('response+++++++', res);
      this.projectDetails = res.projectCountDetails[0];
    });

    this.apiService.getDashboardProjectCountData(
      this.uId,
      filters.year || null,
      filters.month || null,
      filters.project || null
    ).subscribe(res => {
      console.log('response+++++++', res);
      this.projectData = res.data;
    });

    // Notification 
    this.apiService.getApprovalNotification(
      this.uId,
      filters.year || null,
      filters.month || null,
      filters.project || null
    ).subscribe(res => {
      console.log('response+++++++', res);
       this.notifications = res.notificationDetails;
       this.notificationsCount = this.notifications.length;
    });
    //
    this.apiService.getTotalHoursofUsers(
      this.uId,
      filters.year || null,
      filters.month || null,
      filters.project || null
    ).subscribe(res => {
      console.log('response+++++++', res);
       this.totalHoursofUsers = res.totalHoursDetails;
       console.log('totalHours',this.totalHoursofUsers );
       this.totalHoursofUsersCount = this.totalHoursofUsers.length;
       this.calculateTotalHours();
    });
  }

  loadDashboardCount() {
    this.apiService.getProjectCountList(this.uId,this.currentYear).subscribe(res => {
      this.projectDetails = res.projectCountDetails[0];
    });
  }

  loadLoggedInProjectList() {
    this.apiService.getLoggedInProjectList(this.uId,this.currentYear,this.roles).subscribe(res => {
      this.projectLists = res.projectDetails;
      console.log('plist+++++++',  this.projectLists);
    });
  }

  loadApprovalNotification() {
    this.apiService.getApprovalNotification(this.uId,this.currentYear).subscribe(res => {
      this.notifications = res.notificationDetails;
      this.notificationsCount = this.notifications.length;
      console.log('Notification+++++++',this.notifications);
    });
  }

  loadTotalHoursOfUsers() {
    this.apiService.getTotalHoursofUsers(this.uId,this.currentYear).subscribe(res => {
      this.totalHoursofUsers = res.totalHoursDetails;
      console.log('totalHours',this.totalHoursofUsers );
      this.totalHoursofUsersCount = this.totalHoursofUsers.length;
      this.calculateTotalHours();
      // this.totalHoursSum = this.totalHoursofUsers
      //   .reduce((sum: number, user: { total_hours: any; }) => sum + (Number(user.total_hours) || 0), 0);
      });
  }
  calculateTotalHours(){
    this.totalHoursSum = this.totalHoursofUsers
        .reduce((sum: number, user: { total_hours: any; }) => sum + (Number(user.total_hours) || 0), 0);
      
  }
    
  loadDashboardData() {
    const users = this.data[this.selectedProject];
    console.log('users+++++++1', users);
    const totals = this.months.map((_, i) =>
      users.reduce((sum:number, u:User) => sum + u.data[i], 0)
    );
    this.summarySeries = [{ name: 'Total Hours', data: totals }];
    this.updateUserMonthChart();
  }

  onMonthChange() { 
    this.updateUserMonthChart();
  }

  private updateUserMonthChart() {
    const users = this.data[this.selectedProject];
    const monthIndex = this.months.indexOf(this.selectedMonth);
    this.userMonthSeries = [{
      name: 'Hours',
      data: users.map(u => u.data[monthIndex])
    }];
    this.userMonthXAxis = { categories: users.map(u => u.name), title: { text: 'Hours Worked' } };
  }

  loadAllProjectsData() {
    this.allProjectsSeries = Object.keys(this.allProjectsData).map(project => ({
      name: project,
      data: this.allProjectsData[project]
    }));
  }

  /* ================= NEW CHART ================= */
  private loadMultiProjectUsersChart() {
    const series: ApexAxisChartSeries = [];
    Object.entries(this.projectsUsersData).forEach(([project, users]) => {
      Object.entries(users).forEach(([user, data]) => {
        series.push({ name: `${project} - ${user}`, data });
      });
    });
    this.multiProjectSeries = series;
  }

  loadMultiProjectChart() {
    this.multiProjectSeries = Object.entries(this.projectsUsersData).map(([project, users]) => ({
      name: project,
      data: this.months.map((_, i) =>
        Object.values(users).reduce((sum, u) => sum + u[i], 0)
      )
    }));
  }

  openNotifications() {
    const el = document.getElementById('notificationOffcanvas');
    console.log('el++++++++',el);
    const offcanvas = new bootstrap.Offcanvas(el);
    offcanvas.show();
  }

  resetFilters(){
    this.isFiltered = false;
    //this.filterForm.reset();
    this.filterForm.reset({
      year: this.currentYear,
      month:'',
      project: ''
    });
    this.projectDataList = [...this.projectData];
  }

}
