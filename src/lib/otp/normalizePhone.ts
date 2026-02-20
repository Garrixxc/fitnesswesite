/**
 * Normalizes a phone number to E.164 format.
 * Defaults to India (+91) if no country code is provided and the number is 10 digits.
 * @param rawPhone - The input phone string
 * @param defaultCountryCode - The default country code (e.g., "+91")
 * @returns Normalized phone string in E.164 format or null if invalid
 */
export function normalizePhone(rawPhone: string, defaultCountryCode: string = "+91"): string | null {
    // Remove all non-numeric characters except '+'
    let cleaned = rawPhone.replace(/[^\d+]/g, "");

    // If it starts with '00', replace with '+'
    if (cleaned.startsWith("00")) {
        cleaned = "+" + cleaned.substring(2);
    }

    // Handle case where user starts with '+'
    if (cleaned.startsWith("+")) {
        // Basic validation: length should be between 8 and 15
        if (cleaned.length >= 8 && cleaned.length <= 16) {
            return cleaned;
        }
        return null;
    }

    // Handle India specifically if numeric only and 10 digits
    if (/^\d{10}$/.test(cleaned)) {
        return `${defaultCountryCode}${cleaned}`;
    }

    // Handle case where user provided country code but forgot '+'
    // e.g., 919876543210 -> +919876543210
    // Note: This is fuzzy. We check if the length looks like a full international number.
    if (cleaned.length >= 10 && cleaned.length <= 15) {
        return `+${cleaned}`;
    }

    return null;
}
