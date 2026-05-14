import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api.services';
import { FormGroup,FormBuilder,ReactiveFormsModule } from '@angular/forms';
import { Router,ActivatedRoute } from '@angular/router';
import { saveAs } from 'file-saver';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-worksheet',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './worksheet.component.html',
  styleUrl: './worksheet.component.scss'
})
export class WorksheetComponent {
  workSheetList:any;
  user: any;
  roles: any;
  userId: any;
  uId: any;
  constructor(private apiService:ApiService,private fb: FormBuilder,
    private router:Router, private authService:AuthService,private route:ActivatedRoute){

  }

  ngOnInit(): void{
    this.user = this.authService.getUser();
    this.roles = this.authService.getRole();
    this.uId    = this.authService.getUserId();
    if(this.roles == 'manager'){
        this.route.paramMap.subscribe(params => {
        this.userId = Number(params.get('userId'));
        if (this.userId) {
         
          this.apiService.getWorkListAssignedUser(this.userId).subscribe((data) =>{
          this.workSheetList = data.workList
          });
        }
        });
    }
     if(this.roles == 'developer'){
       console.log('rols-----',this.roles);
       this.apiService.getWorkListAssignedUser(this.uId).subscribe((data) =>{
       this.workSheetList = data.workList
     });
    }
  }
  uploadWorkSheet(){
    this.router.navigate(['/worksheet/upload']);
  }

  downloadFile(order: any) {
    this.apiService.downloadWorkSheet(order.file_name).subscribe((blob: Blob) => {
     
      saveAs(blob, order.file_name); 
    
    });
  }

  // approvalStatus(event: any){
  //   const confirmed = confirm("Are you sure you want to update approval status?");
  //   if(confirmed){
  //     const approvalStatus= event.target.value;
  //     const data ={
  //         "project_id":"9",
  //         "status":approvalStatus,
  //         "month":"October"
  //       }
  //       this.apiService.approvalStatus(this.uId, data).subscribe({
  //         next: (res) => {
  //           console.log('✅ Approval status updated successfully:', res);
            
  //           this.workSheetList; 
  //         },
  //         error: (err) => {
  //           console.error('❌ Error updating approval status:', err);
  //         }
  //       });
  //     }
  // }

  approvalStatus(event: any,projectId: number, month: string) {
      const confirmed = confirm("Are you sure you want to update approval status?");
      if (!confirmed) return;

      const approvalStatus = event.target.value;

      const data = {
        project_id: projectId,
        status: approvalStatus,
        month: month
      };
      console.log('data----',data);
      this.apiService.approvalStatus(this.userId,data).subscribe({
        next: (res) => {
          console.log('✅ Approval status updated successfully:', res);

          // Option 1: Update only the changed record in UI
          const updatedItem = this.workSheetList.find(
            (item: any) => item.project_id === projectId && item.month === month
          );
          if (updatedItem) {
            updatedItem.status = approvalStatus;
          }
        },
        error: (err) => {
          console.error('❌ Error updating approval status:', err);
        }
      });
    }
    goBack(){
      this.router.navigate(['/assignedusers']);
    }
 }
