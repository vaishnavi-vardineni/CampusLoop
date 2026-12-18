// Client-side checks for instant feedback. The server validates again (never trust the browser).
import { CATEGORIES } from './constants.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,15}$/;

const len = (v) => (v || '').trim().length;

export function validateLoginForm({ email, password }) {
  const e = {};
  if (!EMAIL_RE.test((email || '').trim())) e.email = 'Enter a valid email address';
  if (!password) e.password = 'Password is required';
  return e;
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const e = {};
  if (len(name) < 2) e.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test((email || '').trim())) e.email = 'Enter a valid email address';
  if (!password || password.length < 8) e.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = 'Use at least one letter and one number';
  if (confirmPassword !== password) e.confirmPassword = 'Passwords do not match';
  return e;
}

export function validateItemForm({ name, description, category, location, date }, today = new Date()) {
  const e = {};
  if (len(name) < 2) e.name = 'Item name must be at least 2 characters';
  if (len(description) < 10) e.description = 'Describe the item in at least 10 characters';
  if (!CATEGORIES.includes(category)) e.category = 'Choose a category';
  if (len(location) < 2) e.location = 'Enter where it happened';
  if (!date) e.date = 'Choose a date';
  else if (new Date(date).getTime() > today.getTime() + 24 * 60 * 60 * 1000) e.date = 'Date cannot be in the future';
  return e;
}

export function validateClaimForm({ message }) {
  const e = {};
  if (len(message) < 10) e.message = 'Describe how you can prove it is yours (at least 10 characters)';
  else if (len(message) > 1000) e.message = 'Keep it under 1000 characters';
  return e;
}

export function validateProfileForm({ name, phone }) {
  const e = {};
  if (len(name) < 2) e.name = 'Name must be at least 2 characters';
  if (phone && !PHONE_RE.test(phone.trim())) e.phone = 'Enter a valid phone number';
  return e;
}
