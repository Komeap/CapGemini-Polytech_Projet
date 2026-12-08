import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'terrains' },
  {
    path: 'terrains',
    loadComponent: () =>
      import('./pages/terrains.component').then((page) => page.TerrainsComponent),
    title: 'Terrains',
  },
  {
    path: 'utilisateurs',
    loadComponent: () => import('./pages/users.component').then((page) => page.UsersComponent),
    title: 'Utilisateurs',
  },
  {
    path: 'reservations',
    loadComponent: () =>
      import('./pages/reservations.component').then((page) => page.ReservationsComponent),
    title: 'Réservations',
  },
  {
    path: 'carte',
    loadComponent: () => import('./pages/map.component').then((page) => page.MapComponent),
    title: 'Carte des terrains',
  },
  {
    path: 'connexion',
    loadComponent: () => import('./pages/login.component').then((page) => page.LoginComponent),
    title: 'Connexion',
  },
  { path: '**', redirectTo: 'terrains' },
];
