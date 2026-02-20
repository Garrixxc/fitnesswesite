import { OtpProvider } from "./OtpProvider";

export class TextlocalProvider implements OtpProvider {
    async sendOtp(phoneE164: string, otp: string, message: string): Promise<void> {
        console.log(`[Textlocal Stub] Would send OTP ${otp} to ${phoneE164} with message: "${message}"`);
        // Placeholder for future implementation
        // return Promise.resolve();
    }
}
