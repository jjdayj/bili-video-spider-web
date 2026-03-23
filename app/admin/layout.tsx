'use client'

import { useState, useEffect } from 'react'
import { useAdminAuth } from '../../contexts/AdminAuthContext'
import { useRouter, usePathname } from 'next/navigation'
import { AdminAuthProvider } from '../../contexts/AdminAuthContext'

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { adminUser, logout, isLoading } = useAdminAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    if (!isLoading && !adminUser) {
      router.push('/admin/login')
    }
  }, [adminUser, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A2E' }}>
        <p style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>加载中...</p>
      </div>
    )
  }

  if (!adminUser) {
    return null
  }

  const handleLogout = () => {
    logout()
    router.push('/admin/login')
  }

  const menuItems = [
    { name: '数据源', path: '/admin', icon: '📊' }
  ]

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <aside 
        className={`h-screen bg-[#16213E] border-r border-white/10 transition-all duration-300 flex flex-col ${sidebarCollapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="p-6 border-b border-white/10">
          <h1 style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }} className="text-xl font-bold">
            {sidebarCollapsed ? '📋' : '管理后台'}
          </h1>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    pathname === item.path 
                      ? 'bg-[#E94560] text-white' 
                      : 'hover:bg-white/10'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {!sidebarCollapsed && (
                    <span style={{ fontFamily: 'DM Sans, sans-serif' }}>{item.name}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 mb-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E94560' }}>
              <span className="font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
                {adminUser.username.charAt(0).toUpperCase()}
              </span>
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                  {adminUser.username}
                </p>
                {adminUser.email && (
                  <p className="text-xs opacity-60 truncate" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                    {adminUser.email}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="flex-1 p-3 rounded-xl hover:bg-white/10 transition-all"
              style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
            >
              {sidebarCollapsed ? '→' : '←'}
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 p-3 rounded-xl hover:bg-red-900/30 transition-all"
              style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
            >
              {sidebarCollapsed ? '🚪' : '退出'}
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminAuthProvider>
  )
}
