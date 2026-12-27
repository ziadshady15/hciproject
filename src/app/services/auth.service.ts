import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Profile } from '../models/profile';
import { User } from '../models/user';

interface AuthResponse {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
  refreshToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private signUpUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${environment.firebase.apiKey}`;
  private signInUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${environment.firebase.apiKey}`;
  private baseUrl = environment.firebase.databaseURL;

  user = new BehaviorSubject<User | null>(null);

  constructor(private http: HttpClient) {
    const stored = localStorage.getItem('user');
    if (stored) {
      this.user.next(JSON.parse(stored));
    }
  }

  register(name: string, email: string, password: string, currency: string): Observable<Profile> {
    return this.http
      .post<AuthResponse>(this.signUpUrl, {
        email: email,
        password: password,
        returnSecureToken: true
      })
      .pipe(
        switchMap(response => {
          const profile: Profile = {
            name: name,
            email: response.email,
            currency: currency
          };
          return this.http
            .put<Profile>(`${this.baseUrl}/users/${response.localId}/profile.json`, profile)
            .pipe(tap(saved => this.saveUser(response, saved)));
        })
      );
  }

  login(email: string, password: string): Observable<Profile> {
    return this.http
      .post<AuthResponse>(this.signInUrl, {
        email: email,
        password: password,
        returnSecureToken: true
      })
      .pipe(
        switchMap(response =>
          this.http
            .get<Profile>(`${this.baseUrl}/users/${response.localId}/profile.json`)
            .pipe(tap(profile => this.saveUser(response, profile)))
        )
      );
  }

  updateProfile(profile: Profile): Observable<Profile> {
    return this.http
      .put<Profile>(`${this.baseUrl}/users/${this.getUserId()}/profile.json`, profile)
      .pipe(tap(saved => this.saveProfile(saved)));
  }

  logout(): void {
    localStorage.removeItem('user');
    this.user.next(null);
  }

  isLoggedIn(): boolean {
    return this.user.value !== null;
  }

  getUserId(): string {
    return this.user.value ? this.user.value.id : '';
  }

  getToken(): string {
    return this.user.value ? this.user.value.idToken : '';
  }

  getCurrency(): string {
    return this.user.value ? this.user.value.currency : 'EGP';
  }

  private saveUser(response: AuthResponse, profile: Profile | null): void {
    const user: User = {
      id: response.localId,
      name: profile ? profile.name : response.email,
      email: response.email,
      currency: profile ? profile.currency : 'EGP',
      idToken: response.idToken
    };
    localStorage.setItem('user', JSON.stringify(user));
    this.user.next(user);
  }

  private saveProfile(profile: Profile): void {
    const current = this.user.value;
    if (!current) {
      return;
    }
    const user: User = {
      id: current.id,
      name: profile.name,
      email: profile.email,
      currency: profile.currency,
      idToken: current.idToken
    };
    localStorage.setItem('user', JSON.stringify(user));
    this.user.next(user);
  }
}
