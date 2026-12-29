import { ApiValidationError } from './api-validation-error.model';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly validationErrors: ApiValidationError[],
    public readonly userMessage: string,
  ) {
    super(userMessage);
    this.name = 'ApiError';
  }
}
