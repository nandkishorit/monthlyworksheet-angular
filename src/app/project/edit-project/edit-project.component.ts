import { Component, OnInit } from '@angular/core';
import { FormControl,ReactiveFormsModule,FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from '../../api.services';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute,RouterModule } from '@angular/router';
import { AlertService } from '../../alert.service';

interface User {
  id: number;
  first_name: string;
  last_name: string;
  roles: string;
  emp_id:string;
  email:string;
  involvement?: number;
  index?:Number;
}

@Component({
  selector: 'app-edit-project',
  standalone: true,
  imports:[ReactiveFormsModule, CommonModule,RouterModule],
  templateUrl: './edit-project.component.html',
  styleUrls: ['./edit-project.component.scss']
})
export class EditProjectComponent implements OnInit {
  
  assignUsers: User[] = [];
  filteredDevelopers: User[] = [];
  selectedDevelopers: User[] = [];
  filteredReviewer: User[] = [];
  selectedReviewer: User[] =[];
  devSearchControl = new FormControl<string>('');
  reviewerSearchControl = new FormControl<string>('');
  editForm!:FormGroup;
  projectId!: number;
  showSuccess = false;
  projectType: any;
  project_type: any;
  projectName: any;
 
  constructor(private apiService: ApiService, private fb:FormBuilder, 
    private router:Router, private route: ActivatedRoute,private alertService: AlertService) {}

  ngOnInit() {
    this.getUsersData();
    
    this.devSearchControl.valueChanges
      .pipe(debounceTime(300))
      .subscribe((value: string | null) => {
        console.log('val--123--',value);
        this.filterUsers(value || '');
    });

    this.reviewerSearchControl.valueChanges
      .pipe(debounceTime(300))
      .subscribe((value: string | null) => {
        console.log('val----',value);
       this.filterReviewers(value || '');
    });

    this.editForm = this.fb.group({
      project_name: ['',Validators.required],
      work_order_id: ['',Validators.required],
      project_description: ['',Validators.required],
      project_type: ['',Validators.required],
      //financial_year: [''],
      start_date:['',Validators.required],
      end_date:['',Validators.required]
    });

   
    this.route.paramMap.subscribe(params => {
      this.projectId = Number(params.get('projectId'));
      if (this.projectId) {
        this.loadProjectData(this.projectId);
      }
    });
}

  getUsersData() {
    this.apiService.getUsersData().subscribe((data: any) => {
      this.assignUsers = data.userDetails;
    });
  }


  loadProjectData(id: number) {
    this.apiService.getProjectById(id).subscribe((res: any) => {
      console.log('Project Data:', res);
      console.log('Project Data123:', res.projectDetailsById[0].project_name);
      const val= res.projectDetailsById[0];
      const assignedUsersList= res.assignedUsersofProject;
      const assignedManagerList = res.assignManagersofProject;
      console.log('assignedUsersLists-----', assignedUsersList);
      console.log('projectType---', val.project_type);
      console.log('editdataa-----',this.editForm);
      this.project_type= val.project_type;
      this.projectName = val.project_name;
      this.editForm.patchValue({
        project_name: val.project_name,
        work_order_id: val.work_order_id,
        project_description: val.project_description,
        project_type:val.project_type,
        //financial_year: val.financial_year,
        start_date: val.start_date,
        end_date: val.end_date,
      });
      this.selectedDevelopers = assignedUsersList;
      this.selectedReviewer = assignedManagerList;
    });
  }

 
  async updateProject() {
    if (this.editForm.valid) {
      const confirmed = await this.alertService.confirm("Are you sure you to update Info?");
      if(!confirmed) return
      this.apiService.updateProject(this.projectId, this.editForm.value)
        .subscribe(res => {
            setTimeout(() => {
            window.location.reload();
          }, 500); 
          //console.log('Updated successfully', res);
          //this.showSuccess = true;
          //setTimeout(() => this.showSuccess = false, 3000); // 3 sec hide
        });
      //}
    }
  }

  filterUsers(searchText: string) {
    console.log('searchjText-------user-----', searchText);
    if (!searchText || searchText.length < 3) {
      this.filteredDevelopers = [];
      return;
    }
    this.filteredDevelopers = this.assignUsers
      .filter(u => (u.roles === 'developer' || u.roles === 'manager') &&
                  (u.first_name.toLowerCase().includes(searchText.toLowerCase()) ||
                    u.last_name.toLowerCase().includes(searchText.toLowerCase())))
      .filter(u => !this.selectedDevelopers.find(s => s.id === u.id));
    console.log('filtereddev------',this.filteredDevelopers);
  }

  filterReviewers(searchText: string) {
  console.log('searchjText------------', searchText);
  if (!searchText || searchText.length < 3) {
    this.filteredReviewer = [];
    return;
  }

  this.filteredReviewer = this.assignUsers
    .filter(u => (u.roles === 'manager' || u.roles === 'developer') &&
                 (u.first_name.toLowerCase().includes(searchText.toLowerCase()) ||
                  u.last_name.toLowerCase().includes(searchText.toLowerCase())))
    .filter(u => !this.selectedReviewer.find(s => s.id === u.id));
  //console.log('filteredReviewer-------------------', this.filteredReviewer);
  }

  addUserToList(user: User) {
    this.selectedDevelopers.push({...user, involvement: 0});
    this.devSearchControl.setValue(''); 
    this.filteredDevelopers = [];
    this.assignDevelopers();
  }

  addReviewerToList(user: User) {
    console.log('user++++++', user);
    
    if (!this.selectedReviewer.find(s => s.id === user.id)) {
      const index = this.selectedReviewer.length + 1;
      console.log('indexing+++++', index);
      this.selectedReviewer.push({ ...user, involvement: 0, index });
    }
    this.reviewerSearchControl.setValue('', { emitEvent: false }); 
    this.filteredReviewer = [];
    console.log('Reviwer+++++', this.selectedReviewer);
    this.assignManagers();
  }
  
  async removeUserFromList(user: User, projectId: any ) {
   
    const confirmed = await this.alertService.confirm("Are you sure want to delete user?");
    if(!confirmed) return
    this.apiService.deleteAssignedUser(user.id,projectId).subscribe({
    next: (res) => {
      console.log("User removed DB", res);
      this.selectedDevelopers = this.selectedDevelopers.filter(u => u.id !== user.id);
    },
    error: (err) => {
      console.error("Failed to remove", err);
    }
  });
    
  }
  async removeReviewerFromList(user: User,projectId: any) {
    const confirmed = await this.alertService.confirm("Are you sure want to delete user?");
    if(!confirmed) return
    this.apiService.deleteAssignedReviewer(user.id,projectId).subscribe({
    next: (res) => {
      console.log("User removed DB", res);
      this.selectedReviewer = this.selectedReviewer.filter(u => u.id !== user.id);
    },
    error: (err) => {
      console.error("Failed to remove", err);
    }
    });
    // this.selectedReviewer = this.selectedReviewer.filter(u => u.id !== user.id);
    // console.log('selectedRev------', this.selectedReviewer );
  }

  onDeveloperSelect(event: any, dev: any) {
    if (event.target.checked) {
      this.selectedDevelopers.push(dev);  
    } else {
      this.selectedDevelopers = this.selectedDevelopers.filter(d => d.id !== dev.id);  
    }
  }
  
  
  async saveAssignedProjectUser() {
    const confirmed =await this.alertService.confirm("Are you sure you want to save this data?");
    if(!confirmed) return
      const projectId = this.projectId;
      console.log("✅ Selected Developers: ", this.selectedDevelopers);
      console.log("✅ Selected Reviewers: ", this.selectedReviewer);
      const payload = {
        project_id: projectId,
        user_id: this.selectedDevelopers.map(dev => dev.id) 
      };

      const payloadManagers ={
        project_id: projectId,
        user_id: this.selectedReviewer.map(rev => rev.id) 
      }
    console.log('payload----',payload);
      
      this.apiService.assignProjectToUser(payload).subscribe({
        next: (res) => {
          setTimeout(() => {
            this.router.navigate(['/project']);
            this.showSuccess = false;
          }, 5000);
         
        },
        error: (err) => {
          console.error("Error assigning developers", err);
        }
      });

      this.apiService.assignProjectToManager(payloadManagers).subscribe({
        next: (res) => {
          setTimeout(() => {
            this.router.navigate(['/project']);
            this.showSuccess = false;
          }, 5000);
         
        },
        error: (err) => {
          console.error("Error assigning managers", err);
        }
      });
      
  }

  cancelAssignedUser(){
    this.router.navigate(['/project']);
  }

  goBack(){
    //window.history.back();
    this.router.navigate(['/project']);
  }

  assignDevelopers() {
    const payload = {
      project_id: this.projectId,
      user_id: this.selectedDevelopers.map(d => d.id)
    };

    this.apiService.assignProjectToUser(payload).subscribe({
      next: res => console.log("Success", res),
      error: err => console.error(err),
    });
  }

  assignManagers(){
    const payloadManagers ={
      project_id:  this.projectId,
      // user_id: this.selectedReviewer.map(rev => rev.id),
      reviewers: this.selectedReviewer.map((rev,i) => ({
        user_id: rev.id,
        approval_level: i+1   
      }))
      
    }
    console.log('payload++++++',payloadManagers);
    this.apiService.assignProjectToManager(payloadManagers).subscribe({
      next: res => console.log("Success", res),
      error: err => console.error(err),
      });
  }
}
