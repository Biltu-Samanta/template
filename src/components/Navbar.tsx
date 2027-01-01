import Link from "next/link";
import { Suspense } from "react";
import { Layers, LayoutDashboard, Sparkles, Store, Wand2, ShieldCheck } from "lucide-react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

export function Navbar({ clerkReady }: { clerkReady: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070b0f]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#041410] shadow-lg shadow-emerald-500/20">
            <Layers className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
              GitSkin <span className="text-emerald-400">Studio</span>
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Builder · Marketplace
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/[0.07] hover:text-white transition"
          >
            <Store className="h-3.5 w-3.5 text-emerald-400" />
            Marketplace
          </Link>
          <Link
            href="/builder"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/[0.07] hover:text-white transition"
          >
            <Wand2 className="h-3.5 w-3.5 text-cyan-400" />
            Drag Builder
          </Link>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/[0.07] hover:text-white transition"
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-indigo-400" />
            Admin Panel
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/builder"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/30 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Skin
          </Link>

          {clerkReady ? (
            <Suspense fallback={<div className="h-8 w-20 animate-pulse rounded-lg bg-white/10" />}>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-white/30 hover:text-white transition cursor-pointer">
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 transition cursor-pointer">
                    Get started
                  </button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </Suspense>
          ) : (
            <Link
              href="/sign-in"
              title="Clerk keys ready to link via .env.local or clerk init"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Clerk Setup
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
