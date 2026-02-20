import { OtpProvider } from "./OtpProvider";

export class Msg91Provider implements OtpProvider {
    private apiKey: string;
    private templateId?: string;

    constructor() {
        this.apiKey = process.env.MSG91_API_KEY || "";
        this.templateId = process.env.MSG91_TEMPLATE_ID;

        if (!this.apiKey) {
            console.warn("MSG91_API_KEY is not set in environment variables.");
        }
    }

    async sendOtp(phoneE164: string, otp: string, message: string): Promise<void> {
        if (!this.apiKey) {
            throw new Error("MSG91_API_KEY is not configured.");
        }

        // MSG91 expects phone without leading '+' for some endpoints, but let's be safe.
        // They usually prefer mobile number with country code without '+'.
        const mobile = phoneE164.replace("+", "");

        try {
            if (this.templateId) {
                // Template-based Send OTP (preferred for India)
                const url = `https://control.msg91.com/api/v5/otp?template_id=${this.templateId}&mobile=${mobile}&authkey=${this.apiKey}&otp=${otp}`;

                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

                const data = await response.json();
                if (data.type !== "success") {
                    throw new Error(`MSG91 Template Error: ${data.message || JSON.stringify(data)}`);
                }
            } else {
                // Fallback to transactional SMS if no template ID (less reliable for OTP in India)
                // Note: MSG91 v5 flow usually requires templates. This is a generic fallback.
                const response = await fetch("https://control.msg91.com/api/v5/flow/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "authkey": this.apiKey,
                    },
                    body: JSON.stringify({
                        template_id: "", // If empty, it might not work depending on MSG91 account type
                        short_url: "0",
                        recipients: [
                            {
                                mobiles: mobile,
                                var: otp, // assuming the message expects a var
                                message: message, // Or full message
                            },
                        ],
                    }),
                });

                const data = await response.json();
                if (data.type !== "success") {
                    throw new Error(`MSG91 Error: ${data.message || JSON.stringify(data)}`);
                }
            }
        } catch (error) {
            console.error("MSG91 Send Failed:", error);
            throw error;
        }
    }
}
