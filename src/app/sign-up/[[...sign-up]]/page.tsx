import { Suspense } from "react";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ShieldCheck } from "lucide-react";

function SignUpInner() {
  const ready = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
  if (!ready) {
    return (
      <div className="mx-auto my-20 max-w-lg rounded-2xl border border-emerald-400/30 bg-[#0c1218] p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-emerald-400" />
        <h1 className="mt-3 text-xl font-bold text-white">Connect Your Clerk Keys</h1>
        <p className="mt-2 text-sm text-slate-400">
          Add <code className="text-emerald-300">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{" "}
          <code className="text-emerald-300">CLERK_SECRET_KEY</code> to <code>.env.local</code> to activate live sign-up.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }
  return (
    <div className="flex min-h-[75vh] items-center justify-center p-6">
      <SignUp />
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading sign up…</div>}>
      <SignUpInner />
    </Suspense>
  );
}
