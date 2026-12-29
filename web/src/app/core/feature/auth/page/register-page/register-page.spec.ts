import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { RegisterPage } from './register-page';
import { AuthService } from '../../service/auth.service';
import { ApiErrorService } from '@api/service';
import { NotificationService } from '@core/component/notification/notification.service';

describe('RegisterPage', () => {
  let auth: { register: ReturnType<typeof vi.fn> };
  let errors: {
    normalize: ReturnType<typeof vi.fn>;
    fieldMessage: ReturnType<typeof vi.fn>;
  };
  let notifications: { success: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    auth = { register: vi.fn() };
    errors = {
      normalize: vi.fn(),
      fieldMessage: vi.fn().mockReturnValue(null),
    };
    notifications = { success: vi.fn() };
    router = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: ApiErrorService, useValue: errors },
        { provide: NotificationService, useValue: notifications },
        { provide: Router, useValue: router },
      ],
    })
      .overrideComponent(RegisterPage, {
        set: { template: '' },
      })
      .compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('ne soumet pas un formulaire invalide', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    fixture.componentInstance.submit();

    expect(auth.register).not.toHaveBeenCalled();
  });

  it('affiche une erreur lorsque l’API refuse l’inscription', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    const component = fixture.componentInstance as any;

    component.form.setValue({
      email: 'test@example.com',
      password: 'MotDePasse123456!',
    });

    const apiError = { userMessage: 'Erreur inscription' };
    errors.normalize.mockReturnValue(apiError);
    auth.register.mockReturnValue(throwError(() => new Error('Erreur')));

    component.submit();

    expect(errors.normalize).toHaveBeenCalled();
  });

  it('appelle le service avec les données du formulaire', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    const component = fixture.componentInstance as any;

    auth.register.mockReturnValue(
      of({
        result: true,
        data: {},
      }),
    );

    component.form.setValue({
      email: 'test@example.com',
      password: 'MotDePasse123456!',
    });

    component.submit();

    expect(auth.register).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'MotDePasse123456!',
    });
  });
});
