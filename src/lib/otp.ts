import crypto from 'crypto';
import { prisma } from './prisma';

interface OTPData {
    userId: string;
    email: string;
    purpose: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'LOGIN';
}

// Generate a 6-digit OTP
export function generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString();
}

// Generate a secure token for email verification
export function generateVerificationToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

// Store OTP in database (you can also use Redis for better performance)
export async function createOTP({ userId, purpose }: Omit<OTPData, 'email'>): Promise<string> {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store in a simple way - you might want to create a dedicated OTP table
    // For now, we'll use the User's verificationToken field temporarily
    await prisma.user.update({
        where: { id: userId },
        data: {
            verificationToken: `${purpose}:${otp}:${expiresAt.getTime()}`,
        },
    });

    return otp;
}

// Verify OTP
export async function verifyOTP(
    userId: string,
    otp: string,
    purpose: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'LOGIN'
): Promise<boolean> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { verificationToken: true },
    });

    if (!user?.verificationToken) {
        return false;
    }

    const [storedPurpose, storedOTP, expiresAtStr] = user.verificationToken.split(':');

    // Check if OTP matches, purpose matches, and not expired
    if (
        storedPurpose === purpose &&
        storedOTP === otp &&
        parseInt(expiresAtStr) > Date.now()
    ) {
        // Clear the OTP after successful verification
        await prisma.user.update({
            where: { id: userId },
            data: { verificationToken: null },
        });
        return true;
    }

    return false;
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
    const bcrypt = await import('bcrypt');
    return bcrypt.hash(password, 10);
}

// Verify password
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    const bcrypt = await import('bcrypt');
    return bcrypt.compare(password, hash);
}
