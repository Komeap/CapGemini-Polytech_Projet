import { afterNextRender, Component, inject, signal, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { User } from '../models/user.model';
import { UtilisateurService } from '../services/utilisateur.service';

@Component({
  selector: 'app-users',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatTableModule,
    ReactiveFormsModule,
  ],
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Gestion des comptes</p>
        <h1>Utilisateurs</h1>
        <p>Les données sont lues et enregistrées via l’API du projet.</p>
      </div>
      <button mat-flat-button type="button" (click)="startCreate()">Ajouter un utilisateur</button>
    </section>

    @if (errorMessage()) {
      <p class="notice notice-error" role="alert">{{ errorMessage() }}</p>
    }

    @if (formVisible) {
      <section class="panel form-panel" aria-labelledby="user-form-title">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">{{ editingId === null ? 'Nouveau compte' : 'Modification' }}</p>
            <h2 id="user-form-title">
              {{ editingId === null ? 'Ajouter un utilisateur' : 'Modifier l’utilisateur' }}
            </h2>
          </div>
          <button mat-button type="button" (click)="cancelEdit()">Fermer</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Prénom</mat-label>
            <input matInput formControlName="prenom" autocomplete="given-name" />
            @if (form.controls.prenom.hasError('required')) {
              <mat-error>Le prénom est obligatoire.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Nom</mat-label>
            <input matInput formControlName="nom" autocomplete="family-name" />
            @if (form.controls.nom.hasError('required')) {
              <mat-error>Le nom est obligatoire.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Adresse e-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.hasError('required')) {
              <mat-error>L’adresse e-mail est obligatoire.</mat-error>
            } @else if (form.controls.email.hasError('email')) {
              <mat-error>Saisis une adresse e-mail valide.</mat-error>
            }
          </mat-form-field>

          <div class="form-actions full-width">
            <button mat-flat-button type="submit" [disabled]="form.invalid || saving">
              {{ saving ? 'Enregistrement…' : editingId === null ? 'Créer' : 'Enregistrer' }}
            </button>
            <button mat-button type="button" (click)="cancelEdit()">Annuler</button>
          </div>
        </form>
      </section>
    }

    <section class="panel table-panel" aria-labelledby="user-list-title">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Données du serveur</p>
          <h2 id="user-list-title">Liste des utilisateurs</h2>
        </div>
        <span class="count">{{ users().length }} utilisateur(s)</span>
      </div>

      <div class="table-scroll">
        <table mat-table [dataSource]="dataSource">
          <ng-container matColumnDef="identifiant">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let user">{{ user.identifiant ?? '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="prenom">
            <th mat-header-cell *matHeaderCellDef>Prénom</th>
            <td mat-cell *matCellDef="let user">{{ user.prenom }}</td>
          </ng-container>
          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef>Nom</th>
            <td mat-cell *matCellDef="let user">{{ user.nom }}</td>
          </ng-container>
          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>E-mail</th>
            <td mat-cell *matCellDef="let user">{{ user.email }}</td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let user" class="row-actions">
              <button mat-button type="button" (click)="startEdit(user)">Modifier</button>
              <button mat-button type="button" class="delete-button" (click)="remove(user)">
                Supprimer
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" [attr.colspan]="columns.length">
              {{ loading() ? 'Chargement des utilisateurs…' : 'Aucun utilisateur à afficher.' }}
            </td>
          </tr>
        </table>
      </div>
      <mat-paginator
        [pageSize]="5"
        [pageSizeOptions]="[5, 10, 25]"
        showFirstLastButtons
        aria-label="Pagination des utilisateurs"
      />
    </section>
  `,
  styleUrl: './data-page.css',
})
export class UsersComponent {
  private readonly formBuilder = inject(FormBuilder);

  @ViewChild(MatPaginator) private paginator!: MatPaginator;

  readonly columns = ['identifiant', 'prenom', 'nom', 'email', 'actions'];
  readonly dataSource = new MatTableDataSource<User>([]);
  readonly users = signal<User[]>([]);
  readonly form = this.formBuilder.nonNullable.group({
    prenom: ['', Validators.required],
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });

  formVisible = false;
  loading = signal(true);
  saving = false;
  editingId: number | null = null;
  errorMessage = signal('');

  constructor(private readonly utilisateurService: UtilisateurService) {
    afterNextRender(() => {
      this.dataSource.paginator = this.paginator;
      this.loadUsers();
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.form.reset({ prenom: '', nom: '', email: '' });
    this.errorMessage.set('');
    this.formVisible = true;
  }

  startEdit(user: User): void {
    if (user.identifiant === undefined) {
      this.errorMessage.set(
        'Cet utilisateur ne possède pas d’identifiant et ne peut pas être modifié.',
      );
      return;
    }
    this.editingId = user.identifiant;
    this.form.reset({ prenom: user.prenom, nom: user.nom, email: user.email });
    this.errorMessage.set('');
    this.formVisible = true;
  }

  cancelEdit(): void {
    this.formVisible = false;
    this.editingId = null;
    this.form.reset({ prenom: '', nom: '', email: '' });
  }

  save(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const user = {
      prenom: value.prenom.trim(),
      nom: value.nom.trim(),
      email: value.email.trim(),
    };
    this.saving = true;
    this.errorMessage.set('');
    const request =
      this.editingId === null
        ? this.utilisateurService.create(user)
        : this.utilisateurService.update(this.editingId, user);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.loadUsers();
      },
      error: (error: unknown) => {
        console.error('Échec de l’enregistrement de l’utilisateur.', error);
        this.saving = false;
        this.errorMessage.set(
          'Impossible d’enregistrer cet utilisateur. Vérifie que le backend est démarré puis réessaie.',
        );
      },
    });
  }

  remove(user: User): void {
    if (user.identifiant === undefined) {
      this.errorMessage.set(
        'Cet utilisateur ne possède pas d’identifiant et ne peut pas être supprimé.',
      );
      return;
    }
    if (!window.confirm(`Supprimer l’utilisateur « ${user.prenom} ${user.nom} » ?`)) return;

    this.errorMessage.set('');
    this.utilisateurService.delete(user.identifiant).subscribe({
      next: () => this.loadUsers(),
      error: (error: unknown) => {
        console.error('Échec de la suppression de l’utilisateur.', error);
        this.errorMessage.set(
          'Impossible de supprimer cet utilisateur. Vérifie le backend et réessaie.',
        );
      },
    });
  }

  private loadUsers(): void {
    this.loading.set(true);
    this.utilisateurService.getAll().subscribe({
      next: (users) => {
        this.dataSource.data = users;
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Échec du chargement des utilisateurs.', error);
        this.loading.set(false);
        this.errorMessage.set(
          'Impossible de charger les utilisateurs. Vérifie que le backend est démarré.',
        );
      },
    });
  }
}
