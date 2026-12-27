import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

//page components
import { NotFoundComponent } from './components/not-found/not-found.component';
import { AuthGuard } from './guards/auth.guard';
import { BudgetsComponent } from './pages/budgets/budgets.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ExpenseFormComponent } from './pages/expense-form/expense-form.component';
import { ExpensesComponent } from './pages/expenses/expenses.component';
import { GoalsComponent } from './pages/goals/goals.component';
import { IncomeFormComponent } from './pages/income-form/income-form.component';
import { IncomeComponent } from './pages/income/income.component';
import { LoginComponent } from './pages/login/login.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { RegisterComponent } from './pages/register/register.component';
import { ReportsComponent } from './pages/reports/reports.component';

//URL-to-page rules
const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' }, //lama had yeftah el site root url,redirect to dashboard, pathmatch:full -> means apply only law entire path is empty
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  //msh mehtagen guard, el users ye2dro lel pages de mn 8er ma yb2o logged in

  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] }, 
  { path: 'budgets', component: BudgetsComponent, canActivate: [AuthGuard] },
  { path: 'expenses', component: ExpensesComponent, canActivate: [AuthGuard] },
  { path: 'expenses/new', component: ExpenseFormComponent, canActivate: [AuthGuard] }, //opens new form 3ashan n-add expense
  { path: 'expenses/:id', component: ExpenseFormComponent, canActivate: [AuthGuard] }, //opens expense el id bta3ha kaza (:id -> variable route parameter)
  { path: 'income', component: IncomeComponent, canActivate: [AuthGuard] },
  { path: 'income/new', component: IncomeFormComponent, canActivate: [AuthGuard] },
  { path: 'income/:id', component: IncomeFormComponent, canActivate: [AuthGuard] },
  { path: 'goals', component: GoalsComponent, canActivate: [AuthGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [AuthGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: '**', component: NotFoundComponent } // ay url msh by match ay route men ely fo2 yeroh l 404 error page
];

@NgModule({
  imports: [RouterModule.forRoot(routes)], //set up routing lel app kolo using the routes list.
  exports: [RouterModule]//by5leha motaha le kol el components 
})
export class AppRoutingModule { }
