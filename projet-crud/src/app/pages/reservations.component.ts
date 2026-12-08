import { Component, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { User } from '../models/user.model';
import { UtilisateurService } from '../services/utilisateur.service';

@Component({
  selector: 'app-reservations',
  imports: [MatFormFieldModule, MatSelectModule, ReactiveFormsModule],
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Réservations</p>
        <h1>Réservations par utilisateur</h1>
        <p>Choisis un utilisateur pour consulter ses réservations.</p>
      </div>
    </section>

    @if (errorMessage()) {
      <p class="notice notice-error" role="alert">{{ errorMessage() }}</p>
    }

    <section class="panel">
      <h2>Sélectionner un utilisateur</h2>
      <mat-form-field appearance="outline" class="user-select">
        <mat-label>Utilisateur</mat-label>
        <mat-select [formControl]="selectedUser">
          @for (user of users(); track user.identifiant) {
            <mat-option [value]="user.identifiant">
              {{ user.prenom }} {{ user.nom }} — {{ user.email }}
            </mat-option>
          }
        </mat-select>
      </mat-form-field>

      <p class="notice notice-info" role="status">
        L’API actuelle ne fournit pas encore les opérations de réservation : elle ne permet pas de
        lire, créer, modifier ou supprimer les terrains réservés par cet utilisateur. La sélection
        ci-dessus fonctionne, mais il faut compléter le backend pour afficher et enregistrer ces
        données.
      </p>
    </section>
  `,
  styles: `
    .page-heading {
      margin-bottom: 1.5rem;
    }
    .page-heading h1 {
      color: #102a43;
      font-size: clamp(2rem, 5vw, 2.8rem);
      margin: 0;
    }
    .page-heading p:not(.eyebrow) {
      color: #526579;
      margin: 0.5rem 0 0;
    }
    .eyebrow {
      color: #168474;
      font-size: 0.73rem;
      font-weight: 750;
      letter-spacing: 0.11em;
      margin: 0 0 0.45rem;
      text-transform: uppercase;
    }
    .panel {
      background: #fff;
      border: 1px solid #e1e8ef;
      border-radius: 0.9rem;
      box-shadow: 0 8px 26px rgb(16 42 67 / 5%);
      padding: clamp(1rem, 3vw, 1.5rem);
    }
    h2 {
      color: #102a43;
      font-size: 1.2rem;
      margin: 0 0 1rem;
    }
    .user-select {
      max-width: 620px;
      width: 100%;
    }
    .notice {
      border-radius: 0.65rem;
      line-height: 1.55;
      margin: 0 0 1.2rem;
      padding: 0.9rem 1rem;
    }
    .notice-error {
      background: #fff1f0;
      border: 1px solid #f4c8c5;
      color: #852d2b;
    }
    .notice-info {
      background: #edf5fb;
      border: 1px solid #c8ddeb;
      color: #244e68;
    }
  `,
})
export class ReservationsComponent implements OnInit {
  readonly selectedUser = new FormControl<number | null>(null);
  readonly users = signal<User[]>([]);
  readonly errorMessage = signal('');

  constructor(private readonly utilisateurService: UtilisateurService) {}

  ngOnInit(): void {
    this.utilisateurService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
      },
      error: (error: unknown) => {
        console.error('Échec du chargement des utilisateurs pour les réservations.', error);
        this.errorMessage.set(
          'Impossible de charger les utilisateurs. Vérifie que le backend tourne.',
        );
      },
    });
  }
}
