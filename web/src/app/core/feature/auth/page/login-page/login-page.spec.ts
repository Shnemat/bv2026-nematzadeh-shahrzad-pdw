import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { LoginPage } from './login-page';
import { AuthService } from '../../service/auth.service';
import { ApiErrorService } from '@api/service';
import { NotificationService } from '@core/component/notification/notification.service';

describe('LoginPage', () => {
  let auth: { login: ReturnType<typeof vi.fn> };
  let errors: {
    normalize: ReturnType<typeof vi.fn>;
    fieldMessage: ReturnType<typeof vi.fn>;
  };
  let notifications: { success: ReturnType<typeof vi.fn> };
  let router: { navigateByUrl: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    auth = { login: vi.fn() };

    errors = {
      normalize: vi.fn().mockReturnValue({
        userMessage: 'Identifiants incorrects',
      }),
      fieldMessage: vi.fn().mockReturnValue(null),
    };

    notifications = { success: vi.fn() };
    router = { navigateByUrl: vi.fn() };

    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        FormBuilder,
        { provide: AuthService, useValue: auth },
        { provide: ApiErrorService, useValue: errors },
        { provide: NotificationService, useValue: notifications },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: () => null,
              },
            },
          },
        },
      ],
    });

    TestBed.overrideComponent(LoginPage, {
      set: { template: '' },
    });
  });

  it('crée le formulaire de connexion', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
    expect(component['form'].invalid).toBe(true);
  });

  it('refuse la soumission si le formulaire est invalide', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component.submit();

    expect(auth.login).not.toHaveBeenCalled();
    expect(component['form'].controls.email.touched).toBe(true);
    expect(component['form'].controls.password.touched).toBe(true);
  });

  it('connecte un utilisateur avec succès', () => {
    auth.login.mockReturnValue(
      of({
        result: true,
        data: { authenticated: true },
      }),
    );

    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component['form'].setValue({
      email: 'test@example.com',
      password: 'Password123!',
    });

    component.submit();

    expect(auth.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'Password123!',
    });
    expect(notifications.success).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalled();
    expect(component['loading']()).toBe(false);
  });

  it('affiche une erreur lorsque la connexion échoue', () => {
    auth.login.mockReturnValue(
      of({
        result: false,
        data: null,
      }),
    );

    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component['form'].setValue({
      email: 'test@example.com',
      password: 'Password123!',
    });

    component.submit();

    expect(component['formError']()).toBe('La connexion n’a pas pu être confirmée.');
    expect(notifications.success).not.toHaveBeenCalled();
  });

  it('traite les erreurs retournées par le serveur', () => {
    auth.login.mockReturnValue(throwError(() => new Error('Erreur serveur')));

    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component['form'].setValue({
      email: 'test@example.com',
      password: 'Password123!',
    });

    component.submit();

    expect(errors.normalize).toHaveBeenCalled();
    expect(component['formError']()).toBe('Identifiants incorrects');
    expect(component['loading']()).toBe(false);
  });

  it('affiche une erreur si le champ e-mail est vide et touché', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component['form'].controls.email.markAsTouched();

    expect(component.emailError()).toBe('L’adresse e-mail est requise.');
  });

  it('affiche une erreur si le mot de passe est vide et touché', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;

    component['form'].controls.password.markAsTouched();

    expect(component.passwordError()).toBe('Le mot de passe est requis.');
  });
});
