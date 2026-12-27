import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Income } from '../models/income';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class IncomeService {
  private baseUrl = environment.firebase.databaseURL;

  incomes = new BehaviorSubject<Income[]>([]);

  sources = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Other'];

  constructor(private http: HttpClient, private authService: AuthService) {}

  loadIncomes(): Observable<Income[]> {
    return this.http
      .get<{ [key: string]: Income }>(`${this.baseUrl}/users/${this.authService.getUserId()}/income.json`)
      .pipe(
        map(response => {
          if (!response) {
            return [];
          }
          return Object.keys(response).map(key => ({ id: key, ...response[key] }));
        }),
        tap(incomes => this.incomes.next(incomes))
      );
  }

  getIncome(id: string): Observable<Income> {
    return this.http
      .get<Income>(`${this.baseUrl}/users/${this.authService.getUserId()}/income/${id}.json`)
      .pipe(map(income => ({ id: id, ...income })));
  }

  addIncome(income: Income): Observable<{ name: string }> {
    return this.http
      .post<{ name: string }>(`${this.baseUrl}/users/${this.authService.getUserId()}/income.json`, income)
      .pipe(
        tap(response => {
          const created: Income = { id: response.name, ...income };
          this.incomes.next([...this.incomes.value, created]);
        })
      );
  }

  updateIncome(id: string, income: Income): Observable<Income> {
    return this.http
      .put<Income>(`${this.baseUrl}/users/${this.authService.getUserId()}/income/${id}.json`, income)
      .pipe(
        tap(() => {
          const updated = this.incomes.value.map(item =>
            item.id === id ? { id: id, ...income } : item
          );
          this.incomes.next(updated);
        })
      );
  }

  deleteIncome(id: string): Observable<null> {
    return this.http
      .delete<null>(`${this.baseUrl}/users/${this.authService.getUserId()}/income/${id}.json`)
      .pipe(
        tap(() => {
          const remaining = this.incomes.value.filter(item => item.id !== id);
          this.incomes.next(remaining);
        })
      );
  }
}
