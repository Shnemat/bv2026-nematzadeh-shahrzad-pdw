import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  id: number;
  message: string;
  tone: 'error' | 'success';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 0;

  private readonly itemsState = signal<AppNotification[]>([]);
  readonly items = this.itemsState.asReadonly();

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(id: number): void {
    this.itemsState.update((items) => items.filter((item) => item.id !== id));
  }

  private show(message: string, tone: 'error' | 'success'): void {
    const id = ++this.nextId;
    this.itemsState.update((items) => [...items, { id, message, tone }]);
    window.setTimeout(() => this.dismiss(id), 5000);
  }
}
