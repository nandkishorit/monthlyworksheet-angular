import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api.services';

@Component({
  selector: 'app-usermaster',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './usermaster.component.html',
  styleUrl: './usermaster.component.scss'
})
export class UsermasterComponent {
  assignUsers: any;
  selectedProject = { name: '' };
  devSearch = '';
  revSearch = '';
  filteredDevelopers = [];
  filteredManagers = [];
  selectedDevelopers: any[] = [];
  selectedManagers: any[] = [];

  constructor(private apiService:ApiService){}
    developers = [
    { name: 'Rahul Sharma', involvement: 50 },
    { name: 'Ankit Verma', involvement: 30 },
    { name: 'Priya Singh', involvement: 20 }
    ]  ;

    reviewers = [
    { name: 'Manager A', involvement: 40 },
    { name: 'Manager B', involvement: 60 }
    ];

    ngOnInit(): void{
      this.getUsersData();
    }
    
    
    getUsersData(){
      this.apiService.getUsersData().subscribe((data) => {
        console.log('data----', data );
        this.assignUsers = data.userDetails;
        console.log('assignedUsers----', this.assignUsers );
      })
    }



// Filter suggestions
// filterUsers(role: string, keyword: string) {
//   const filtered = this.assignUsers
//     .filter(u => u.roles === role && (u.first_name + ' ' + u.last_name).toLowerCase().includes(keyword.toLowerCase()));

//   if (role === 'developer') this.filteredDevelopers = filtered;
//   if (role === 'manager') this.filteredManagers = filtered;
// }

// Add user to selected list
addUserToList(user: any, role: string) {
  if (role === 'developer' && !this.selectedDevelopers.includes(user)) {
    this.selectedDevelopers.push({...user, involvement: 0});
    this.devSearch = '';
    this.filteredDevelopers = [];
  }
  if (role === 'manager' && !this.selectedManagers.includes(user)) {
    this.selectedManagers.push({...user, involvement: 0});
    this.revSearch = '';
    this.filteredManagers = [];
  }
}

// Remove user
removeUserFromList(user: any, role: string) {
  if (role === 'developer') this.selectedDevelopers = this.selectedDevelopers.filter(u => u !== user);
  if (role === 'manager') this.selectedManagers = this.selectedManagers.filter(u => u !== user);
}

// Save function
saveAssignments() {
  console.log('Project:', this.selectedProject);
  console.log('Developers:', this.selectedDevelopers);
  console.log('Managers:', this.selectedManagers);
}

}

