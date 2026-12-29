import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '@auth/service';
import { AppRoutes } from '@core/data';
import { Button } from '@core/component/button/button';
import { NotificationService } from '@core/component/notification/notification.service';

@Component({
  selector: 'app-session-page',
  imports: [Button],
  templateUrl: './session-page.html',
  styleUrl: './session-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionPage {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  private readonly notifications = inject(NotificationService);

  logout(): void {
    this.loading.set(true);
    this.auth
      .logout()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl(AppRoutes.AUTH_LOGIN),
        error: () => {
          this.notifications.error(
            'La déconnexion serveur a échoué. Votre session locale a été fermée.',
          );
          void this.router.navigateByUrl(AppRoutes.AUTH_LOGIN);
        },
      });
  }
}
