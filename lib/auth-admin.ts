export function getAdminEmail(): string | undefined {
  return process.env.ADMIN_EMAIL || process.env.NEXT_PUBLIC_ADMIN_EMAIL
}

export function isAdminEmail(email?: string | null): boolean {
  const admin = getAdminEmail()
  if (!admin || !email) return false
  return email.toLowerCase() === admin.toLowerCase()
}

/** Client components — only NEXT_PUBLIC_ADMIN_EMAIL is available in the browser. */
export function isAdminEmailClient(email?: string | null): boolean {
  const admin = process.env.NEXT_PUBLIC_ADMIN_EMAIL
  if (!admin || !email) return false
  return email.toLowerCase() === admin.toLowerCase()
}
