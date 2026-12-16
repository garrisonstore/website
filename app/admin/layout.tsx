import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { isAdminEmail } from '@/lib/auth-admin'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || !isAdminEmail(user.email)) {
    redirect('/')
  }

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-x-hidden">
      <AdminSidebar />
      <main className="flex-1 min-w-0 lg:ml-64 overflow-x-hidden">
        {/* Top Spacer for Mobile Toggle */}
        <div className="lg:hidden h-16 bg-white border-b border-gray-200"></div>
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
