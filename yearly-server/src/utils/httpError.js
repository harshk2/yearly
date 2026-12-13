/**
 * Small helpers shared by every CRUD controller so error responses stay
 * consistent: JSON `{ error }` bodies with proper status codes, handled
 * by the central errorHandler middleware in app.js.
 */

/** Error carrying an HTTP status for the central handler. */
export function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/** Wrap an async handler so rejections reach errorHandler via next(err). */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Map Mongoose errors to HTTP errors:
 *  - ValidationError        → 400 with field messages
 *  - CastError (bad ObjectId) → 400 Invalid id
 *  - duplicate key (11000)  → 409
 * Anything else passes through unchanged (→ 500 via errorHandler).
 */
export function toHttpError(err) {
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {})
      .map((fieldError) => fieldError.message)
      .join('; ');
    return httpError(400, messages || 'Validation failed');
  }

  if (err?.name === 'CastError') {
    return httpError(400, `Invalid ${err.path || 'id'}: ${err.value}`);
  }

  if (err?.code === 11000) {
    return httpError(409, 'A record with that value already exists');
  }

  return err;
}
