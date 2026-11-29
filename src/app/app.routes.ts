import { Routes } from '@angular/router';
import { Passenger } from './passenger';
import { Ops } from './ops';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'passenger' },
  { path: 'passenger', component: Passenger },
  { path: 'ops', component: Ops },
];
