import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs'; //bnhtago 3ashan nwa2f subscription lama component ye2fl
import { User } from './models/user';
import { AuthService } from './services/auth.service'; // by-import service el mas2ola 3an login w user data

@Component({
  selector: 'app-root', //name used f html (tags)
  templateUrl: './app.component.html', 
  styleUrl: './app.component.css'
})
//el component byfdl mtab3 halet el user hwa logged wala la
export class AppComponent implements OnInit, OnDestroy { //export 3ashan ba2y el app ye2dr ye3mlo import
  user: User | null = null;
  subscription!: Subscription; // ! ma3naha enna 3amlna declare l var w hanahot value leeh odamin 

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.subscription = this.authService.user.subscribe(user => {
      this.user = user;
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
