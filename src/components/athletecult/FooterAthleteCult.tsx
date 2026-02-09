import Link from 'next/link';
import { Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export function FooterAthleteCult() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-charcoal/10 bg-light-grey">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <Link href="/" className="font-semibold tracking-tight text-charcoal">
            Athlete<span className="font-handwriting text-xl">Cult</span>
          </Link>
          <div className="flex gap-6">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-charcoal/60 transition-colors hover:text-charcoal"
              aria-label="Facebook"
            >
              <Facebook className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-charcoal/60 transition-colors hover:text-charcoal"
              aria-label="Twitter"
            >
              <Twitter className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com/athletecult?igsh=NTc4MTIwNjQ2YQ%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-charcoal/60 transition-colors hover:text-charcoal"
              aria-label="Instagram"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-charcoal/60 transition-colors hover:text-charcoal"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-5 w-5" />
            </a>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-charcoal/60">
          <Link href="/about" className="hover:text-charcoal">About</Link>
          <Link href="/contact" className="hover:text-charcoal">Contact</Link>
          <Link href="/events" className="hover:text-charcoal">Events</Link>
          <Link href="/clubs" className="hover:text-charcoal">Clubs</Link>
          <Link href="/experts" className="hover:text-charcoal">Experts</Link>
          <Link href="/calculators" className="hover:text-charcoal">Calculators</Link>
          <Link href="/privacy" className="hover:text-charcoal">Privacy</Link>
          <Link href="/terms" className="hover:text-charcoal">Terms</Link>
        </div>
        <p className="mt-6 text-center text-sm text-charcoal/50">
          © {year} AthleteCult. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
