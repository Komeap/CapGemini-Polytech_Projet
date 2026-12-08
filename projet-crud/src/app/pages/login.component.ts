import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-login',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  template: `
    <section class="login-layout">
      <div class="login-intro">
        <p class="eyebrow">Espace membre</p>
        <h1>Connexion</h1>
        <p>
          Le formulaire est prêt côté interface, mais aucune authentification n’est encore reliée.
        </p>
      </div>

      <section class="panel login-panel" aria-labelledby="login-title">
        <h2 id="login-title">Se connecter</h2>
        <p class="notice notice-info" role="status">
          Le backend fourni n’a ni route de connexion ni mot de passe associé aux utilisateurs. Pour
          éviter une fausse sécurité, les identifiants ne sont pas envoyés et aucune session fictive
          n’est créée. Il faudra ajouter l’API d’authentification avant d’activer ce bouton.
        </p>

        <form [formGroup]="form" class="login-form">
          <mat-form-field appearance="outline">
            <mat-label>Adresse e-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="username" />
            @if (form.controls.email.hasError('required')) {
              <mat-error>L’adresse e-mail est obligatoire.</mat-error>
            } @else if (form.controls.email.hasError('email')) {
              <mat-error>Saisis une adresse e-mail valide.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Mot de passe</mat-label>
            <input
              matInput
              type="password"
              formControlName="password"
              autocomplete="current-password"
            />
            @if (form.controls.password.hasError('required')) {
              <mat-error>Le mot de passe est obligatoire.</mat-error>
            }
          </mat-form-field>

          <button mat-flat-button type="button" disabled>
            Connexion indisponible (API manquante)
          </button>
        </form>
      </section>
    </section>
  `,
  styles: `
    .login-layout {
      display: grid;
      gap: 2rem;
      grid-template-columns: minmax(0, 0.8fr) minmax(320px, 1fr);
      margin: 2rem auto;
      max-width: 900px;
    }
    .login-intro h1 {
      color: #102a43;
      font-size: clamp(2rem, 5vw, 2.8rem);
      margin: 0;
    }
    .login-intro > p:last-child {
      color: #526579;
      line-height: 1.6;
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
    .login-form {
      display: grid;
      gap: 0.25rem;
    }
    .notice {
      border-radius: 0.65rem;
      line-height: 1.55;
      margin: 0 0 1.2rem;
      padding: 0.9rem 1rem;
    }
    .notice-info {
      background: #edf5fb;
      border: 1px solid #c8ddeb;
      color: #244e68;
    }
    @media (max-width: 700px) {
      .login-layout {
        grid-template-columns: 1fr;
        margin-top: 0;
      }
    }
  `,
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
}
