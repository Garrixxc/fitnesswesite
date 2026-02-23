import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { normalizePhone } from "@/lib/otp/normalizePhone";
import { otpService } from "@/lib/otp/otpService";
import { rateLimit, getIp } from "@/lib/security/rateLimit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { phone, turnstileToken } = await req.json();

        if (!phone) {
            return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
        }

        // 1. Verify Turnstile
        const isHuman = await verifyTurnstileToken(turnstileToken, getIp(req));
        if (!isHuman) {
            return NextResponse.json({ error: "Captcha verification failed" }, { status: 400 });
        }

        // 2. Normalize Phone
        const phoneE164 = normalizePhone(phone);
        if (!phoneE164) {
            return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 });
        }

        // 3. Check if phone is already in use by another user
        const existingUser = await prisma.user.findFirst({
            where: {
                phoneE164,
                NOT: { id: user.id },
            },
        });

        if (existingUser) {
            return NextResponse.json({ error: "This phone number is already linked to another account" }, { status: 400 });
        }

        // 4. IP Rate Limiting (Prevent abuse from a single IP)
        const ip = getIp(req);
        const ipLimit = await rateLimit({
            key: `ip:${ip}:send-otp`,
            limit: 5,
            windowSeconds: 3600, // 5 per hour
        });

        if (!ipLimit.success) {
            return NextResponse.json({ error: "Too many requests from this IP. Please try again later." }, { status: 429 });
        }

        // 5. Phone Rate Limiting & Sending (Handled by OtpService)
        const result = await otpService.sendOtp(user.id, phoneE164);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        logger.error("API Error [send-otp]:", { error });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
