export interface OtpProvider {
    /**
     * Sends an OTP message to the specified phone number.
     * @param phoneE164 - The phone number in E.164 format (e.g., +919876543210)
     * @param otp - The OTP code to send
     * @param message - The message body (if the provider supports custom messages)
     */
    sendOtp(phoneE164: string, otp: string, message: string): Promise<void>;
}
