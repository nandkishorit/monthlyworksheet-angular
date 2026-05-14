import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
    role: string | null = null;
    constructor(private authService:AuthService){
 
    }
    ngOnInit():void{
        this.role = this.authService.getRole();
        console.log('roles---------------', this.role);
    }
}
