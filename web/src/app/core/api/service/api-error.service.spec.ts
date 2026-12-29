import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorService } from './api-error.service';
import { ApiError } from '../data/model/api-error.model';

describe('ApiErrorService', () => {
  let service: ApiErrorService;

  beforeEach(() => {
    service = new ApiErrorService();
  });

  it('retourne directement une ApiError déjà normalisée', () => {
    const error = new ApiError(400, 'api.common.error', [], 'Erreur personnalisée');

    expect(service.normalize(error)).toBe(error);
  });

  it('normalise une erreur HTTP avec un code API connu', () => {
    const error = new HttpErrorResponse({
      status: 401,
      error: {
        result: false,
        code: 'api.auth.unauthorized',
        validationErrors: [],
      },
    });

    const result = service.normalize(error);

    expect(result.status).toBe(401);
    expect(result.code).toBe('api.auth.unauthorized');
    expect(result.userMessage).toBe('Votre session a expiré. Veuillez vous reconnecter.');
  });

  it('utilise un code de secours pour une erreur réseau', () => {
    const error = new HttpErrorResponse({
      status: 0,
    });

    const result = service.normalize(error);

    expect(result.status).toBe(0);
    expect(result.code).toBe('api.network.unavailable');
    expect(result.userMessage).toBe('Le service HOOS est momentanément inaccessible.');
  });

  it('normalise une erreur inconnue', () => {
    const result = service.normalize(new Error('Erreur'));

    expect(result.status).toBe(0);
    expect(result.code).toBe('api.common.error');
    expect(result.userMessage).toBe(
      'Une erreur inattendue est survenue. Réessayez dans un instant.',
    );
  });

  it('retourne le message de validation correspondant à un champ', () => {
    const error = new ApiError(
      400,
      'api.common.validation-error',
      [
        {
          property: 'email',
          messages: ['api.auth.login.error.email.invalid'],
          children: [],
        },
      ],
      'Erreur de validation',
    );

    expect(service.fieldMessage(error, 'email')).toBe('Saisissez une adresse e-mail valide.');
  });

  it('recherche une erreur de validation dans les enfants', () => {
    const error = new ApiError(
      400,
      'api.common.validation-error',
      [
        {
          property: 'user',
          messages: [],
          children: [
            {
              property: 'password',
              messages: ['api.auth.register.error.password.too-short'],
              children: [],
            },
          ],
        },
      ],
      'Erreur de validation',
    );

    expect(service.fieldMessage(error, 'password')).toBe('Utilisez au moins 15 caractères.');
  });

  it('retourne null si aucun message de validation ne correspond au champ', () => {
    const error = new ApiError(400, 'api.common.validation-error', [], 'Erreur de validation');

    expect(service.fieldMessage(error, 'email')).toBeNull();
  });
});
