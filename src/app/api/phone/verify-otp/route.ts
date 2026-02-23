import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { normalizePhone } from "@/lib/otp/normalizePhone";
import { otpService } from "@/lib/otp/otpService";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { phone, otp } = await req.json();

        if (!phone || !otp) {
            return NextResponse.json({ error: "Phone and OTP are required" }, { status: 400 });
        }

        // Normalize phone (should already be normalized from frontend, but let's be safe)
        const phoneE164 = normalizePhone(phone);
        if (!phoneE164) {
            return NextResponse.json({ error: "Invalid phone number format" }, { status: 400 });
        }

        // Verify OTP via service
        const result = await otpService.verifyOtp(user.id, phoneE164, otp);

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }

        return NextResponse.json({ verified: true });
    } catch (error) {
        logger.error("API Error [verify-otp]:", { error });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
