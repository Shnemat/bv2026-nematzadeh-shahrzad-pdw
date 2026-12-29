import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { GlobalLoader } from './global-loader';
import { LoaderService } from '@core/service';

describe('GlobalLoader', () => {
  let fixture: ComponentFixture<GlobalLoader>;
  let isLoading: ReturnType<typeof signal<boolean>>;
  let message: ReturnType<typeof signal<string>>;

  beforeEach(() => {
    isLoading = signal(false);
    message = signal('');

    TestBed.configureTestingModule({
      imports: [GlobalLoader],
      providers: [
        {
          provide: LoaderService,
          useValue: {
            isLoading: isLoading.asReadonly(),
            message: message.asReadonly(),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(GlobalLoader);
  });

  it('ne affiche pas le loader lorsque le chargement est inactif', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.global-loader')).toBeNull();
  });

  it('affiche le loader lorsque le chargement est actif', () => {
    isLoading.set(true);
    message.set('Vérification de votre session...');

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.global-loader')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Vérification de votre session...');
  });

  it('met à jour le message du loader', () => {
    isLoading.set(true);
    message.set('Initialisation de HOOS...');

    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Initialisation de HOOS...');
  });
});
