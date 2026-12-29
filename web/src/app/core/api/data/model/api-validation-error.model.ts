export interface ApiValidationError {
  property: string;
  messages: string[];
  children?: ApiValidationError[];
}
