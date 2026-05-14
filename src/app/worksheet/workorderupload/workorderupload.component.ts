import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder,FormGroup,ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../api.services';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../auth.service';
@Component({
  selector: 'app-workorderupload',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './workorderupload.component.html',
  styleUrl: './workorderupload.component.scss'
})
export class WorkorderuploadComponent {

   //selectedFile: File | null = null;
   selectedFile: any;
   uploadMessage: string = '';
   uId: any ;
   projectLists: any;
   selectedProject: any;
   constructor(private router:Router,private fb:FormBuilder, private apiService:ApiService,
    private http:HttpClient, private authService:AuthService){}

   ngOnInit():void{
      this.uId = this.authService.getUserId();
      console.log('id----',this.uId);
      this.apiService.getProjectByLoginUser(this.uId).subscribe((data: any) =>{
        this.projectLists =  data.assignedProject;
        console.log('projLists----',this.projectLists);
      });
  }

  previousPage(){
     this.router.navigate(['/worksheet']);
  }

  onProjectSelected(event: any){
      
      this.selectedProject = event.target.value;
      console.log('selectedProj----',this.selectedProject);
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
    console.log('selectedFile----', this.selectedFile);
  }

  onUpload() {
    if (!this.selectedFile) {
      this.uploadMessage = '⚠️ Please select a file first'; 
      return;
    }

      this.uId = this.authService.getUserId();
    this.apiService.uploadWorkSheet(this.uId,this.selectedProject,this.selectedFile).subscribe({
        next: (res) => {
          console.log("✅ Response from backend:", res);
          this.uploadMessage = res.message || '✅ File uploaded successfully!';
          this.router.navigate(['/worksheet']);
        },
        error: (err) => {
          console.error('❌ Upload error:', err);
          this.uploadMessage = '❌ Upload failed!';
        }
      });
  }

  downloadSampleExcel() {
  const url = 'assets/files/Sample_Excel_File.xlsx';
  this.http.get(url, { responseType: 'blob' }).subscribe((blob) => {
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = 'Sample_Excel_File.xlsx';
    link.click();
    window.URL.revokeObjectURL(link.href);
  });
  }
  
  onProjectChange(){

  }

 

}




