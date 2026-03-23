'use client'

import { AdminAuthProvider } from '../../../contexts/AdminAuthContext'

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A2E' }}>
        {children}
      </div>
    </AdminAuthProvider>
  )
}
