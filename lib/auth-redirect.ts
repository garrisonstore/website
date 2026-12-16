import { resolveLoginRedirect } from '@/lib/admin-store-login'

/** @deprecated Use resolveLoginRedirect from lib/admin-store-login.ts */
export function getLoginDestination(
  email: string | null | undefined,
  returnTo: string | null
): string {
  return resolveLoginRedirect(email, returnTo)
}
