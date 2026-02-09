'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { Trophy } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const { data: session, status } = useSession();

  // Redirect authenticated users to their destination
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      router.replace(callbackUrl);
    }
  }, [status, session, router, callbackUrl]);

  const handleGoogleSignIn = () => {
    signIn('google', { callbackUrl });
  };

  // Show loading state while checking session
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warm-beige/30 flex items-center justify-center">
        <div className="text-charcoal/60">Loading...</div>
      </div>
    );
  }

  // If authenticated, show redirecting message (useEffect will handle redirect)
  if (status === 'authenticated') {
    return (
      <div className="min-h-screen bg-warm-beige/30 flex items-center justify-center">
        <div className="text-charcoal/60">Redirecting...</div>
      </div>
    );
  }

  // Determine context-aware message based on callback URL
  const getContextMessage = () => {
    if (callbackUrl.startsWith('/training')) {
      return 'Sign in to access training plans and start your journey';
    }
    if (callbackUrl.startsWith('/calculators')) {
      return 'Sign in to use our fitness calculators and tools';
    }
    if (callbackUrl.startsWith('/profile')) {
      return 'Sign in to view and manage your profile';
    }
    return 'Sign in to continue your journey with AthleteCult';
  };

  return (
    <div className="min-h-screen bg-warm-beige/30 text-charcoal flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-white shadow-xl ring-1 ring-charcoal/5">
            <Trophy className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-charcoal md:text-5xl">
            Welcome <span className="font-handwriting text-5xl md:text-6xl text-primary">Back</span>
          </h1>
          <p className="mt-4 text-charcoal/60">{getContextMessage()}</p>
        </div>

        <div className="rounded-4xl border border-charcoal/10 bg-white p-8 shadow-2xl shadow-charcoal/5 backdrop-blur-xl">
          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 py-4 px-4 rounded-full border border-charcoal/10 bg-white text-charcoal font-semibold hover:bg-light-grey transition-all shadow-sm active:scale-[0.98]"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="mt-8 text-center text-[11px] uppercase tracking-widest text-charcoal/40">
            Secure Authentication
          </p>
          <p className="mt-2 text-center text-xs text-charcoal/50">
            By signing in, you agree to our Terms and Privacy Policy
          </p>
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-sm font-medium text-charcoal/60 hover:text-charcoal transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
