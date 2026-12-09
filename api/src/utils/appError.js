// An error that is safe to show to the client (4xx). Anything else becomes a generic 500.
class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = { AppError };
