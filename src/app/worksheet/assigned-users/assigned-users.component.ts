
import { Component } from '@angular/core';
import { ApiService } from '../../api.services';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../auth.service';

@Component({
  selector: 'app-assigned-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assigned-users.component.html',
  styleUrl: './assigned-users.component.scss'
})
export class AssignedUsersComponent {
  assignedUsers : any
  userId: any
  user: any;
      
  constructor(private apiService:ApiService, private router:Router,private route: ActivatedRoute,
    private authService:AuthService){}
  ngOnInit(): void{
      this.user = this.authService.getUser();
      this.apiService.assignedUsersToManager(this.user).subscribe((data) =>{
      this.assignedUsers = data.assignedUsers;
    })

    this.route.paramMap.subscribe(params => {
      this.userId = Number(params.get('projectId'));
      if (this.userId) {
        this.editWorkOrder(this.userId);
      }
    });
  }

  editWorkOrder(userId: any){
   this.router.navigate(['/assignedusers/worksheet',userId]);
  }

  // editWorkOrder(projectId: any,userId:any){
  //  this.router.navigate(['/assignedusers/worksheet',projectId]);
  // }

}
