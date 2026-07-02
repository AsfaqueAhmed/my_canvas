import Link from 'next/link';
import { auth, signOut } from '@/lib/auth/auth';

export default async function ProjectsPage() {
  const session = await auth();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your projects</h1>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/login' });
          }}
        >
          <button type="submit" className="text-sm underline">
            Log out
          </button>
        </form>
      </div>
      <p className="text-gray-600">
        Signed in as {session?.user?.email}. No projects yet — project creation lands in M6.
      </p>
      <Link href="/projects/demo" className="mt-4 inline-block text-sm underline">
        View static demo scene (M1)
      </Link>
    </main>
  );
}
