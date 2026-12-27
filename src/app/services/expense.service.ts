import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; //to send http requestes 
import { BehaviorSubject, Observable, map } from 'rxjs';
import { environment } from '../../environments/environment'; //for the firebase url 
import { Expense } from '../models/expense';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root' //to create 1 copy lel whole app
})
// Lab 6: Creating a service, @Injectable. Lab 8: HttpClient.
export class ExpenseService {
  private baseUrl = environment.firebase.databaseURL;

  expenses = new BehaviorSubject<Expense[]>([]); //holds the current list of expenses //.next(newList) every user gets the new list immediately

  categories = ['Housing', 'Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other']; //dropdown menu

  constructor(private http: HttpClient, private authService: AuthService) {} // Dependency Injection Lab 6

  loadExpenses(): Observable<Expense[]> {
    return this.http
      .get<{ [key: string]: Expense }>(`${this.baseUrl}/users/${this.authService.getUserId()}/expenses.json`) //users/<myId>/expenses.json 
      .pipe( //Lab 6 Observables, pipe, operator functions. Lab 8: GET request, Firebase URL.
        map(response => { //fire base byrg3 one whole obj not array b7wlo ana 
          if (!response) {
            this.expenses.next([]);
            return [];
          }
          const expenses = Object.keys(response).map(key => ({ id: key, ...response[key] }));
          this.expenses.next(expenses);
          return expenses;
        })
      );
  }

  getExpense(id: string): Observable<Expense> { //get by id used by edit 
    return this.http
      .get<Expense>(`${this.baseUrl}/users/${this.authService.getUserId()}/expenses/${id}.json`)
      .pipe(map(expense => ({ id: id, ...expense })));
  }

  addExpense(expense: Expense): Observable<{ name: string }> { //send the expense to expenses.json 
    return this.http
      .post<{ name: string }>(`${this.baseUrl}/users/${this.authService.getUserId()}/expenses.json`, expense) //fire base by3ml random id
      .pipe(
        map(response => {
          const created: Expense = { id: response.name, ...expense };
          this.expenses.next([...this.expenses.value, created]);
          return response;
        })
        //Lab 8 POST, the auto-generated id returned by Firebase.
      );
  }

  updateExpense(id: string, expense: Expense): Observable<Expense> { // replace the item by id (/expenses/<id>.json)
    return this.http
      .put<Expense>(`${this.baseUrl}/users/${this.authService.getUserId()}/expenses/${id}.json`, expense)
      .pipe(
        map(response => {
          const updated = this.expenses.value.map(item =>
            item.id === id ? { id: id, ...expense } : item
          );
          this.expenses.next(updated);
          return response;
        })
      );
  }

  deleteExpense(id: string): Observable<null> { //remove item by id 
    return this.http
      .delete<null>(`${this.baseUrl}/users/${this.authService.getUserId()}/expenses/${id}.json`)
      .pipe(
        map(response => {
          const remaining = this.expenses.value.filter(item => item.id !== id);
          this.expenses.next(remaining);
          return response;
        })
      );
  }
}
