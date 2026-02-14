import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Terms of Service | AthleteCult',
    description: 'Terms and conditions for using the AthleteCult platform.',
};

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
                <h1 className="mb-4 text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
                    Terms of Service
                </h1>
                <p className="mb-8 text-sm text-charcoal/60">
                    Last Updated: February 13, 2026
                </p>

                <div className="prose prose-charcoal max-w-none">
                    {/* Introduction */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">1. Introduction</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            Welcome to AthleteCult ("Platform", "we", "us", "our"). These Terms of Service ("Terms")
                            govern your access to and use of the AthleteCult website and services.
                        </p>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            By accessing or using the Platform, you agree to be bound by these Terms. If you do not
                            agree to these Terms, please do not use the Platform.
                        </p>
                    </section>

                    {/* Eligibility */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">2. Eligibility</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            You must be at least 18 years old to use the Platform. By using the Platform, you represent
                            and warrant that you meet this age requirement.
                        </p>
                    </section>

                    {/* Account Registration */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">3. Account Registration</h2>
                        <p className="mb-4 rounded-lg bg-primary/10 p-4 font-medium text-charcoal">
                            Login is mandatory to use the Platform.
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>You must provide accurate and complete information when creating an account</li>
                            <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                            <li>You are responsible for all activities that occur under your account</li>
                            <li>You must notify us immediately of any unauthorized use of your account</li>
                        </ul>
                    </section>

                    {/* Use of the Platform */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">4. Use of the Platform</h2>
                        <h3 className="mb-3 text-xl font-semibold text-charcoal">4.1 Permitted Use</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            You may use the Platform to:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Discover and browse sports events</li>
                            <li>Access training content and resources</li>
                            <li>Connect with clubs and experts</li>
                            <li>Use calculators and tools</li>
                        </ul>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">4.2 Prohibited Use</h3>
                        <p className="mb-2 leading-relaxed text-charcoal/80">You agree NOT to:</p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Violate any applicable laws or regulations</li>
                            <li>Infringe on intellectual property rights</li>
                            <li>Upload malicious code, viruses, or harmful content</li>
                            <li>Attempt to gain unauthorized access to the Platform or other users' accounts</li>
                            <li>Use automated tools (bots, scrapers) without permission</li>
                            <li>Harass, abuse, or harm other users</li>
                            <li>Impersonate any person or entity</li>
                            <li>Use the Platform for commercial purposes without authorization</li>
                        </ul>
                    </section>

                    {/* Event Registration & Third-Party Services */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">5. Event Registration & Organizers</h2>
                        <h3 className="mb-3 text-xl font-semibold text-charcoal">5.1 Participant Information</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            When you register for an event, AthleteCult may provide the event organizer with your
                            participant data (name, contact info, emergency info) to facilitate the event.
                        </p>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">5.2 Responsibilities of Event Organizers</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            Organizers who receive participant data from AthleteCult agree to:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Use participants' personal data ONLY for the purpose of the specific event.</li>
                            <li>Maintain strict confidentiality and industry-standard security measures for all data received.</li>
                            <li>Comply with all applicable data protection laws and regulations.</li>
                            <li>Not sell, rent, or share participant data with any third parties without explicit user consent.</li>
                        </ul>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">5.3 AthleteCult Disclaimer</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            AthleteCult:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Does not guarantee event availability, accuracy, or quality.</li>
                            <li>Is not responsible for the organizer's conduct, safety measures, or data handling.</li>
                            <li>Is not liable for any disputes or injuries arising from event participation.</li>
                        </ul>
                        <p className="leading-relaxed text-charcoal/80">
                            Please review the organizer's terms and policies before registering or making payments.
                        </p>
                    </section>

                    {/* Content */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">6. Content</h2>
                        <h3 className="mb-3 text-xl font-semibold text-charcoal">6.1 Our Content</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            All content on the Platform (text, images, logos, training plans, etc.) is owned by
                            AthleteCult or licensed to us. You may not copy, modify, distribute, or create derivative
                            works without permission.
                        </p>

                        <h3 className="mb-3 text-xl font-semibold text-charcoal">6.2 User Content</h3>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            If you submit content (e.g., profile information, messages), you grant us a license to use,
                            display, and distribute that content as necessary to operate the Platform.
                        </p>
                    </section>

                    {/* Disclaimers */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">7. Disclaimers</h2>
                        <p className="mb-4 rounded-lg bg-yellow-50 p-4 font-medium text-charcoal">
                            THE PLATFORM IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND.
                        </p>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            We do not guarantee that:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>The Platform will be uninterrupted, secure, or error-free</li>
                            <li>Event information is accurate or up-to-date</li>
                            <li>Training content is suitable for your fitness level or goals</li>
                            <li>Third-party links or services will meet your expectations</li>
                        </ul>
                        <p className="leading-relaxed text-charcoal/80">
                            Always consult with a healthcare professional before starting any training program.
                        </p>
                    </section>

                    {/* Limitation of Liability */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">8. Limitation of Liability</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            To the maximum extent permitted by law, AthleteCult shall not be liable for:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Indirect, incidental, or consequential damages</li>
                            <li>Loss of profits, data, or goodwill</li>
                            <li>Injuries or damages resulting from training programs or events</li>
                            <li>Actions or omissions of third-party event organizers</li>
                        </ul>
                    </section>

                    {/* Termination */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">9. Termination</h2>
                        <p className="mb-4 leading-relaxed text-charcoal/80">
                            We may suspend or terminate your account at any time for:
                        </p>
                        <ul className="mb-4 ml-6 list-disc space-y-2 text-charcoal/80">
                            <li>Violation of these Terms</li>
                            <li>Fraudulent or illegal activity</li>
                            <li>Abuse of the Platform or other users</li>
                        </ul>
                        <p className="leading-relaxed text-charcoal/80">
                            You may delete your account at any time by contacting us.
                        </p>
                    </section>

                    {/* Changes to Terms */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">10. Changes to Terms</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            We may update these Terms from time to time. Material changes will be posted on the Platform.
                            Continued use of the Platform after changes constitutes acceptance of the updated Terms.
                        </p>
                    </section>

                    {/* Governing Law */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">11. Governing Law</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            These Terms shall be governed by and construed in accordance with the laws of India, without
                            regard to conflict of law principles.
                        </p>
                    </section>

                    {/* Contact */}
                    <section className="mb-12">
                        <h2 className="mb-4 text-2xl font-bold text-charcoal">12. Contact Us</h2>
                        <p className="leading-relaxed text-charcoal/80">
                            For questions about these Terms:
                            <br />
                            Email: <a href="mailto:hello@athletecult.com" className="font-medium text-primary hover:underline">hello@athletecult.com</a>
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
