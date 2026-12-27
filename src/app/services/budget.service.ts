import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';//lel subs , observable stream data mn e; , w el map w el tap 3ashan n3ml update lel budgets
import { environment } from '../../environments/environment';
import { Budget } from '../models/budget';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'//singleton service w y3ml inject feh ay component aw service tany
})
export class BudgetService {
  private baseUrl = environment.firebase.databaseURL;

  budgets = new BehaviorSubject<Budget[]>([]);

  constructor(private http: HttpClient, private authService: AuthService) {}

  loadBudgets(): Observable<Budget[]> {//get el budgets mn firebase w n7otha feh el budgets observable stream data
    return this.http
      .get<{ [key: string]: Budget }>(this.baseUrl + '/users/' + this.authService.getUserId() + '/budgets.json') //el value budget we el key string
      .pipe(map((response) => {
        const budgets: Budget[] = []; //array of budgets to hold the fetched budgets we const 3lshan mn3mlsh reassign lel budgets array tany
        if (response) { //3lshan nt2kd enha msh fadya 
          for (const key in response) {
            budgets.push({ id: key, ...response[key] });
          }
        }
        this.budgets.next(budgets); //n3ml update lel behavior subject w n7otha feh el budgets el gdeda 
        return budgets;
      })
      );
  }

  addBudget(budget: Budget): Observable<{ name: string }> {
    return this.http
      .post<{ name: string }>(this.baseUrl + '/users/' + this.authService.getUserId() + '/budgets.json',budget)
      .pipe(map((response) => {//firebase byrg3 id name 
          const created: Budget = { id: response.name, ...budget };
          this.budgets.next([...this.budgets.value, created]); //...el spread operator by5od kol el budgets el 2dema w y7otha feh el budget el gdyd
          return response;
        })
      );
  }

  updateBudget(id: string, budget: Budget): Observable<Budget> {
    return this.http
      .put<Budget>(this.baseUrl + '/users/' + this.authService.getUserId() + '/budgets/' + id + '.json',budget)
      .pipe(map((response) => {
          const updated: Budget[] = [];
          for (const item of this.budgets.value) {
            if (item.id === id) {
              updated.push({ id: id, ...budget }); // el budget el gedid makan el adeem
            } else {
              updated.push(item); // el baqi zay ma homa
            }
          }
          this.budgets.next(updated);
          return response;
        })
      );
  }

  deleteBudget(id: string): Observable<null> {
    return this.http
      .delete<null>(this.baseUrl + '/users/' + this.authService.getUserId() + '/budgets/' + id + '.json')
      .pipe(map((response) => {
          const remaining = this.budgets.value.filter((item) => item.id !== id);//by3ml filter lel budgets el 2dema w y5od kol el budgets el msh elly 3ndo el id elly 3ayzen nms7o
          this.budgets.next(remaining);
          return response;
        })
      );
  }
}
