import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink],
  template: `
    <h1 class="h5 text-center">Sign in</h1>
    <p class="text-center text-body-secondary">Sign-in has not been built yet.</p>
    <p class="text-center mb-0"><a routerLink="/dashboard">Go to the dashboard</a></p>
  `,
})
export class LoginPage {}
