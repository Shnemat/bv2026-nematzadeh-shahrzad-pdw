import { Component, inject } from '@angular/core';
import { LoaderService } from '@core/service';

@Component({
  selector: 'app-global-loader',
  standalone: true,
  templateUrl: './global-loader.html',
  styleUrl: './global-loader.scss',
})
export class GlobalLoader {
  private readonly loader = inject(LoaderService);

  readonly isLoading = this.loader.isLoading;
  readonly message = this.loader.message;
}
