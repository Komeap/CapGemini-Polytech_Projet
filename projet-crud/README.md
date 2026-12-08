# ProjetCrud

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.31.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Frontend TP2 et TP3

Lancer le backend Spring sur le port 8080, puis démarrer le front depuis ce dossier :

```bash
npm start
```

Le proxy Angular transmet les appels `/api/**` au backend. Les pages sont accessibles via la
navigation : `/terrains` et `/utilisateurs` proposent les formulaires CRUD et des tableaux paginés ;
`/carte` affiche les terrains dont les coordonnées sont au format `latitude, longitude`
(par exemple `48.8566, 2.3522`).

Les pages `/reservations` et `/connexion` présentent les interfaces demandées, mais restent
partiellement bloquées par le backend fourni : il n’expose pas d’API de réservation et les
utilisateurs n’ont pas de mot de passe ni de route d’authentification. Le formulaire de connexion
est donc volontairement désactivé plutôt que de simuler une authentification non sécurisée.
