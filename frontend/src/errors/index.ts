import type { ApiError } from "../models";

export const ErrorCodes = {
  UNAUTHORIZED: "ERR_UNAUTHORIZED",
  FORBIDDEN: "ERR_FORBIDDEN",
  NOT_FOUND: "ERR_NOT_FOUND",
  VALIDATION_ERROR: "ERR_VALIDATION",
  SERVER_ERROR: "ERR_SERVER",
  NETWORK_ERROR: "ERR_NETWORK",
  TIMEOUT: "ERR_TIMEOUT",
  UNKNOWN: "ERR_UNKNOWN",
} as const;

export class AppError extends Error {
  public code: string;
  public details?: unknown;

  constructor(message: string, code: string = ErrorCodes.UNKNOWN, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.details = details;
  }
}

export const ErrorParser = {
  parse: (error: unknown): AppError => {
    if (error instanceof AppError) {
      return error;
    }
    
    // Axios error handling placeholder
    if (typeof error === "object" && error !== null && "isAxiosError" in error) {
      const axiosError = error as any;
      if (!axiosError.response) {
        return new AppError("Network error occurred", ErrorCodes.NETWORK_ERROR);
      }
      
      const status = axiosError.response.status;
      const data = axiosError.response.data as ApiError | undefined;
      
      const message = data?.message || axiosError.message;
      let code = data?.code || ErrorCodes.SERVER_ERROR;

      if (status === 401) code = ErrorCodes.UNAUTHORIZED;
      if (status === 403) code = ErrorCodes.FORBIDDEN;
      if (status === 404) code = ErrorCodes.NOT_FOUND;
      if (status === 422) code = ErrorCodes.VALIDATION_ERROR;

      return new AppError(message, code, data?.details);
    }

    if (error instanceof Error) {
      return new AppError(error.message, ErrorCodes.UNKNOWN);
    }

    return new AppError("An unknown error occurred", ErrorCodes.UNKNOWN);
  }
};

export const GlobalErrorHandler = {
  handle: (error: unknown) => {
    const parsedError = ErrorParser.parse(error);
    console.error(`[Global Error] ${parsedError.code}:`, parsedError.message, parsedError.details);
    // Integration point for toast notifications or error tracking (e.g., Sentry)
  }
};
