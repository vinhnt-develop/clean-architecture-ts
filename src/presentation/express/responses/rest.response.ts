export class RestResponse {
  static success<T>(data: T, message = "Success") {
    return { status: "success" as const, message, data };
  }

  static error(
    message: string,
    errorCode?: string,
    details?: Record<string, unknown>,
  ) {
    return { status: "error" as const, message, errorCode, details };
  }
}
