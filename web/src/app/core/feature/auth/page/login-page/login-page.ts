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
