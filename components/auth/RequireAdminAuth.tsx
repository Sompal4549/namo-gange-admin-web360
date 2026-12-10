"use client";

/**
 * Static demo build: the dashboard shell is never gated. Every route renders
 * immediately with the built-in demo admin session — no login redirect, no
 * token check, no loading state.
 */
export default function RequireAdminAuth({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
