import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
  REGISTER_PASSWORD_MIN_LENGTH,
  REGISTER_PASSWORD_MAX_LENGTH,
} from '../../data/constant/auth-validation.constant';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [Alert, Button, FormField, ReactiveFormsModule, RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage {
  protected readonly AppRoutes = AppRoutes;

  private readonly auth = inject(AuthService);
  private readonly errors = inject(ApiErrorService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly emailServerError = signal<string | null>(null);
  protected readonly passwordServerError = signal<string | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group({
    email: [
      '',
      [Validators.required, Validators.email, Validators.maxLength(AUTH_EMAIL_MAX_LENGTH)],
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(REGISTER_PASSWORD_MIN_LENGTH),
        Validators.maxLength(REGISTER_PASSWORD_MAX_LENGTH),
      ],
    ],
  });

  submit(): void {
    this.clearServerErrors();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    this.loading.set(true);

    this.auth
      .register({
        email: this.form.controls.email.value.trim(),
        password: this.form.controls.password.value,
      })
      .pipe(
        take(1),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (response) => {
          if (!response.result || !response.data) {
            this.formError.set('L’inscription n’a pas pu être confirmée.');
            return;
          }

          this.notifications.success('Inscription réussie. Vous pouvez vous connecter.');

          void this.router.navigate([AppRoutes.AUTH_LOGIN], {
            queryParams: {
              registered: '1',
              email: this.form.controls.email.value.trim(),
            },
          });
        },
        error: (error: unknown) => this.applyApiError(this.errors.normalize(error)),
      });
  }

  emailError(): string | null {
    if (this.emailServerError()) {
      return this.emailServerError();
    }

    const control = this.form.controls.email;

    if (!control.touched) return null;
    if (control.hasError('required')) return 'L’adresse e-mail est requise.';
    if (control.hasError('email')) return 'Saisissez une adresse e-mail valide.';

    return control.hasError('maxlength') ? 'Cette adresse e-mail est trop longue.' : null;
  }

  passwordError(): string | null {
    if (this.passwordServerError()) {
      return this.passwordServerError();
    }

    const control = this.form.controls.password;

    if (!control.touched) return null;
    if (control.hasError('required')) return 'Le mot de passe est requis.';
    if (control.hasError('minlength')) {
      return `Le mot de passe doit contenir au moins ${REGISTER_PASSWORD_MIN_LENGTH} caractères.`;
    }

    return control.hasError('maxlength') ? 'Le mot de passe est trop long.' : null;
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
    const fieldId = this.form.controls.email.invalid ? 'register-email' : 'register-password';

    this.host.nativeElement.querySelector<HTMLInputElement>(`#${fieldId}`)?.focus();
  }
}
