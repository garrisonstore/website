/**
 * View Store — admin-only storefront context.
 * Kept separate so normal login / admin dashboard flows are not affected.
 */

export const ADMIN_STORE_VIEW_PARAM = 'admin_view'
export const ADMIN_STORE_VIEW_FLAG = 'garrison_admin_store_view'
export const ADMIN_STORE_DEFAULT_URL = '/?admin_view=1'

/** Call from Admin sidebar before opening the storefront tab. */
export function markAdminStoreViewOpened(): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(ADMIN_STORE_VIEW_FLAG, '1')
  document.cookie = `${ADMIN_STORE_VIEW_FLAG}=1; path=/; max-age=3600; SameSite=Lax`
}

export function clearAdminStoreViewFlag(): void {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(ADMIN_STORE_VIEW_FLAG)
  document.cookie = `${ADMIN_STORE_VIEW_FLAG}=; path=/; max-age=0; SameSite=Lax`
}

/**
 * True when login should send admin to the storefront instead of /admin.
 * Only uses returnTo URL — never stale cookies (avoids mixing with normal admin login).
 */
export function isAdminStoreViewLogin(returnTo: string | null): boolean {
  return !!returnTo?.includes(`${ADMIN_STORE_VIEW_PARAM}=1`)
}

/** True when the current storefront page is an admin View Store tab. */
export function isAdminStoreViewPage(search: string): boolean {
  return new URLSearchParams(search).get(ADMIN_STORE_VIEW_PARAM) === '1'
}

export function normalizeAdminStoreReturnUrl(returnTo: string | null): string {
  if (!returnTo) return '/'
  
  // Strip the admin_view parameter from the return URL to provide a clean URL
  try {
    // We assume returnTo is a relative path like "/?admin_view=1" or "/checkout?admin_view=1"
    const url = new URL(returnTo, 'http://localhost')
    url.searchParams.delete(ADMIN_STORE_VIEW_PARAM)
    return url.pathname + url.search
  } catch {
    return '/'
  }
}
