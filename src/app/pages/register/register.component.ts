import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  formdata!: FormGroup;
  errorMessage = '';
  loading = false;

  currencies = [
    { code: 'EGP', label: 'Egyptian Pound' },
    { code: 'USD', label: 'US Dollar' },
    { code: 'EUR', label: 'Euro' },
    { code: 'GBP', label: 'British Pound' },
    { code: 'SAR', label: 'Saudi Riyal' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.formdata = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      currency: ['EGP', [Validators.required]],
      terms: [false, [Validators.requiredTrue]]
    });
  }

  passwordsMismatch(): boolean {
    return this.formdata.value.password !== this.formdata.value.confirmPassword;
  }

  trackByCode(index: number, currency: { code: string }) {
    return currency.code;
  }

  onSubmit() {
    if (this.formdata.invalid || this.passwordsMismatch()) {
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.authService
      .register(
        this.formdata.value.name,
        this.formdata.value.email,
        this.formdata.value.password,
        this.formdata.value.currency
      )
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
    if (code === 'EMAIL_EXISTS') {
      return 'This email is already registered.';
    }
    if (code === 'INVALID_EMAIL') {
      return 'Enter a valid email address.';
    }
    if (code.indexOf('WEAK_PASSWORD') === 0) {
      return 'Password must be at least 6 characters.';
    }
    if (code === 'OPERATION_NOT_ALLOWED') {
      return 'Email sign in is not enabled for this project.';
    }
    return 'Could not create the account, please try again.';
  }
}
