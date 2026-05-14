import { Component, OnInit,Pipe, PipeTransform } from '@angular/core';
import { FormBuilder, FormControl, FormGroup,ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';

import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, TextRun } from 'docx';
import { ApiService } from '../api.services';
import { Router } from '@angular/router';
import * as ExcelJS from 'exceljs';
import * as FileSaver from 'file-saver';
import { debounce, debounceTime } from 'rxjs';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

interface WorkOrder {
  id: number;
  project_name: string;
  project_description: string;
  billing_person: string;
  wo_id: number;
  total_hours: number;
  financial_year:string;
  month:string;
  created_at: Date;
  projectName: any;
}

@Component({
  selector: 'app-workorder-template',
  standalone: true,
  imports:[CommonModule,ReactiveFormsModule,
           MatFormFieldModule,
           MatSelectModule,
           MatChipsModule,
           MatIconModule,
           MatInputModule,
           MatButtonModule],
  templateUrl: './workorder.component.html',
  styleUrls: ['./workorder.component.scss']
})
export class WorkorderComponent implements OnInit {
  filterForm!: FormGroup;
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
  financialYears: string[] = [];
  projectName: any;
  filteredMonths = [...this.months];
  currentYear: any;
  constructor(private fb: FormBuilder, private apiService: ApiService, private router:Router) {
  }

  ngOnInit(): void {
    this.currentYear = new Date().getFullYear();
    
    this.filterForm = this.fb.group({
      year: [''],
      month: [[]],
      project: ['']
    });
    console.log('FilterForm+++++', this.filterForm);
    this.apiService.getWorkOrderDetails().subscribe(res => {
      this.workOrders = res.data || [];
      console.log('workOrders------', this.workOrders );
      this.financialYears = [
        ...new Set(
          this.workOrders
            .map((item: any) => item.financial_year)
            .filter(Boolean)
        )
      ];
      this.filterForm.patchValue({ year: this.currentYear,month:  []});
      this.financialYears = [...this.financialYears];
      console.log('fyears----', this.financialYears);
    });

    this.filterForm.valueChanges
      .pipe(debounceTime(300))
      .subscribe(val => {
        this.applyFilters(val);
    });
  }

 
  getWorkOrderLists(){
    this.apiService.getWorkOrderDetails().subscribe((workOrderList)=>{
      this.workOrders = workOrderList.data || []; 
      console.log('workOrder------------',  this.workOrders);
    
      this.financialYears = [
        ...new Set(
          this.workOrders
            .map((item: any) => item.financial_year)
            .filter(Boolean)
        )
      ];
       console.log('fyears----', this.financialYears);
      })
    
  }

  applyFilters(filters: any) {
    const { year, month, project } = filters;
    console.log('filterVal123------', filters);
    this.apiService.getWorkOrderFilteredDetails(year,month,project).subscribe((workOrderFilteredList)=>{
      this.workOrders = workOrderFilteredList.data; 
      console.log('workOrder------------',  this.workOrders);
      this.workOrderLists = workOrderFilteredList.data;
      
    })

    // this.workOrderLists = this.workOrders.filter(order => {
    //   console.log('order----', order);
    //   const createdDate = new Date(order.created_at); // string → Date
    //   //const matchesYear = year ? createdDate.getFullYear() === +year : true;
    //   const matchesYear = year ? order.financial_year === year : true;
    //   const matchesMonth = month ? order.month === month : true; // month filter
    //   console.log('matchMonth----', matchesMonth);
    //   const matchesProject = project ? order.project_name.toLowerCase().includes(project.toLowerCase()) : true;
    //   console.log('matchproject----',matchesProject);
    //   return matchesYear && matchesMonth && matchesProject;
    // });
  }

  resetFilters() {
    //this.filterForm.reset();
    this.filterForm.reset({
      year: null,
      month:'',
      project: ''
    });
    this.workOrderLists = [...this.workOrders];
  }
  
  createOrder(){
    this.router.navigate(['/timesheet/create']);
    console.log('Create Time Sheet !!');
  }


//   async exportToExcel() {
//     const workbook = new ExcelJS.Workbook();
//     const grouped = this.workOrderLists.reduce((acc: any, order: any) => {

//   // ✅ Unique key (project + WO + Month + Year)
//   const key = `${order.project_name}_${order.work_order_id}_${order.month}_${order.financial_year}`;

//   if (!acc[key]) {
//     acc[key] = {
//       project_name: order.project_name,
//       project_description: order.project_description,
//       month: order.month,
//       financial_year: order.financial_year,
//       project_code: order.project_code,
//       wo_id: order.work_order_id,
//       rows: [],
//     };
//   }

//   if (order.users && order.users.length > 0) {
//     order.users.forEach((user: any) => {
//       acc[key].rows.push({
//         name: `${user.first_name} ${user.last_name}`,
//         hours: user.hours,
//         wo: order.work_order_id,
//         comment: order.comments || "",
//       });
//     });
//   } else {
//     acc[key].rows.push({
//       name: '',
//       hours: order.total_hours,
//       wo: order.work_order_id,
//       comment: order.comments || "",
//     });
//   }

//   return acc;
// }, {} as Record<string, any>);



//     // --- MASTER TAB ---
//     const masterSheet = workbook.addWorksheet('Master');
//     let currentRow = 1;

//     Object.values(grouped).forEach((order: any) => {
//       // Project Title
//       masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
//       masterSheet.getCell(`A${currentRow}`).value = order.project_name;
//       masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
//       masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 14, color: { argb: '000000' } };
//       masterSheet.getCell(`A${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4F81BD' } };
//       currentRow++;

//       // Project Description
//       masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
//       masterSheet.getCell(`A${currentRow}`).value = order.project_description;
//       masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
//       masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: '000000' } };
//       masterSheet.getCell(`A${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8D9D5' } };
//       currentRow++;

//       // month
//       masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
//       masterSheet.getCell(`A${currentRow}`).value = order.month;
//       masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
//       masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 12, color: { argb: '000000' } };
//       masterSheet.getCell(`A${currentRow}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8D9D5' } };
//       currentRow++;

//       // Table Header
//       const headerRow = masterSheet.addRow(['Name', 'Hours', 'WO', 'Comments']);
//       headerRow.eachCell((cell) => {
//         cell.font = { bold: true };
//         cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'BDD7EE' } };
//         cell.alignment = { horizontal: 'center', vertical: 'middle' };
//         cell.border = {
//           top: { style: 'thin' },
//           left: { style: 'thin' },
//           bottom: { style: 'thin' },
//           right: { style: 'thin' },
//         };
//       });
//       currentRow++;

//       // Rows
//       const rows = order.rows;
//       rows.forEach((r: any, i: number) => {
//         const row = masterSheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
//         row.height = 20;
//         row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
//       });

//       // Merge WO_ID cells if multiple rows
//       if (rows.length > 1) {
//         masterSheet.mergeCells(`C${currentRow}:C${currentRow + rows.length - 1}`);
//       }

//       currentRow += rows.length;

//       // Total Row (fill only used cells)
//       const totalHours = rows.reduce((sum: number, r: any) => sum + r.hours, 0);
//       const totalRow = masterSheet.addRow(['Total', totalHours, '', '']);
//       totalRow.font = { bold: true };
//       totalRow.height = 20;
//       for (let i = 1; i <= 4; i++) {
//         totalRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE699' } };
//       }

//       currentRow += 2; // gap before next project
//     });

//     masterSheet.columns = [
//       { width: 25 }, // Name
//       { width: 10 }, // Hours
//       { width: 12 }, // WO
//       { width: 40 }, // Comments
//     ];

//     // --- INDIVIDUAL PROJECT TABS ---
//     Object.values(grouped).forEach((order: any) => {
//       const sheet = workbook.addWorksheet(order.project_name);
//       let rowNum = 1;

//       // Project Title
//       sheet.mergeCells(`A${rowNum}:D${rowNum}`);
//       sheet.getCell(`A${rowNum}`).value = order.project_name;
//       sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center', vertical: 'middle' };
//       sheet.getCell(`A${rowNum}`).font = { bold: true, size: 14, color: { argb: '000000' } };
//       sheet.getCell(`A${rowNum}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4F81BD' } };
//       rowNum++;

//       // Project Description
//       sheet.mergeCells(`A${rowNum}:D${rowNum}`);
//       sheet.getCell(`A${rowNum}`).value = order.project_description;
//       sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center', vertical: 'middle' };
//       sheet.getCell(`A${rowNum}`).font = { bold: true, size: 12, color: { argb: '000000' } };
//       sheet.getCell(`A${rowNum}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8D9D5' } };
//       rowNum++;

//       // Table Header
//       const headerRowSheet = sheet.addRow(['Name', 'Hours', 'WO', 'Comments']);
//       headerRowSheet.eachCell((cell) => {
//         cell.font = { bold: true };
//         cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'BDD7EE' } };
//         cell.alignment = { horizontal: 'center', vertical: 'middle' };
//         cell.border = {
//           top: { style: 'thin' },
//           left: { style: 'thin' },
//           bottom: { style: 'thin' },
//           right: { style: 'thin' },
//         };
//       });
//       rowNum++;

//       // Rows with WO_ID merge
//       const rows = order.rows;
//       rows.forEach((r: any, i: number) => {
//         const row = sheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
//         row.height = 20;
//         row.getCell(3).alignment = { horizontal: 'center', vertical: 'middle' };
//       });

//       if (rows.length > 1) {
//         sheet.mergeCells(`C${rowNum}:C${rowNum + rows.length - 1}`);
//       }
//       rowNum += rows.length;

//       // Total Row
//       const totalHours = rows.reduce((sum: number, r: any) => sum + r.hours, 0);
//       const totalRow = sheet.addRow(['Total', totalHours, '', '']);
//       totalRow.font = { bold: true };
//       totalRow.height = 20;
//       for (let i = 1; i <= 4; i++) {
//         totalRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE699' } };
//       }

//       sheet.columns = [
//         { width: 25 },
//         { width: 10 },
//         { width: 12 },
//         { width: 40 },
//       ];
//     });
//     const selectedMonth = this.filterForm.get('month')?.value || 'AllMonths';
//     const selectedYear = this.filterForm.get('year')?.value || 'AllYear';
//     // --- EXPORT ---
//     //new Date().toISOString().slice(0, 10)
//     const buffer = await workbook.xlsx.writeBuffer();
//     FileSaver.saveAs(new Blob([buffer]), `MonthlyTimeSheet_${selectedMonth}_${selectedYear}.xlsx`);
//   }

async exportToExcel() {
  
  const workbook = new ExcelJS.Workbook();
  const grouped = this.workOrderLists.reduce((acc: any, order: any) => {
    
    const key = `${order.project_name}_${order.month}_${order.financial_year}`;
    this.projectName = order.project_name

    if (!acc[key]) {
      acc[key] = {
        project_name: order.project_name,
        project_description: order.project_description,
        project_type: order.project_type,
        month: order.month,
        financial_year: order.financial_year,
        project_code: order.project_code,
        wo_id: order.work_order_id,
        rows: []
      };
    }

    if (order.users?.length) {
      order.users.forEach((user: any) => {
        acc[key].rows.push({
          name: `${user.first_name} ${user.last_name}`,
          hours: Number(user.hours),
          wo: order.work_order_id,
          comment: order.comments || ''
        });
      });
    } else {
      acc[key].rows.push({
        name: '',
        hours: Number(order.total_hours),
        wo: order.work_order_id,
        comment: order.comments || ''
      });
    }

    return acc;
  }, {});

  // /* ===============================
  //    2️⃣ MASTER SHEET (OLD DESIGN)
  //    =============================== */
  // const masterSheet = workbook.addWorksheet('Master');
  // let currentRow = 1;
  
  // Object.values(grouped).forEach((order: any) => {
  
  //   // 🔷 Project Name
  //   masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
  //   masterSheet.getCell(`A${currentRow}`).value = order.project_name;
  //   masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center', vertical: 'middle' };
  //   masterSheet.getCell(`A${currentRow}`).font = { bold: true, size: 14 };
  //   masterSheet.getCell(`A${currentRow}`).fill = {
  //     type: 'pattern',
  //     pattern: 'solid',
  //     fgColor: { argb: '4F81BD' }
  //   };
  //   currentRow++;

  //   // 🔷 Project Description
  //   masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
  //   masterSheet.getCell(`A${currentRow}`).value = order.project_description;
  //   masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center' };
  //   masterSheet.getCell(`A${currentRow}`).font = { bold: true };
  //   masterSheet.getCell(`A${currentRow}`).fill = {
  //     type: 'pattern',
  //     pattern: 'solid',
  //     fgColor: { argb: 'E8D9D5' }
  //   };
  //   currentRow++;

  //   // 🔷 Month
  //   masterSheet.mergeCells(`A${currentRow}:D${currentRow}`);
  //   masterSheet.getCell(`A${currentRow}`).value = order.month;
  //   masterSheet.getCell(`A${currentRow}`).alignment = { horizontal: 'center' };
  //   masterSheet.getCell(`A${currentRow}`).font = { bold: true };
  //   masterSheet.getCell(`A${currentRow}`).fill = {
  //     type: 'pattern',
  //     pattern: 'solid',
  //     fgColor: { argb: 'E8D9D5' }
  //   };
  //   currentRow++;

  //   // 🔷 Table Header
  //   const header = masterSheet.addRow(['Project Name', 'Project Description', 'WO', 'Month','Total Hours']);
  //   header.eachCell(cell => {
  //     cell.font = { bold: true };
  //     cell.alignment = { horizontal: 'center' };
  //     cell.fill = {
  //       type: 'pattern',
  //       pattern: 'solid',
  //       fgColor: { argb: 'BDD7EE' }
  //     };
  //     cell.border = {
  //       top: { style: 'thin' },
  //       left: { style: 'thin' },
  //       bottom: { style: 'thin' },
  //       right: { style: 'thin' }
  //     };
  //   });
  //   currentRow++;

  //   // 🔷 Data Rows
  //   const rows = order.rows;
  //   rows.forEach((r: any, i: number) => {
  //     const row = masterSheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
  //     row.height = 20;
  //     row.getCell(3).alignment = { horizontal: 'center' };
  //   });

  //   if (rows.length > 1) {
  //     masterSheet.mergeCells(`C${currentRow}:C${currentRow + rows.length - 1}`);
  //   }

  //   currentRow += rows.length;

  //   // 🔷 Total
  //   const total = rows.reduce((s: number, r: any) => s + r.hours, 0);
  //   const totalRow = masterSheet.addRow(['Total', total, '', '']);
  //   totalRow.font = { bold: true };
  //   for (let i = 1; i <= 4; i++) {
  //     totalRow.getCell(i).fill = {
  //       type: 'pattern',
  //       pattern: 'solid',
  //       fgColor: { argb: 'FFE699' }
  //     };
  //   }

  //   currentRow += 2;
  // });

  // masterSheet.columns = [
  //   { width: 25 },
  //   { width: 10 },
  //   { width: 12 },
  //   { width: 40 }
  // ];

    const masterSheet = workbook.addWorksheet('Master');

    // 🔹 Header Row
    const headerRow = masterSheet.addRow([
      'Project Name',
      'Project Description',
      'Project Type',
      'Work Order Id',
      'Month',
      'Total Hours'
    ]);

    headerRow.eachCell(cell => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'left', vertical: 'middle' };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '4F81BD' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // 🔹 Data Rows
    Object.values(grouped).forEach((order: any) => {
      console.log('order++++++', order);
      masterSheet.addRow([
        order.project_name,
        order.project_description,
        order.project_type,
        order.wo_id,
        order.month,
        order.rows.reduce((sum: number, r: any) => sum + Number(r.hours || 0), 0)
      ]);
    });

    // 🔹 Column Widths
    masterSheet.columns = [
      { width: 25 }, // Project Name
      { width: 35 }, // Description
      { width: 35 }, // Description
      { width: 15 }, // WO
      { width: 15 }, // Month
      { width: 15 }  // Total Hours
    ];


  /* ===============================
     3️⃣ PROJECT TABS (OLD DESIGN)
     =============================== */
  const projectMap: any = {};

  Object.values(grouped).forEach((order: any) => {
    if (!projectMap[order.project_name]) {
      projectMap[order.project_name] = [];
    }
    projectMap[order.project_name].push(order);
  });

  Object.keys(projectMap).forEach(projectName => {
    const sheet = workbook.addWorksheet(projectName.substring(0, 31));
    let rowNum = 1;

    projectMap[projectName].forEach((order: any) => {
     
      // Title
      sheet.mergeCells(`A${rowNum}:D${rowNum}`);
      sheet.getCell(`A${rowNum}`).value = order.project_name;
      sheet.getCell(`A${rowNum}`).font = { bold: true, size: 14 };
      sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center' };
      sheet.getCell(`A${rowNum}`).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '4F81BD' }
      };
      rowNum++;

      // Description
      sheet.mergeCells(`A${rowNum}:D${rowNum}`);
      sheet.getCell(`A${rowNum}`).value = order.project_description;
      sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center' };
      sheet.getCell(`A${rowNum}`).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'D1981F' }
      };
      rowNum++;

      // Month
      sheet.mergeCells(`A${rowNum}:D${rowNum}`);
      sheet.getCell(`A${rowNum}`).value = order.month;
      sheet.getCell(`A${rowNum}`).font = { bold: true };
      sheet.getCell(`A${rowNum}`).alignment = { horizontal: 'center' };
      sheet.getCell(`A${rowNum}`).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'CED11F' }
      };
      rowNum++;

      // Header
      sheet.addRow(['Name', 'Hours', 'WO', 'Comments']).font = { bold: true };
      rowNum++;

      const rows = order.rows;
      rows.forEach((r: any, i: number) => {
        sheet.addRow([r.name, r.hours, i === 0 ? r.wo : '', r.comment]);
      });

      rowNum += rows.length;
      
      const total = rows.reduce((s: number, r: any) => s + r.hours, 0);
      sheet.addRow(['Total', total, '', '']).font = { bold: true };

      rowNum += 2;
    });

    sheet.columns = [
      { width: 25 },
      { width: 10 },
      { width: 12 },
      { width: 40 }
    ];
  });

  /* ===============================
     4️⃣ EXPORT
     =============================== */
  const selectedMonth = this.filterForm.get('month')?.value || 'AllMonths';
  const selectedYear = this.filterForm.get('year')?.value || 'AllYear';
  const projectNames = this.filterForm.get('project')?.value ||'AllProjects';

  const buffer = await workbook.xlsx.writeBuffer();
  FileSaver.saveAs(
    new Blob([buffer]),
    `MonthlyTimeSheet_${selectedMonth}_${selectedYear}_${projectNames}.xlsx`
  );
}
/*************************************** */
 filterMonths(event: any) {
    const value = event.target.value.toLowerCase();
    this.filteredMonths = this.months.filter(m =>
      m.toLowerCase().includes(value)
    );
  }

  toggleAll() {
    if (this.isAllSelected()) {
      this.monthsControl?.setValue([]);
    } else {
      this.monthsControl?.setValue(this.months);
    }
  }

  isAllSelected() {
    return this.monthsControl?.value?.length === this.months.length;
  }

  remove(month: string) {
    const selected = this.monthsControl?.value || [];
    this.monthsControl?.setValue(
      selected.filter((m: string) => m !== month)
    );
  }

  applyFilter() {
    console.log("Selected Months:", this.monthsControl?.value);
  }

  isDropdownOpen = false;

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

isSelected(month: string) {
  return this.monthsControl?.value?.includes(month);
}

toggleMonth(month: string) {
  const selected = this.monthsControl?.value || [];

  if (selected.includes(month)) {
    this.monthsControl?.setValue(
      selected.filter((m: string) => m !== month)
    );
  } else {
    this.monthsControl?.setValue([...selected, month]);
  }
}

  get monthsControl() {
    return this.filterForm.get('month');
  }
}
