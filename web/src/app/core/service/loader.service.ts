import { computed, Injectable, signal } from '@angular/core';
import { LoaderStatus } from '@core/data';

const LOADER_MESSAGES: Readonly<Record<LoaderStatus, string>> = {
  [LoaderStatus.Idle]: '',
  [LoaderStatus.Initializing]: 'Initialisation de HOOS...',
  [LoaderStatus.CheckingSession]: 'Vérification de votre session...',
  [LoaderStatus.PreparingWorkspace]: 'Préparation de votre espace...',
  [LoaderStatus.Ready]: '',
};

@Injectable({ providedIn: 'root' })
export class LoaderService {
  private readonly statusState = signal(LoaderStatus.Idle);
  readonly status = this.statusState.asReadonly();

  readonly isLoading = computed(() => {
    const status = this.statusState();
    return status !== LoaderStatus.Idle && status !== LoaderStatus.Ready;

  });

  readonly message = computed(() => LOADER_MESSAGES[this.statusState()]);

  start(status: LoaderStatus = LoaderStatus.Initializing): void {
    this.statusState.set(status);
  }

  setStatus(status: LoaderStatus): void {
    this.statusState.set(status);
  }

  stop(): void {
    this.statusState.set(LoaderStatus.Ready);
  }
}
