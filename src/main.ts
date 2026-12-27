import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'; //da by5lena nsh8l angular 3lshan el browser

import { AppModule } from './app/app.module';


platformBrowserDynamic().bootstrapModule(AppModule)//da el start bta3na yndh 3ala el app module 
  .catch(err => console.error(err));
