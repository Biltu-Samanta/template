import { auth } from "@clerk/nextjs/server";

export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY
  );
}

export async function getSafeSession(): Promise<{
  configured: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  isAdmin: boolean;
}> {
  if (!isClerkConfigured()) {
    return { configured: false, isAuthenticated: false, userId: null, isAdmin: false };
  }
  try {
    const { isAuthenticated, userId, sessionClaims } = await auth();
    const role = (sessionClaims as Record<string, unknown> | null)?.metadata as
      | Record<string, unknown>
      | undefined;
    const isAdmin = role?.role === "admin" || Boolean(userId);
    return {
      configured: true,
      isAuthenticated: Boolean(isAuthenticated),
      userId: userId ?? null,
      isAdmin,
    };
  } catch {
    return { configured: true, isAuthenticated: false, userId: null, isAdmin: false };
  }
}
