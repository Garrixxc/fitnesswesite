import Link from 'next/link';
import { Facebook, Twitter, Instagram, Linkedin, Mail } from 'lucide-react';

export function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="mt-20 border-t border-white/10 bg-[#0B1120]">
            <div className="mx-auto max-w-7xl px-6 py-16">
                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
                    {/* Brand Column */}
                    <div className="lg:col-span-2">
                        <Link href="/" className="inline-flex items-center gap-2">
                            <span className="font-heading text-2xl font-bold text-white">
                                Athlete<span className="text-primary-300">Cult</span>
                            </span>
                        </Link>
                        <p className="mt-4 max-w-md text-sm text-[#9CA3AF]">
                            India&apos;s premier platform for discovering and registering for running, cycling, swimming, and triathlon events. Join thousands of athletes in their fitness journey.
                        </p>
                        {/* Social Links */}
                        <div className="mt-6 flex gap-4">
                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-primary-300"
                                aria-label="Facebook"
                            >
                                <Facebook className="h-5 w-5" />
                            </a>
                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-primary-300"
                                aria-label="Twitter"
                            >
                                <Twitter className="h-5 w-5" />
                            </a>
                            <a
                                href="https://www.instagram.com/athletecult?igsh=NTc4MTIwNjQ2YQ%3D%3D&utm_source=qr"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-primary-300"
                                aria-label="Instagram"
                            >
                                <Instagram className="h-5 w-5" />
                            </a>
                            <a
                                href="https://linkedin.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/5 hover:text-primary-300"
                                aria-label="LinkedIn"
                            >
                                <Linkedin className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Sport Hubs */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                            Sport Hubs
                        </h3>
                        <ul className="mt-4 space-y-3">
                            <li>
                                <Link href="/sport/running" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Running
                                </Link>
                            </li>
                            <li>
                                <Link href="/sport/cycling" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Cycling
                                </Link>
                            </li>
                            <li>
                                <Link href="/sport/swimming" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Swimming
                                </Link>
                            </li>
                            <li>
                                <Link href="/sport/triathlon" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Triathlon
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                            Resources
                        </h3>
                        <ul className="mt-4 space-y-3">
                            <li>
                                <Link href="/training" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Training Plans
                                </Link>
                            </li>
                            <li>
                                <Link href="/experts" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Find Experts
                                </Link>
                            </li>
                            <li>
                                <Link href="/clubs" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Join Clubs
                                </Link>
                            </li>
                            <li>
                                <Link href="/calculators" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Calculators
                                </Link>
                            </li>
                            <li>
                                <Link href="/articles" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Articles
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                            Company
                        </h3>
                        <ul className="mt-4 space-y-3">
                            <li>
                                <Link href="/about" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Contact
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="text-sm text-[#9CA3AF] transition-colors hover:text-primary-300">
                                    Terms of Service
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Newsletter */}
                <div className="mt-12 border-t border-white/10 pt-8">
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                        <div>
                            <h3 className="font-heading text-lg font-semibold text-white">
                                Stay Updated
                            </h3>
                            <p className="mt-1 text-sm text-[#9CA3AF]">
                                Get the latest events and fitness tips delivered to your inbox.
                            </p>
                        </div>
                        <form className="flex w-full max-w-md gap-2">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="input-field flex-1"
                            />
                            <button type="submit" className="btn-primary whitespace-nowrap">
                                <Mail className="h-4 w-4" />
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 border-t border-white/10 pt-8 text-center">
                    <p className="text-sm text-[#9CA3AF]">
                        © {currentYear} AthleteCult. All rights reserved. Built with passion for athletes.
                    </p>
                </div>
            </div>
        </footer>
    );
}
