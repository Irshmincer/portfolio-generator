# PortfolioGenerator

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.13.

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

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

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

## Current Product Flow

This repo is now configured for a free-plan architecture:

1. The user signs in and fills the portfolio form.
2. Angular saves the data into `portfolios/{uid}` in Firestore.
3. The app exposes a public portfolio route at `/view/{uid}`.
4. The dashboard shows and copies the public portfolio URL.

This keeps the product working on Firebase Spark without Cloud Functions or Secret Manager.

## Future Deployment Hook

The future Vercel deployment integration is intentionally isolated in
[deployment-hook.service.ts](./src/app/services/deployment-hook.service.ts).

For now it returns a disabled state. Later you can replace it with:

- a Firebase Functions implementation on Blaze
- a separate Node backend
- a Vercel serverless deployment endpoint

The public portfolio UI does not need to change when that hook is implemented.
