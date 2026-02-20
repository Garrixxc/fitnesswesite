/**
 * Verifies Cloudflare Turnstile token
 * @param token - The token from the frontend widget
 * @param ip - The user's IP address (optional)
 * @returns boolean indicating if the token is valid
 */
export async function verifyTurnstileToken(token: string, ip?: string): Promise<boolean> {
    const secretKey = process.env.TURNSTILE_SECRET_KEY;
    if (!secretKey) {
        console.warn("TURNSTILE_SECRET_KEY is not set. Skipping verification (FAILSAFE).");
        return true; // Or false, depending on how strict you want to be during setup
    }

    if (!token) return false;

    try {
        const formData = new FormData();
        formData.append("secret", secretKey);
        formData.append("response", token);
        if (ip) {
            formData.append("remoteip", ip);
        }

        const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            body: formData,
            method: "POST",
        });

        const outcome = await result.json();
        return !!outcome.success;
    } catch (err) {
        console.error("Turnstile verification error:", err);
        return false;
    }
}
