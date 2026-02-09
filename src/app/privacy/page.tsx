import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Privacy Policy | AthleteCult',
    description: 'Learn how AthleteCult collects, uses, and protects your personal information.',
};

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
                <h1 className="mb-4 text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
                    Privacy Policy
                </h1>
                <p className="mb-8 text-sm text-charcoal/60">
                    Last Updated: February 8, 2026
                </p>

                <div className="prose prose-charcoal max-w-none">
                    {/* Our Privacy Philosophy */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Our Privacy Philosophy</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            This Privacy Policy ("Policy") explains how AthleteCult ("AthleteCult", "we", "us", "our")
                            collects, uses, shares, and protects information when you access or use our website and
                            related services (collectively, the "Platform").
                        </p>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            We build AthleteCult with privacy-by-design: we collect the minimum information needed to
                            run the Platform, improve the experience, and keep it secure.
                        </p>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            By using the Platform, you confirm that you have read and understood this Policy and agree
                            to the processing of your information as described here. If you do not agree, please do not
                            use the Platform.
                        </p>
                    </section>

                    {/* What AthleteCult Does */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">What AthleteCult Does</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            AthleteCult helps users discover sports events, view event details, access training content,
                            and connect with clubs and experts. Many event "Register" actions may redirect you to an
                            organizer's official website for registration.
                        </p>
                        <p className="mb-4 rounded-lg bg-primary/10 p-4 font-medium text-charcoal">
                            Login is mandatory to use the Platform.
                        </p>
                    </section>

                    {/* Information We Collect */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Information We Collect</h2>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">1. Information You Provide to Us</h3>

                        <h4 className="mb-2 font-semibold text-charcoal">a) Account information (required):</h4>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Email address (required)</li>
                            <li>Authentication data (e.g., password hash or third-party login token)</li>
                        </ul>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            We do not require your phone number for account creation.
                        </p>

                        <h4 className="mb-2 font-semibold text-charcoal">b) Optional profile preferences:</h4>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            You may optionally provide preferences like sport interests or experience level. If you do
                            not provide them, you can still use the Platform.
                        </p>

                        <h4 className="mb-2 font-semibold text-charcoal">c) Communications:</h4>
                        <p className="mb-6 leading-relaxed text-charcoal/80">
                            If you contact us, we collect the information you share in your message.
                        </p>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">2. Information We Automatically Collect</h3>

                        <h4 className="mb-2 font-semibold text-charcoal">a) Usage data:</h4>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            Pages you view, filters you use, event links clicked, and feature interactions.
                        </p>

                        <h4 className="mb-2 font-semibold text-charcoal">b) Device & log data:</h4>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            IP address, browser type, device info, timestamps, and error logs.
                        </p>

                        <h4 className="mb-2 font-semibold text-charcoal">c) Cookies and similar technologies:</h4>
                        <p className="mb-2 leading-relaxed text-charcoal/80">We use cookies/local storage for:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Login/session management (required)</li>
                            <li>Security (required)</li>
                            <li>Preferences (optional)</li>
                            <li>Analytics (optional—see below)</li>
                        </ul>
                    </section>

                    {/* Analytics */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Analytics</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            We use Google Analytics to understand how the Platform is used and improve performance
                            (for example: which pages are visited most, what filters are used, and where users drop off).
                        </p>
                        <p className="mb-2 leading-relaxed text-charcoal/80">When enabled:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Analytics may collect device and usage information (not your password)</li>
                            <li>We use analytics to improve stability, UX, and product decisions</li>
                            <li>We provide cookie consent controls for analytics cookies</li>
                            <li>We do not use analytics to sell your personal data</li>
                        </ul>
                    </section>

                    {/* How We Use Information */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">How We Use Information</h2>
                        <p className="mb-2 leading-relaxed text-charcoal/80">We use information to:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Run the Platform (create accounts, authenticate users, maintain sessions)</li>
                            <li>Provide features (event discovery, event detail pages, training content, clubs, experts)</li>
                            <li>Improve and debug (analytics, crash/error monitoring, performance)</li>
                            <li>Safety & security (prevent spam, abuse, fraud, and unauthorized access)</li>
                            <li>Communicate (service emails like login/security notifications; optional updates if you opt-in)</li>
                        </ul>
                    </section>

                    {/* Third-Party Links */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Third-Party Links (Organizer Registration)</h2>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Event "Register" buttons may redirect you to third-party organizer websites</li>
                            <li>Their privacy practices are governed by their own policies</li>
                            <li>AthleteCult is not responsible for third-party sites</li>
                            <li>Please review the organizer's policy before providing any information or payment details</li>
                        </ul>
                    </section>

                    {/* Sharing & Disclosure */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Sharing & Disclosure</h2>
                        <p className="mb-4 rounded-lg bg-green-50 p-4 font-medium text-charcoal">
                            We do not sell your personal information.
                        </p>
                        <p className="mb-2 leading-relaxed text-charcoal/80">We may share information only:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>With service providers who help us operate the Platform (hosting, email delivery, analytics, monitoring), bound by confidentiality and limited-use obligations</li>
                            <li>For legal and safety reasons (to comply with law, prevent abuse, protect rights/safety)</li>
                            <li>In business transfers (e.g., acquisition/merger), with appropriate safeguards</li>
                        </ul>
                    </section>

                    {/* Data Security */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Data Security</h2>
                        <p className="mb-2 leading-relaxed text-charcoal/80">
                            We use industry-standard security measures such as:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Encrypted traffic (HTTPS/TLS)</li>
                            <li>Access controls and least-privilege permissions</li>
                            <li>Secure storage and operational monitoring</li>
                            <li>Separation of dev and production environments</li>
                        </ul>
                        <p className="leading-relaxed text-charcoal/80">
                            No method is 100% secure, but we work continuously to reduce risk.
                        </p>
                    </section>

                    {/* Data Retention */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Data Retention</h2>
                        <p className="mb-2 leading-relaxed text-charcoal/80">We keep your data only as long as needed to:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Provide the Platform</li>
                            <li>Maintain security logs and prevent abuse</li>
                            <li>Comply with legal obligations (if/when applicable)</li>
                        </ul>
                        <p className="leading-relaxed text-charcoal/80">
                            You can request account deletion; some limited data may be retained for security, fraud
                            prevention, or compliance where required.
                        </p>
                    </section>

                    {/* Your Rights & Choices */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Your Rights & Choices</h2>
                        <p className="mb-2 leading-relaxed text-charcoal/80">
                            Depending on your location and applicable laws, you may request:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Access to your data</li>
                            <li>Correction of inaccurate data</li>
                            <li>Deletion of your account/data</li>
                            <li>Withdrawal of consent (where processing is consent-based)</li>
                            <li>Opt-out of non-essential cookies/analytics</li>
                        </ul>
                    </section>

                    {/* Children's Data */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Children's Data</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            AthleteCult is not intended for children and we do not knowingly collect children's data.
                        </p>
                    </section>

                    {/* International Data Transfers */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">International Data Transfers</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            Your data may be processed in countries where our infrastructure or service providers operate.
                            We take reasonable steps to ensure appropriate safeguards are in place.
                        </p>
                    </section>

                    {/* Changes to this Policy */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Changes to this Policy</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            We may update this Policy. Material changes will be posted on the Platform (and may be
                            communicated via email if appropriate).
                        </p>
                    </section>

                    {/* Contact Us */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">Contact Us</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            For privacy questions or requests:
                            <br />
                            Email: <a href="mailto:hello@athletecult.com" className="font-medium text-primary hover:underline">hello@athletecult.com</a>
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
