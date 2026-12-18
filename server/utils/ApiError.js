// An error we throw on purpose; the error handler turns it into a JSON response.
class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors; // optional { field: message } map
  }
}

module.exports = ApiError;
