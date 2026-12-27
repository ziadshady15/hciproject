import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { User } from '../../models/user';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  user: User | null = null;
  subscription!: Subscription;

  //Navbar links
  menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'pi pi-th-large' },
    { path: '/budgets', label: 'Budgets', icon: 'pi pi-wallet' },
    { path: '/expenses', label: 'Expenses', icon: 'pi pi-shopping-cart' },
    { path: '/income', label: 'Income', icon: 'pi pi-arrow-down-left' },
    { path: '/goals', label: 'Goals', icon: 'pi pi-flag' },
    { path: '/reports', label: 'Reports', icon: 'pi pi-chart-bar' },
    { path: '/profile', label: 'Profile', icon: 'pi pi-user' }
  ];

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.subscription = this.authService.user.subscribe(user => {
      this.user = user;
    });
  }

  trackByPath(index: number, item: { path: string }) {
    return item.path;
  } // Provides a stable identifier for each menu item

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
