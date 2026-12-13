const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^\+?[0-9 .()-]{7,30}$/;
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export const FIELD_LIMITS = {
  email: 255,
  name: 255,
  password: 128,
  phone: 80,
  url: 1000,
  shortText: 80,
  mediumText: 120,
  longText: 255
};

export function validateEmail(value, label = "Email") {
  const normalized = String(value || "").trim();
  if (!EMAIL_RE.test(normalized)) return `${label} must be a valid email address.`;
  if (normalized.length > FIELD_LIMITS.email) return `${label} must be ${FIELD_LIMITS.email} characters or fewer.`;
  return "";
}

export function validatePhone(value, label = "Phone") {
  const normalized = String(value || "").trim();
  if (normalized && !PHONE_RE.test(normalized)) return `${label} must be a valid phone number.`;
  return "";
}

export function validateUrl(value, label = "URL") {
  const normalized = String(value || "").trim();
  if (normalized && !URL_RE.test(normalized)) return `${label} must be a valid http(s) URL.`;
  if (normalized.length > FIELD_LIMITS.url) return `${label} must be ${FIELD_LIMITS.url} characters or fewer.`;
  return "";
}

export function validateMaxLength(value, maxLength, label) {
  if (String(value || "").length > maxLength) return `${label} must be ${maxLength} characters or fewer.`;
  return "";
}

export function firstValidationError(errors) {
  return errors.find(Boolean) || "";
}
