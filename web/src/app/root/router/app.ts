import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GlobalLoader } from '@core/component/global-loader';
import { NotificationOutlet } from '@core/component/notification';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GlobalLoader, NotificationOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('web');
}
