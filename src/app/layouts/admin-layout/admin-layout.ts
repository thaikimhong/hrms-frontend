import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import {
  ColorModeService,
  FooterComponent,
  SidebarComponent,
  SidebarService,
} from '@adminlte/angular';
import { filter, map } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { menuFor } from './menu';
import { UserMenu } from './user-menu';

/**
 * The application shell. It is composed from AdminLTE parts instead of using
 * <lte-dashboard-layout>, whose header always shows a user menu with made-up
 * data when there is no signed-in user.
 */
@Component({
  selector: 'app-admin-layout',
  imports: [FooterComponent, RouterOutlet, SidebarComponent, UserMenu],
  host: {
    class: 'app-wrapper',
    '(document:keydown.escape)': 'closeMobileSidebar()',
  },
  template: `
    <a
      href="#main-content"
      class="visually-hidden-focusable position-absolute p-2 bg-body z-3"
      (click)="focusMain($event)"
      >Skip to main content</a
    >

    <header class="app-header navbar navbar-expand bg-body">
      <div class="container-fluid">
        <button
          type="button"
          class="nav-link rounded p-2 d-flex align-items-center"
          aria-label="Toggle sidebar"
          [attr.aria-expanded]="sidebarOpen()"
          (click)="sidebar.toggle()"
        >
          <i class="bi bi-list fs-4" aria-hidden="true"></i>
        </button>
        <button
          type="button"
          class="nav-link rounded p-2 ms-auto me-3"
          [attr.aria-label]="isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
          (click)="toggleColorMode()"
        >
          <i class="bi" [class]="isDark() ? 'bi-sun' : 'bi-moon-stars'" aria-hidden="true"></i>
        </button>
        <app-user-menu />
      </div>
    </header>

    <lte-sidebar
      [attr.inert]="sidebarOpen() ? null : ''"
      [items]="menu()"
      [currentPath]="currentPath()"
      brandText="HRMS"
      logo="logo.svg"
      logoHref="/dashboard"
    />

    <main #main id="main-content" class="app-main" tabindex="-1">
      <div role="status">
        @if (notifications.message(); as message) {
          <div class="alert alert-success alert-dismissible m-3 mb-0">
            {{ message }}
            <button
              type="button"
              class="btn-close"
              aria-label="Dismiss message"
              (click)="notifications.clear()"
            ></button>
          </div>
        }
      </div>
      <router-outlet />
    </main>

    <lte-footer role="contentinfo"><span>Human Resource Management System</span></lte-footer>
  `,
})
export class AdminLayout {
  private readonly router = inject(Router);
  private readonly colorMode = inject(ColorModeService);
  protected readonly sidebar = inject(SidebarService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  private readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationService);
  protected readonly menu = computed(() => menuFor(this.auth.role()));

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly currentPath = computed(() => this.url().split(/[?#]/)[0]);

  protected readonly isDark = computed(() => this.colorMode.resolvedMode() === 'dark');
  protected readonly sidebarOpen = computed(() =>
    this.sidebar.isMobile() ? this.sidebar.isMobileOpen() : !this.sidebar.isCollapsed(),
  );

  constructor() {
    this.sidebar.configure({
      breakpoint: 'lg',
      staticBodyClasses: 'layout-fixed sidebar-expand-lg bg-body-tertiary',
    });
    inject(DestroyRef).onDestroy(() => this.sidebar.reset());

    // Again whenever the menu changes, since that creates new elements.
    afterRenderEffect(() => {
      this.menu();
      this.patchSidebarAccessibility();
    });

    // On small screens the sidebar covers the page, so close it after navigating.
    effect(() => {
      this.currentPath();
      this.closeMobileSidebar();
    });
  }

  /**
   * Works around two gaps in <lte-sidebar>: its custom elements sit directly in a
   * <ul> without a list item role, and its icon glyphs are read out as text.
   */
  private patchSidebarAccessibility(): void {
    const host = this.host.nativeElement;
    host
      .querySelectorAll('lte-sidebar-nav-item')
      .forEach((item) => item.setAttribute('role', 'listitem'));
    host.querySelectorAll('.nav-icon').forEach((icon) => icon.setAttribute('aria-hidden', 'true'));
  }

  protected closeMobileSidebar(): void {
    this.sidebar.isMobileOpen.set(false);
  }

  protected toggleColorMode(): void {
    this.colorMode.setColorMode(this.isDark() ? 'light' : 'dark');
  }

  protected focusMain(event: Event): void {
    // A plain fragment link would resolve against <base href="/"> and leave the page.
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
