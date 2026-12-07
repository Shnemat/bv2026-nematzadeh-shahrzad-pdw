import { ApiValidationError } from './api-validation-error.model';

export interface ApiResponse<T> {
  code: string;
  result: boolean;
  data: T | null;
  validationErrors: ApiValidationError[];
}
