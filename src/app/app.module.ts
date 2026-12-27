//angular modules
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http'; //3lshan el http request 

//primeng modules (ready made ui components)
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ChartModule } from 'primeng/chart';

//import app pieces so the module can register and use them
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ExpensesComponent } from './pages/expenses/expenses.component';
import { ExpenseFormComponent } from './pages/expense-form/expense-form.component';
import { BudgetsComponent } from './pages/budgets/budgets.component';
import { IncomeComponent } from './pages/income/income.component';
import { GoalsComponent } from './pages/goals/goals.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { BudgetStatusPipe } from './pipes/budget-status.pipe';
import { ProgressBarComponent } from './components/progress-bar/progress-bar.component';
import { BudgetCardComponent } from './components/budget-card/budget-card.component';
import { GoalCardComponent } from './components/goal-card/goal-card.component';
import { IncomeFormComponent } from './pages/income-form/income-form.component';
import { SummaryCardComponent } from './components/summary-card/summary-card.component';

@NgModule({//asamy el tags le html
  declarations: [
    AppComponent,
    NavbarComponent,
    NotFoundComponent,
    LoginComponent,
    RegisterComponent,
    DashboardComponent,
    ExpensesComponent,
    ExpenseFormComponent,
    BudgetsComponent,
    IncomeComponent,
    GoalsComponent,
    ReportsComponent,
    ProfileComponent,
    BudgetStatusPipe,
    ProgressBarComponent,
    BudgetCardComponent,
    GoalCardComponent,
    IncomeFormComponent,
    SummaryCardComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    TableModule,
    TagModule,
    ChartModule
  ],
  providers: [],
  bootstrap: [AppComponent] //ysh8l app component
})
export class AppModule { }
