import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, take } from 'rxjs';
import { ApiError } from '@api/data';
import { ApiErrorService } from '@api/service';
import { Alert } from '@core/component/alert/alert';
import { Button } from '@core/component/button/button';
import { FormField } from '@core/component/form-field/form-field';
import { NotificationService } from '@core/component/notification/notification.service';
import { AppRoutes } from '@core/data';
import {
  AUTH_EMAIL_MAX_LENGTH,
  LOGIN_PASSWORD_MAX_LENGTH,
} from '../../data/constant/auth-validation.constant';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [Alert, Button, FormField, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  protected readonly AppRoutes = AppRoutes;
  private readonly auth = inject(AuthService);
  private readonly errors = inject(ApiErrorService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notifications = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly emailServerError = signal<string | null>(null);
  protected readonly passwordServerError = signal<string | null>(null);
  protected readonly registered = this.route.snapshot.queryParamMap.get('registered') === '1';

  protected readonly form = this.formBuilder.nonNullable.group({
    email: [
      this.route.snapshot.queryParamMap.get('email') ?? '',
      [Validators.required, Validators.email, Validators.maxLength(AUTH_EMAIL_MAX_LENGTH)],
    ],
    password: ['', [Validators.required, Validators.maxLength(LOGIN_PASSWORD_MAX_LENGTH)]],
  });

  togglePasswordVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  submit(): void {
    this.clearServerErrors();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    this.loading.set(true);

    this.auth
      .login({
        email: this.form.controls.email.value.trim(),
        password: this.form.controls.password.value,
      })
      .pipe(
        take(1),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (response) => {
          if (!response.result || !response.data?.authenticated) {
            this.formError.set('La connexion n’a pas pu être confirmée.');
            return;
          }

          this.notifications.success('Connexion réussie. Bienvenue dans HOOS.');
          void this.router.navigateByUrl(this.safeReturnUrl());
        },
        error: (error: unknown) => this.applyApiError(this.errors.normalize(error)),
      });
  }

  emailError(): string | null {
    if (this.emailServerError()) {
      return this.emailServerError();
    }

    const control = this.form.controls.email;

    if (!control.touched) {
      return null;
    }

    if (control.hasError('required')) {
      return 'L’adresse e-mail est requise.';
    }

    if (control.hasError('email')) {
      return 'Saisissez une adresse e-mail valide.';
    }

    return control.hasError('maxlength') ? 'Cette adresse e-mail est trop longue.' : null;
  }

  passwordError(): string | null {
    if (this.passwordServerError()) {
      return this.passwordServerError();
    }

    const control = this.form.controls.password;

    if (!control.touched) {
      return null;
    }

    if (control.hasError('required')) {
      return 'Le mot de passe est requis.';
    }

    return control.hasError('maxlength') ? 'Ce mot de passe est trop long.' : null;
  }

  private applyApiError(error: ApiError): void {
    this.emailServerError.set(this.errors.fieldMessage(error, 'email'));
    this.passwordServerError.set(this.errors.fieldMessage(error, 'password'));
    this.formError.set(error.userMessage);
  }

  private clearServerErrors(): void {
    this.formError.set(null);
    this.emailServerError.set(null);
    this.passwordServerError.set(null);
  }

  private focusFirstInvalidField(): void {
    const fieldId = this.form.controls.email.invalid ? 'login-email' : 'login-password';

    this.host.nativeElement.querySelector<HTMLInputElement>(`#${fieldId}`)?.focus();
  }

  private safeReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

    if (
      !returnUrl ||
      !returnUrl.startsWith('/') ||
      returnUrl.startsWith('//') ||
      returnUrl.startsWith(AppRoutes.AUTH)
    ) {
      return AppRoutes.SECURE_HOME;
    }

    return returnUrl;
  }
}
