import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { SafeUser } from "./auth-schema";

/**
 * ==============================================================================
 * Security Utilities (secure-code-guardian)
 * 1. Bcrypt Password Hashing (12 Rounds)
 * 2. JWT Generation & Verification
 * 3. In-Memory Brute-Force Protection
 * ==============================================================================
 */

const SALT_ROUNDS = 12;
const JWT_SECRET =
  process.env.JWT_SECRET || "wearsy_web_secret_2026_jwt_token_secure_super_safe";

// ─── 1. Password Hashing (bcrypt) ─────────────────────────────────────────────

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, SALT_ROUNDS);
}

export async function verifyPassword(
  plainText: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

// ─── 2. JWT Token Management ─────────────────────────────────────────────────

export interface JwtTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  iat?: number;
  exp?: number;
}

export function generateToken(user: SafeUser, expiresIn: any = "24h"): string {
  const payload: JwtTokenPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: expiresIn,
    issuer: "wearsy-web",
    audience: "wearsy-web-client",
  });
}

export function verifyToken(token: string): JwtTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "wearsy-web",
      audience: "wearsy-web-client",
    });
    return decoded as JwtTokenPayload;
  } catch {
    return null;
  }
}

// ─── 3. Brute Force Protection (Rate Limiter) ────────────────────────────────

interface AttemptRecord {
  count: number;
  firstAttempt: number;
  lockedUntil: number | null;
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 phút
const LOCKOUT_MS = 15 * 60 * 1000; // Khóa 15 phút khi vượt ngưỡng

const attemptsMap = new Map<string, AttemptRecord>();

export function checkBruteForceLockout(key: string): {
  isLocked: boolean;
  remainingMinutes?: number;
} {
  const now = Date.now();
  const record = attemptsMap.get(key);

  if (!record) {
    return { isLocked: false };
  }

  // Đang bị khóa
  if (record.lockedUntil && record.lockedUntil > now) {
    const remainingMinutes = Math.ceil((record.lockedUntil - now) / 60000);
    return { isLocked: true, remainingMinutes };
  }

  // Quá hạn cửa sổ giám sát -> dọn dẹp
  if (now - record.firstAttempt > WINDOW_MS) {
    attemptsMap.delete(key);
    return { isLocked: false };
  }

  return { isLocked: false };
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const record = attemptsMap.get(key);

  if (!record || now - record.firstAttempt > WINDOW_MS) {
    attemptsMap.set(key, {
      count: 1,
      firstAttempt: now,
      lockedUntil: null,
    });
    return;
  }

  record.count += 1;

  if (record.count >= MAX_FAILED_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
  }
}

export function resetFailedAttempts(key: string): void {
  attemptsMap.delete(key);
}
