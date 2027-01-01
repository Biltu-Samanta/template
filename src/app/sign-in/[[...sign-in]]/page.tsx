import { Suspense } from "react";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { ShieldCheck } from "lucide-react";

function SignInInner() {
  const ready = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
  if (!ready) {
    return (
      <div className="mx-auto my-20 max-w-lg rounded-2xl border border-emerald-400/30 bg-[#0c1218] p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-emerald-400" />
        <h1 className="mt-3 text-xl font-bold text-white">Connect Your Clerk Keys</h1>
        <p className="mt-2 text-sm text-slate-400">
          Clerk SDK is installed and wired (<code className="text-slate-200">src/proxy.ts</code>,{" "}
          <code className="text-slate-200">ClerkProvider</code>, <code className="text-slate-200">SignIn</code>,{" "}
          <code className="text-slate-200">SignUp</code>, <code className="text-slate-200">UserButton</code>).
          Run <code className="text-emerald-300">npx -y clerk@latest init --no-skills</code> or add your free keys to{" "}
          <code className="text-emerald-300">.env.local</code>:
        </p>
        <pre className="mt-4 rounded-xl border border-white/10 bg-[#060a0e] p-3 text-left font-mono text-xs text-emerald-300">
{`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...`}
        </pre>
        <p className="mt-3 text-xs text-slate-400">
          In the meantime, you can explore the entire Marketplace, Drag-and-Drop Builder &amp; Admin Panel right away.
        </p>
        <Link
          href="/builder"
          className="mt-5 inline-block rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300"
        >
          Open Drag Builder →
        </Link>
      </div>
    );
  }
  return (
    <div className="flex min-h-[75vh] items-center justify-center p-6">
      <SignIn />
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading sign in…</div>}>
      <SignInInner />
    </Suspense>
  );
}
