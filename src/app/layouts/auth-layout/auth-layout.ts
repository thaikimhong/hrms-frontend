import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthLayoutComponent } from '@adminlte/angular';

@Component({
  selector: 'app-auth-layout',
  imports: [AuthLayoutComponent, RouterOutlet],
  template: `
    <main>
      <lte-auth-layout logo="logo.svg">
        <span logo class="ms-2 align-middle">HRMS</span>
        <router-outlet />
      </lte-auth-layout>
    </main>
  `,
  // .login-page centres its child, which is now <main>.
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class AuthLayout {}
