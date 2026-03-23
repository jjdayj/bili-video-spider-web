'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface AdminUser {
  username: string
  email?: string
}

interface AdminAuthContextType {
  adminUser: AdminUser | null
  login: (username: string, password: string) => Promise<boolean>
  register: (username: string, password: string, email?: string) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('adminUser')
    if (savedUser) {
      setAdminUser(JSON.parse(savedUser))
    }
    setIsLoading(false)
  }, [])

  const getUsers = () => {
    const usersStr = localStorage.getItem('adminUsers')
    return usersStr ? JSON.parse(usersStr) : {}
  }

  const saveUsers = (users: any) => {
    localStorage.setItem('adminUsers', JSON.stringify(users))
  }

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const users = getUsers()
    if (users[username] && users[username].password === password) {
      const user = { username, email: users[username].email }
      setAdminUser(user)
      localStorage.setItem('adminUser', JSON.stringify(user))
      setIsLoading(false)
      return true
    }
    setIsLoading(false)
    return false
  }

  const register = async (username: string, password: string, email?: string): Promise<boolean> => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const users = getUsers()
    if (users[username]) {
      setIsLoading(false)
      return false
    }
    
    users[username] = { password, email }
    saveUsers(users)
    
    const user = { username, email }
    setAdminUser(user)
    localStorage.setItem('adminUser', JSON.stringify(user))
    setIsLoading(false)
    return true
  }

  const logout = () => {
    setAdminUser(null)
    localStorage.removeItem('adminUser')
  }

  return (
    <AdminAuthContext.Provider value={{ adminUser, login, register, logout, isLoading }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  }
  return context
}
