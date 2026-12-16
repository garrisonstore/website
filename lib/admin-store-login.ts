import { isAdminEmailClient } from '@/lib/auth-admin'
import {
  isAdminStoreViewLogin,
  normalizeAdminStoreReturnUrl,
  clearAdminStoreViewFlag,
} from '@/lib/admin-store-view'

/**
 * Login redirect resolver.
 * View Store admin case is handled here only — all other flows stay standard.
 */
export function resolveLoginRedirect(
  email: string | null | undefined,
  returnTo: string | null
): string {
  const isAdmin = isAdminEmailClient(email)

  // ── View Store only: admin stays on storefront ──────────────────────────
  if (isAdmin && isAdminStoreViewLogin(returnTo)) {
    return normalizeAdminStoreReturnUrl(returnTo)
  }

  // ── Standard flows (unchanged for customers + normal admin login) ───────
  if (!isAdmin) {
    return returnTo || '/dashboard'
  }

  // ── Admin with explicit returnTo (e.g. from storefront Sign In) ─────────
  // For normal admin logins (not from View Store), we always want to send them
  // to the admin dashboard, regardless of where they clicked "Sign In".
  
  return '/admin'
}

/** Call after redirecting admin into the storefront from login. */
export function onAdminStoreLoginSuccess(): void {
  clearAdminStoreViewFlag()
}
