import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api.services';
import { Router } from '@angular/router';

@Component({
  selector: 'app-billingperson',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './billingperson.component.html',
  styleUrl: './billingperson.component.scss'
})
export class BillingpersonComponent {
  billingPersonData: any;
  userDetails: any;
  
  constructor(private apiService:ApiService,private router:Router){

  }
  ngOnInit(): void{
    this.getUsersData();
  }

  getUsersData(){
    this.apiService.getUsersData().subscribe((data) => {
      this.billingPersonData = data.userDetails;
    })
  }

  createUsers(){
    
    this.router.navigate(['/users/create']);
  }
}
