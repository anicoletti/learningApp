import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const PIN_PATTERN = /^\d{4}$/;
const SCRYPT_KEY_LENGTH = 32;
const SALT_BYTES = 16;

export function isValidPin(pin: unknown): pin is string {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

export function isValidProfileName(name: unknown): name is string {
  if (typeof name !== 'string') {
    return false;
  }
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 32;
}

export function hashPin(pin: string): string {
  const salt = randomBytes(SALT_BYTES).toString('hex');
  const derived = scryptSync(pin, salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  if (typeof pin !== 'string' || typeof storedHash !== 'string') {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex) || expectedHex.length % 2 !== 0) {
    return false;
  }
  try {
    const expected = Buffer.from(expectedHex, 'hex');
    if (expected.length === 0) {
      return false;
    }
    const derived = scryptSync(pin, salt, expected.length);
    if (derived.length !== expected.length) {
      return false;
    }
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}
