import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  formdata!: FormGroup;
  errorMessage = '';
  loading = false;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.formdata = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.formdata.invalid) {
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.authService
      .login(this.formdata.value.email, this.formdata.value.password)
      .subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
        },
        error: error => {
          this.loading = false;
          this.errorMessage = this.readError(error);
        }
      });
  }

  readError(error: any): string {
    const code = error.error && error.error.error ? error.error.error.message : '';
    if (code === 'EMAIL_NOT_FOUND') {
      return 'This email is not registered.';
    }
    if (code === 'INVALID_PASSWORD' || code === 'INVALID_LOGIN_CREDENTIALS') {
      return 'Wrong email or password.';
    }
    if (code === 'USER_DISABLED') {
      return 'This account has been disabled.';
    }
    return 'Could not sign in, please try again.';
  }
}
