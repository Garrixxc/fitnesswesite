import { createHmac } from "crypto";

/**
 * Hashes an OTP with a secret salt.
 * @param otp - The 6-digit OTP
 * @param salt - The secret salt from environment variables
 * @returns SHA256 HMAC hash
 */
export function hashOtp(otp: string, salt: string): string {
    if (!salt) {
        throw new Error("OTP_SALT_SECRET is not configured.");
    }
    return createHmac("sha256", salt).update(otp).digest("hex");
}

/**
 * Compares a plain OTP with a stored hash.
 */
export function compareOtp(otp: string, hash: string, salt: string): boolean {
    return hashOtp(otp, salt) === hash;
}
