import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subscription } from 'rxjs'; //observable -> for data that can change over time
import { Profile } from '../../models/profile';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {
  formdata!: FormGroup; //form will be assigned later
  user: User | null = null;
  userObservable!: Observable<User | null>; //nos5a mn bayanat el user el gaya mn AuthService w hayt3mlha assign later

  saving = false;
  savedMessage = '';
  errorMessage = '';

  currencies = [
    { code: 'EGP', label: 'Egyptian Pound' },
    { code: 'USD', label: 'US Dollar' },
    { code: 'EUR', label: 'Euro' },
    { code: 'GBP', label: 'British Pound' },
    { code: 'SAR', label: 'Saudi Riyal' }
  ];

  subscription!: Subscription;

  constructor(private formBuilder: FormBuilder, private authService: AuthService) {}

  ngOnInit() {
    this.formdata = this.formBuilder.group({
      name: ['', [Validators.required]],
      currency: ['EGP', [Validators.required]]
    });

    this.userObservable = this.authService.user.asObservable(); // 5aly bayanat el user available lel page

    this.subscription = this.authService.user.subscribe(user => { //tabe3 bayanat el user w awel ma tet8yr sha8al el gowa subscribe tany
      this.user = user;
      if (user) {
        this.formdata.patchValue({
          name: user.name,
          currency: user.currency
        });
      }
    });
  }

  //track by code function fe angular btsa3do y-track el values el fel list bta3t currencies 
  trackByCode(index: number, currency: { code: string }) {
    return currency.code;
  }

  onSubmit() {
    if (this.formdata.invalid || !this.user) {
      return;
    }

    const profile: Profile = {
      name: this.formdata.value.name,
      email: this.user.email,
      currency: this.formdata.value.currency
    };

    this.saving = true; //currently saving data
    this.savedMessage = '';
    this.errorMessage = '';

    this.authService.updateProfile(profile).subscribe({
      next: () => { //next hay5ly el next lines tesht8l law updateprofile worked succesfully
        this.saving = false;
        this.savedMessage = 'Your profile has been saved.';
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Could not save your profile, please try again.';
      }
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
