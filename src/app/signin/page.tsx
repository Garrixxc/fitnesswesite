import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import SignInClient from './SignInClient';

export const dynamic = 'force-dynamic';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  // Server-side auth check - same as Navbar uses
  const session = await auth();

  // If user is already logged in, redirect them
  if (session?.user) {
    const callbackUrl = searchParams.callbackUrl || '/';
    redirect(callbackUrl);
  }

  // User is not logged in, show sign-in form
  return <SignInClient callbackUrl={searchParams.callbackUrl || '/'} />;
}
