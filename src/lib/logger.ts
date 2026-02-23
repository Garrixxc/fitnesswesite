// src/lib/logger.ts
// Structured logger with PII redaction for use across API routes.
//
// Design: thin wrapper over console output that:
//  - emits JSON in production (compatible with Vercel log ingestion)
//  - emits human-friendly lines in development
//  - redacts known-sensitive keys before serialization
//
// NOTE: Pino is the ideal long-term solution but has edge-runtime bundle
// issues with Next.js App Router. Swap this file for pino once transport
// config is settled (see TODO below).
// TODO(PINO): Replace with pino + pino-pretty when edge-runtime compatible.

const REDACTED = '[REDACTED]';

/** Keys whose values should never appear in logs. */
const SENSITIVE_KEYS = new Set([
    'email',
    'phone',
    'phoneE164',
    'otp',
    'otpHash',
    'password',
    'passwordHash',
    'token',
    'accessToken',
    'refreshToken',
    'verificationToken',
    'authorization',
    'cookie',
    'set-cookie',
    'x-api-key',
]);

/** Recursively redact sensitive keys in an object (non-mutating). */
function redact(value: unknown, depth = 0): unknown {
    if (depth > 6) return value; // guard against deep nesting / circular refs
    if (value === null || value === undefined) return value;
    if (typeof value !== 'object') return value;
    if (Array.isArray(value)) {
        return value.map((item) => redact(item, depth + 1));
    }
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        result[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? REDACTED : redact(v, depth + 1);
    }
    return result;
}

type LogLevel = 'info' | 'warn' | 'error';

function log(level: LogLevel, message: string, data?: unknown) {
    const redacted = data !== undefined ? redact(data) : undefined;
    if (process.env.NODE_ENV === 'production') {
        // Structured JSON — parsed by Vercel's log aggregation
        const entry: Record<string, unknown> = {
            level,
            msg: message,
            time: new Date().toISOString(),
        };
        if (redacted !== undefined) entry['data'] = redacted;
        // eslint-disable-next-line no-console
        console[level === 'info' ? 'log' : level](JSON.stringify(entry));
    } else {
        // Human-friendly dev output
        const prefix = level === 'error' ? '❌' : level === 'warn' ? '⚠️' : 'ℹ️';
        if (redacted !== undefined) {
            // eslint-disable-next-line no-console
            console[level === 'info' ? 'log' : level](`${prefix} [${level.toUpperCase()}] ${message}`, redacted);
        } else {
            // eslint-disable-next-line no-console
            console[level === 'info' ? 'log' : level](`${prefix} [${level.toUpperCase()}] ${message}`);
        }
    }
}

export const logger = {
    info: (message: string, data?: unknown) => log('info', message, data),
    warn: (message: string, data?: unknown) => log('warn', message, data),
    error: (message: string, data?: unknown) => log('error', message, data),
};
