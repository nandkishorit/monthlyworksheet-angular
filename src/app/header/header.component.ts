import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
   userName: string = '';
  constructor(private authService:AuthService){}
  ngOnInit(): void{

    const user = this.authService.getUser();
    if(user) {
      this.userName = user;
    }
  }
  
  onLogout() {
    this.authService.logout();
  }

}
