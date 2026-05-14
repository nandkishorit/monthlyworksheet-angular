import { Component,ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common'
import { FormGroup,FormBuilder,FormsModule,ReactiveFormsModule,Validators} from '@angular/forms';
import { AuthService } from '../../auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  
})
export class LoginComponent {
   loginForm!: FormGroup; 
   loading: boolean= false;
   message: any;
   submitted = false;
   constructor(private fb:FormBuilder, private authService:AuthService,private router:Router){}

   ngOnInit(): void {
    // ✅ Initialize form
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

   onSubmit() {
    if (this.loginForm.invalid) {
      return;
    }
    this.loading = true;
    this.message = '';
   
    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        console.log('response...', res);
        this.loading = false;
        this.message = 'Login successful ✅';
        if (res?.accessToken) {
         
         this.authService.loginSuccess(res.accessToken); 
         const roles = Array.isArray(res.roles) ? res.roles[0] : res.roles;
        
         localStorage.setItem('role', roles);  
         localStorage.setItem('user', res.user);
         localStorage.setItem('id', res.id);
         this.authService.setRole(roles);   
            
         if(roles=="developer"){
            this.router.navigate(['/dashboard']);
         }
         if(roles=="manager"){
            this.router.navigate(['/dashboard']);
         }
         }
      },
      error: (err) => {
        console.log("err....", err);
        this.loading = false;
        this.message = 'Login failed ❌. Please try again.';
      }
    });
  }

   onLogout() {
    this.authService.logout();
  }

  isInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched || this.submitted));
  }
}
