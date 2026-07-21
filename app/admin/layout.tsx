import type { Metadata } from 'next'
import AdminSidebar from '../components/AdminSidebar'

export const metadata: Metadata = {
  title: 'Admin — colli_Luxury',
  description: 'Admin dashboard for colli_Luxury sneaker store',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">{children}</div>
    </div>
  )
}
