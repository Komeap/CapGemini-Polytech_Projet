import { afterNextRender, Component, inject, signal, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Terrain } from '../models/terrain.model';
import { TerrainService } from '../services/terrain.service';

@Component({
  selector: 'app-terrains',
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
        <p class="eyebrow">Gestion du complexe</p>
        <h1>Terrains</h1>
        <p>Consulte, ajoute et modifie les terrains disponibles.</p>
      </div>
      <button mat-flat-button type="button" (click)="startCreate()">Ajouter un terrain</button>
    </section>

    @if (errorMessage()) {
      <p class="notice notice-error" role="alert">{{ errorMessage() }}</p>
    }

    @if (formVisible) {
      <section class="panel form-panel" aria-labelledby="terrain-form-title">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">{{ editingId === null ? 'Nouveau terrain' : 'Modification' }}</p>
            <h2 id="terrain-form-title">
              {{ editingId === null ? 'Ajouter un terrain' : 'Modifier le terrain' }}
            </h2>
          </div>
          <button mat-button type="button" (click)="cancelEdit()">Fermer</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Nom du terrain</mat-label>
            <input matInput formControlName="nom" autocomplete="off" />
            @if (form.controls.nom.hasError('required')) {
              <mat-error>Le nom est obligatoire.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Capacité</mat-label>
            <input matInput type="number" min="1" formControlName="capacite" />
            @if (form.controls.capacite.hasError('min')) {
              <mat-error>La capacité doit être supérieure à zéro.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Coordonnées (latitude, longitude)</mat-label>
            <input
              matInput
              formControlName="geolocalisation"
              placeholder="Ex. 48.8566, 2.3522"
              autocomplete="off"
            />
            @if (form.controls.geolocalisation.hasError('required')) {
              <mat-error>Les coordonnées sont obligatoires.</mat-error>
            }
            <mat-hint>Format utilisé par la carte : latitude, longitude.</mat-hint>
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

    <section class="panel table-panel" aria-labelledby="terrain-list-title">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Données du serveur</p>
          <h2 id="terrain-list-title">Liste des terrains</h2>
        </div>
        <span class="count">{{ terrains().length }} terrain(s)</span>
      </div>

      <div class="table-scroll">
        <table mat-table [dataSource]="dataSource">
          <ng-container matColumnDef="identifiant">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let terrain">{{ terrain.identifiant ?? '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="nom">
            <th mat-header-cell *matHeaderCellDef>Nom</th>
            <td mat-cell *matCellDef="let terrain">{{ terrain.nom }}</td>
          </ng-container>
          <ng-container matColumnDef="capacite">
            <th mat-header-cell *matHeaderCellDef>Capacité</th>
            <td mat-cell *matCellDef="let terrain">{{ terrain.capacite }}</td>
          </ng-container>
          <ng-container matColumnDef="coordonnees">
            <th mat-header-cell *matHeaderCellDef>Coordonnées</th>
            <td mat-cell *matCellDef="let terrain">
              {{ terrain.coordonnees?.geolocalisation || 'Non renseignées' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let terrain" class="row-actions">
              <button mat-button type="button" (click)="startEdit(terrain)">Modifier</button>
              <button mat-button type="button" class="delete-button" (click)="remove(terrain)">
                Supprimer
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell empty-cell" [attr.colspan]="columns.length">
              {{ loading() ? 'Chargement des terrains…' : 'Aucun terrain à afficher.' }}
            </td>
          </tr>
        </table>
      </div>
      <mat-paginator
        [pageSize]="5"
        [pageSizeOptions]="[5, 10, 25]"
        showFirstLastButtons
        aria-label="Pagination des terrains"
      />
    </section>
  `,
  styleUrl: './data-page.css',
})
export class TerrainsComponent {
  private readonly formBuilder = inject(FormBuilder);

  @ViewChild(MatPaginator) private paginator!: MatPaginator;

  readonly columns = ['identifiant', 'nom', 'capacite', 'coordonnees', 'actions'];
  readonly dataSource = new MatTableDataSource<Terrain>([]);
  readonly terrains = signal<Terrain[]>([]);
  readonly form = this.formBuilder.nonNullable.group({
    nom: ['', Validators.required],
    capacite: [1, [Validators.required, Validators.min(1)]],
    geolocalisation: ['', Validators.required],
  });

  formVisible = false;
  loading = signal(true);
  saving = false;
  editingId: number | null = null;
  errorMessage = signal('');

  constructor(private readonly terrainService: TerrainService) {
    afterNextRender(() => {
      this.dataSource.paginator = this.paginator;
      this.loadTerrains();
    });
  }

  startCreate(): void {
    this.editingId = null;
    this.form.reset({ nom: '', capacite: 1, geolocalisation: '' });
    this.errorMessage.set('');
    this.formVisible = true;
  }

  startEdit(terrain: Terrain): void {
    if (terrain.identifiant === undefined) {
      this.errorMessage.set('Ce terrain ne possède pas d’identifiant et ne peut pas être modifié.');
      return;
    }
    this.editingId = terrain.identifiant;
    this.form.reset({
      nom: terrain.nom,
      capacite: terrain.capacite,
      geolocalisation: terrain.coordonnees?.geolocalisation ?? '',
    });
    this.errorMessage.set('');
    this.formVisible = true;
  }

  cancelEdit(): void {
    this.formVisible = false;
    this.editingId = null;
    this.form.reset({ nom: '', capacite: 1, geolocalisation: '' });
  }

  save(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const terrain = {
      nom: value.nom.trim(),
      capacite: value.capacite,
      coordonnees: { geolocalisation: value.geolocalisation.trim() },
    };
    this.saving = true;
    this.errorMessage.set('');
    const request =
      this.editingId === null
        ? this.terrainService.create(terrain)
        : this.terrainService.update(this.editingId, terrain);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.loadTerrains();
      },
      error: (error: unknown) => {
        console.error('Échec de l’enregistrement du terrain.', error);
        this.saving = false;
        this.errorMessage.set(
          'Impossible d’enregistrer le terrain. Vérifie que le backend est démarré puis réessaie.',
        );
      },
    });
  }

  remove(terrain: Terrain): void {
    if (terrain.identifiant === undefined) {
      this.errorMessage.set(
        'Ce terrain ne possède pas d’identifiant et ne peut pas être supprimé.',
      );
      return;
    }
    if (!window.confirm(`Supprimer le terrain « ${terrain.nom} » ?`)) return;

    this.errorMessage.set('');
    this.terrainService.delete(terrain.identifiant).subscribe({
      next: () => this.loadTerrains(),
      error: (error: unknown) => {
        console.error('Échec de la suppression du terrain.', error);
        this.errorMessage.set(
          'Impossible de supprimer ce terrain. Vérifie le backend et réessaie.',
        );
      },
    });
  }

  private loadTerrains(): void {
    this.loading.set(true);
    this.terrainService.getAll().subscribe({
      next: (terrains) => {
        this.dataSource.data = terrains;
        this.terrains.set(terrains);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Échec du chargement des terrains.', error);
        this.loading.set(false);
        this.errorMessage.set(
          'Impossible de charger les terrains. Vérifie que le backend est démarré.',
        );
      },
    });
  }
}
