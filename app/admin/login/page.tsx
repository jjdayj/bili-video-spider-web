'use client'

import { useState, useEffect } from 'react'
import { useAdminAuth } from '../../../contexts/AdminAuthContext'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const { adminUser, login, register, isLoading } = useAdminAuth()
  const router = useRouter()

  useEffect(() => {
    if (adminUser) {
      router.push('/admin')
    }
  }, [adminUser, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    if (!username || !password) {
      setMessage('请填写用户名和密码')
      return
    }

    try {
      let success = false
      if (mode === 'login') {
        success = await login(username, password)
        if (!success) {
          setMessage('用户名或密码错误')
        }
      } else {
        success = await register(username, password, email || undefined)
        if (!success) {
          setMessage('用户名已存在')
        }
      }
      
      if (success) {
        router.push('/admin')
      }
    } catch (error) {
      setMessage('操作失败，请重试')
    }
  }

  if (isLoading) {
    return (
      <div className="relative z-10">
        <p style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>加载中...</p>
      </div>
    )
  }

  return (
    <div className="relative z-10 w-full max-w-md px-8 py-12 rounded-3xl backdrop-blur-xl" style={{ backgroundColor: 'rgba(22, 33, 62, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <h1 className="text-3xl font-bold text-center mb-8" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
          {mode === 'login' ? '管理后台登录' : '管理后台注册'}
        </h1>

        {message && (
          <div className={`mb-6 p-4 rounded-xl text-sm ${message.includes('错误') || message.includes('失败') ? 'bg-red-900/30 text-red-300' : 'bg-green-900/30 text-green-300'}`} style={{ fontFamily: 'DM Sans, sans-serif' }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-[#E94560] transition-colors"
              style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-sm mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                邮箱（可选）
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入邮箱"
                className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-[#E94560] transition-colors"
                style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
              />
            </div>
          )}

          <div>
            <label className="block text-sm mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-[#E94560] transition-colors"
              style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            style={{ backgroundColor: '#E94560', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
          >
            {isLoading ? '处理中...' : (mode === 'login' ? '登录' : '注册')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-sm hover:underline"
            style={{ fontFamily: 'DM Sans, sans-serif', color: '#E94560' }}
          >
            {mode === 'login' ? '还没有账号？立即注册' : '已有账号？立即登录'}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-white/10">
          <a
            href="/"
            className="block text-center text-sm hover:underline"
            style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF', opacity: 0.6 }}
          >
            ← 返回首页
          </a>
        </div>
    </div>
  )
}
