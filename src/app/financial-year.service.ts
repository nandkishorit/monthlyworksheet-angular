import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FinancialYearService {

  constructor() { }

  private financialYearSource = new BehaviorSubject<string | null>(null);
  financialYear$ = this.financialYearSource.asObservable();

  setFinancialYear(year: string) {
    this.financialYearSource.next(year);
  }

  getFinancialYear() {
    return this.financialYearSource.getValue();
  }

  getCurrentFinancialYear(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    return (month >= 4)
      ? `${year}-${(year + 1).toString().slice(-2)}`
      : `${year - 1}-${year.toString().slice(-2)}`;
  }

  
  getFinancialYearList(count: number = 10): string[] {
    const list: string[] = [];

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

   
    let startYear = month >= 4 ? year : year - 1;
    
    for (let i = 0; i < count; i++) {
      const fy = `${startYear - i}-${(startYear - i + 1).toString().slice(-2)}`;
      list.push(fy);
    }
    console.log('sYear----', list);
    return list;
  }

  
  getYearDateRange(financialYear: string) {
    if (!financialYear) return null;

    const [startYearStr] = financialYear.split('-');
    const startYear = Number(startYearStr);

    const startDate = `January ${startYear}`;
    const endDate   = `December ${startYear}`;

    return {
      startDate,
      endDate
    };
  }

  getMonthsForFinancialYear(financialYear: string) {
    if (!financialYear) return [];
    
    const [startYearStr,endTearStr] = financialYear.split('-');
    console.log('startYearStr' , startYearStr);

    const year = Number(startYearStr);
    const lyear = Number(endTearStr);

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    return months.map(m => `${m} ${year}`);
  }

  getMonthsForNextFinancialYear(financialYear: string) {
    if (!financialYear) return [];
    
    const [startYearStr,endYearStr] = financialYear.split('-');
    const year = Number(startYearStr);
    const nextYear = Number("20" + endYearStr);

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const nextFinancialMonths = [
      'January', 'February', 'March'
    ];
    
    const fullList = [
    ...months.map(m => `${m} ${year}`),            
    ...nextFinancialMonths.map(m => `${m} ${nextYear}`) 
  ];

  return fullList;
  }

 
  getMonthsBetween(start: string, end: string): string[] {

    if (!start || !end) {
      console.error("Invalid dates:", start, end);
      return [];
    }

    const [startMonth, startYear] = start.split(" ");
    const [endMonth, endYear] = end.split(" ");

    if (!startMonth || !startYear || !endMonth || !endYear) {
      console.error("Invalid format: Must be 'Month YYYY'");
      return [];
    }

    const months = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];

    const startIndex = months.indexOf(startMonth);
    const endIndex = months.indexOf(endMonth);

    let sYear = Number(startYear);
    let eYear = Number(endYear);

    let result: string[] = [];

    let year = sYear;
    let monthIdx = startIndex;

    while (year < eYear || (year === eYear && monthIdx <= endIndex)) {
      result.push(`${months[monthIdx]} ${year}`);
      monthIdx++;

      if (monthIdx === 12) {
        monthIdx = 0;
        year++;
      }
    }
   
    return result;
  }

  getMonthsBetweenFinYear(startDate: string, endDate: string) {
    const result: any[] = [];

    let start = new Date(startDate);
    const end = new Date(endDate);

    start.setDate(1); 

    while (start <= end) {
      const monthName = start.toLocaleString('default', { month: 'long' });
      const year = start.getFullYear();

      result.push({
        month: `${monthName} ${year}`,
        value: `${monthName}-${year}`
      });

      start.setMonth(start.getMonth() + 1);
    }

    return result;
  }

}
