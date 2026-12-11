export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Returns trimmed text, or stops the request with a clear message.
export function text(value, label, max, { min = 1 } = {}) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (clean.length < min) {
    throw new HttpError(400, min > 1 ? `${label} must be at least ${min} characters.` : `${label} is required.`);
  }
  if (clean.length > max) throw new HttpError(400, `${label} must be at most ${max} characters.`);
  return clean;
}

export function id(value) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) throw new HttpError(400, 'Invalid ID.');
  return number;
}

export function oneOf(value, allowed, label) {
  if (!allowed.includes(value)) throw new HttpError(400, `Invalid ${label}.`);
  return value;
}