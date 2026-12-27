import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Goal } from '../models/goal';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private baseUrl = environment.firebase.databaseURL;

  goals = new BehaviorSubject<Goal[]>([]);

  constructor(private http: HttpClient, private authService: AuthService) {}

  loadGoals(): Observable<Goal[]> {
    return this.http
      .get<{ [key: string]: Goal }>(`${this.baseUrl}/users/${this.authService.getUserId()}/goals.json`)
      .pipe(
        map(response => {
          if (!response) {
            return [];
          }
          return Object.keys(response).map(key => ({ id: key, ...response[key] }));
        }),
        tap(goals => this.goals.next(goals))
      );
  }

  addGoal(goal: Goal): Observable<{ name: string }> {
    return this.http
      .post<{ name: string }>(`${this.baseUrl}/users/${this.authService.getUserId()}/goals.json`, goal)
      .pipe(
        tap(response => {
          const created: Goal = { id: response.name, ...goal };
          this.goals.next([...this.goals.value, created]);
        })
      );
  }

  updateGoal(id: string, goal: Goal): Observable<Goal> {
    return this.http
      .put<Goal>(`${this.baseUrl}/users/${this.authService.getUserId()}/goals/${id}.json`, goal)
      .pipe(
        tap(() => {
          const updated = this.goals.value.map(item =>
            item.id === id ? { id: id, ...goal } : item
          );
          this.goals.next(updated);
        })
      );
  }

  deleteGoal(id: string): Observable<null> {
    return this.http
      .delete<null>(`${this.baseUrl}/users/${this.authService.getUserId()}/goals/${id}.json`)
      .pipe(
        tap(() => {
          const remaining = this.goals.value.filter(item => item.id !== id);
          this.goals.next(remaining);
        })
      );
  }
}
