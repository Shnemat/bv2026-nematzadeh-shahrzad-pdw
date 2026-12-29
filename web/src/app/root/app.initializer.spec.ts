import { NavigationEnd, Event } from '@angular/router';
import { Subject } from 'rxjs';
import { LoaderService } from '@core/service';
import { initializeApplication } from './app.initializer';

describe('initializeApplication', () => {
  it('waits for restoration and navigation before hiding loader', async () => {
    const session = new Subject<boolean>();
    const events = new Subject<Event>();
    const loader = new LoaderService();

    initializeApplication({ restoreSession: () => session }, loader, { events });

    expect(loader.isLoading()).toBe(true);

    session.next(true);
    await Promise.resolve();
    expect(loader.isLoading()).toBe(true);

    events.next(new NavigationEnd(1, '/', '/'));
    await Promise.resolve();
    await Promise.resolve();

    expect(loader.isLoading()).toBe(false);
  });
});
