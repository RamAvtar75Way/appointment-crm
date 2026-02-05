export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code?: string | undefined;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}
