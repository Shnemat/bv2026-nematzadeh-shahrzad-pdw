import { TestBed } from '@angular/core/testing';

import { LoaderService } from './loader.service';
import { LoaderStatus } from '@core/data';

describe('LoaderService', () => {
  let service: LoaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoaderService);
  });

  it('crée le service', () => {
    expect(service).toBeTruthy();
  });

  it('commence avec le statut Idle', () => {
    expect(service.isLoading()).toBe(false);
    expect(service.message()).toBe('');
  });

  it('affiche le chargement avec le message correspondant', () => {
    service.start(LoaderStatus.CheckingSession);

    expect(service.isLoading()).toBe(true);
    expect(service.message()).toBe('Vérification de votre session...');
  });

  it('change le statut du chargement', () => {
    service.setStatus(LoaderStatus.PreparingWorkspace);

    expect(service.isLoading()).toBe(true);
    expect(service.message()).toBe('Préparation de votre espace...');
  });

  it('arrête le chargement', () => {
    service.start();
    service.stop();

    expect(service.isLoading()).toBe(false);
    expect(service.status()).toBe(LoaderStatus.Ready);
    expect(service.message()).toBe('');
  });
});
