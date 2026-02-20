import { prisma } from "@/lib/prisma";
import { hashOtp } from "./otpHash";
import { Msg91Provider } from "./providers/msg91";
import { TextlocalProvider } from "./providers/textlocal";
import { OtpProvider } from "./providers/OtpProvider";

const OTP_EXPIRY_MINUTES = 10;
const MAX_SENDS_PER_WINDOW = 3;
const COOLDOWN_SECONDS = 30;

export class OtpService {
    private provider: OtpProvider;

    constructor() {
        const providerType = process.env.OTP_PROVIDER || "msg91";
        if (providerType === "msg91") {
            this.provider = new Msg91Provider();
        } else if (providerType === "textlocal") {
            this.provider = new TextlocalProvider();
        } else {
            console.warn(`Unknown OTP provider: ${providerType}. Defaulting to MSG91.`);
            this.provider = new Msg91Provider();
        }
    }

    /**
     * Generates, stores, and sends an OTP.
     */
    async sendOtp(userId: string, phoneE164: string): Promise<{ success: boolean; error?: string }> {
        const now = new Date();

        // Check for existing verification record
        const existing = await prisma.phoneVerification.findUnique({
            where: { userId },
        });

        if (existing) {
            // Enforce 30s cooldown
            if (existing.lastSentAt) {
                const diffSeconds = (now.getTime() - existing.lastSentAt.getTime()) / 1000;
                if (diffSeconds < COOLDOWN_SECONDS) {
                    return {
                        success: false,
                        error: `Please wait ${Math.ceil(COOLDOWN_SECONDS - diffSeconds)} seconds before requesting another OTP.`
                    };
                }
            }

            // Enforce daily/window send limits (Basic implementation: reset if older than 10 mins)
            const windowStart = new Date(now.getTime() - 10 * 60 * 1000);
            if (existing.lastSentAt && existing.lastSentAt > windowStart && existing.sendCount >= MAX_SENDS_PER_WINDOW) {
                return {
                    success: false,
                    error: "Too many OTP requests. Please try again after 10 minutes."
                };
            }
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const salt = process.env.OTP_SALT_SECRET || "default_salt_change_me";
        const otpHash = hashOtp(otp, salt);
        const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

        // Upsert verification record
        await prisma.phoneVerification.upsert({
            where: { userId },
            update: {
                phoneE164,
                otpHash,
                expiresAt,
                sendCount: existing && existing.lastSentAt && existing.lastSentAt > new Date(now.getTime() - 10 * 60 * 1000)
                    ? existing.sendCount + 1
                    : 1,
                attemptCount: 0,
                lastSentAt: now,
                verifiedAt: null,
            },
            create: {
                userId,
                phoneE164,
                otpHash,
                expiresAt,
                sendCount: 1,
                lastSentAt: now,
            },
        });

        // Send via provider
        try {
            const message = `Your AthleteCult verification code is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`;
            await this.provider.sendOtp(phoneE164, otp, message);
            return { success: true };
        } catch (error: any) {
            console.error("OtpService Send Error:", error);
            return { success: false, error: "Failed to send SMS. Please try again later." };
        }
    }

    /**
     * Verifies the OTP.
     */
    async verifyOtp(userId: string, phoneE164: string, otp: string): Promise<{ success: boolean; error?: string }> {
        const salt = process.env.OTP_SALT_SECRET || "default_salt_change_me";
        const now = new Date();

        const verification = await prisma.phoneVerification.findUnique({
            where: { userId },
        });

        if (!verification || verification.phoneE164 !== phoneE164) {
            return { success: false, error: "No verification in progress for this phone number." };
        }

        if (verification.expiresAt < now) {
            return { success: false, error: "OTP has expired. Please request a new one." };
        }

        if (verification.attemptCount >= 5) {
            return { success: false, error: "Too many failed attempts. Please request a new OTP." };
        }

        const isMatch = hashOtp(otp, salt) === verification.otpHash;

        if (!isMatch) {
            await prisma.phoneVerification.update({
                where: { userId },
                data: { attemptCount: { increment: 1 } },
            });
            return { success: false, error: "Invalid OTP. Please try again." };
        }

        // Success! Update User and delete verification
        await prisma.$transaction([
            prisma.user.update({
                where: { id: userId },
                data: {
                    phoneE164,
                    phoneVerified: true,
                    phoneVerifiedAt: now,
                },
            }),
            prisma.phoneVerification.delete({
                where: { userId },
            }),
        ]);

        return { success: true };
    }
}

export const otpService = new OtpService();
