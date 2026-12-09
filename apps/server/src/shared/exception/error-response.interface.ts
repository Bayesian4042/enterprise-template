export interface ErrorResponse {
  statusCode: number;
  message: string;
  requestId?: string;
  errors?: ReadonlyArray<{
    path: ReadonlyArray<string | number>;
    message: string;
  }>;
}
