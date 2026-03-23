'use client'

import { useState, useEffect, useRef } from 'react'
import { getAuth, getDb, getApp } from '../lib/cloudbase'

export default function Home() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const verifyFunctionRef = useRef<any>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [dbData, setDbData] = useState<any>(null)
  const [storageUrl, setStorageUrl] = useState<string>('')
  const [message, setMessage] = useState('')
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const checkReady = setInterval(() => {
      if (getAuth()) {
        setIsReady(true)
        clearInterval(checkReady)
        checkAuthState()
      }
    }, 100)
    return () => clearInterval(checkReady)
  }, [])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown(c => c - 1)
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [countdown])

  const checkAuthState = async () => {
    try {
      const auth = getAuth()
      if (!auth) return
      const { data, error } = await auth.getSession()
      if (data.session) {
        const { data: userData } = await auth.getUser()
        setUser(userData.user)
      }
    } catch (error) {
      console.log('No active session')
    }
  }

  const sendCode = async () => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setMessage('请输入有效的手机号')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const auth = getAuth()
      if (!auth) throw new Error('CloudBase 未初始化')
      
      const { data, error } = await auth.signInWithOtp({ phone })
      if (error) {
        setMessage(error.message)
        return
      }
      verifyFunctionRef.current = data.verifyOtp
      setStep('code')
      setCountdown(60)
      setMessage('验证码已发送')
    } catch (error: any) {
      setMessage(error.message || '发送失败')
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async () => {
    if (!code) {
      setMessage('请输入验证码')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      const verifyFunction = verifyFunctionRef.current
      if (!verifyFunction) throw new Error('验证函数未初始化')
      
      const { data, error } = await verifyFunction({ token: code })
      if (error) {
        setMessage(error.message)
        return
      }
      setUser(data.user)
      setStep('phone')
      setPhone('')
      setCode('')
      setMessage('登录成功')
    } catch (error: any) {
      setMessage(error.message || '验证失败')
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    const auth = getAuth()
    if (auth) {
      await auth.signOut()
    }
    setUser(null)
    setDbData(null)
    setStorageUrl('')
    setMessage('已退出登录')
  }

  const testDatabase = async () => {
    try {
      setMessage('正在查询数据库...')
      const db = getDb()
      if (!db) throw new Error('CloudBase 未初始化')
      
      const result = await db.collection('bili-video-spider-data').limit(1).get()
      setDbData(result.data)
      setMessage('数据库查询成功')
    } catch (error: any) {
      setMessage('数据库查询失败: ' + (error.message || '未知错误'))
    }
  }

  const testStorage = async () => {
    try {
      setMessage('正在获取临时链接...')
      const app = getApp()
      if (!app) throw new Error('CloudBase 未初始化')
      
      const result = await app.getTempFileURL({
        fileList: [{
          fileID: 'cloud://7465-tencent-cloud-2gka9a6pb69d0000-1411073317/bili-video-spider-pics/0098eef11ef622a6f0b95a642216c68ecbea3b97.jpg',
          maxAge: 3600
        }]
      })
      if (result.fileList[0].code === 'SUCCESS') {
        setStorageUrl(result.fileList[0].tempFileURL)
        setMessage('临时链接获取成功')
      } else {
        setMessage('获取临时链接失败')
      }
    } catch (error: any) {
      setMessage('获取临时链接失败: ' + (error.message || '未知错误'))
    }
  }

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A2E' }}>
        <p style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>加载中...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: '#1A1A2E' }}>
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-br from-[#16213E] to-transparent opacity-60"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#E94560] to-transparent opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-20 w-64 h-64 bg-gradient-to-bl from-[#0F3460] to-transparent opacity-30 rounded-full blur-2xl"></div>
      </div>

      <div className="relative z-10 grid grid-cols-12 min-h-screen">
        <div className="col-span-5 col-start-1 flex flex-col justify-center pl-20">
          <h1 className="text-6xl font-bold mb-6" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
            欢迎回来
          </h1>
          <p className="text-xl leading-relaxed opacity-80" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
            使用短信验证码快速登录，体验安全便捷的身份认证服务
          </p>
        </div>

        <div className="col-span-6 col-start-7 flex items-center justify-center py-20">
          <div className="w-full max-w-md px-8 py-12 rounded-3xl backdrop-blur-xl" style={{ backgroundColor: 'rgba(22, 33, 62, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            {message && (
              <div className={`mb-6 p-4 rounded-xl text-sm ${message.includes('成功') ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`} style={{ fontFamily: 'DM Sans, sans-serif' }}>
                {message}
              </div>
            )}

            {!user ? (
              <>
                {step === 'phone' ? (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                        手机号
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="请输入手机号"
                        className="w-full px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-[#E94560] transition-colors"
                        style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                      />
                    </div>
                    <button
                      onClick={sendCode}
                      disabled={loading}
                      className="w-full py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                      style={{ backgroundColor: '#E94560', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                    >
                      {loading ? '发送中...' : '发送验证码'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                        验证码
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="请输入验证码"
                          maxLength={6}
                          className="flex-1 px-5 py-4 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:border-[#E94560] transition-colors"
                          style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                        />
                      </div>
                      <p className="mt-2 text-sm opacity-60" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                        {countdown > 0 ? `${countdown}秒后重新发送` : (
                          <button onClick={() => setStep('phone')} className="text-[#E94560] hover:underline">
                            重新发送
                          </button>
                        )}
                      </p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setStep('phone')}
                        className="flex-1 py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                      >
                        返回
                      </button>
                      <button
                        onClick={verifyCode}
                        disabled={loading}
                        className="flex-1 py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                        style={{ backgroundColor: '#E94560', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                      >
                        {loading ? '验证中...' : '登录'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className="text-center py-6">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#E94560' }}>
                    <span className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
                      {user.user_metadata?.nickName?.charAt(0) || user.phone?.slice(-1) || 'U'}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
                    {user.user_metadata?.nickName || '用户'}
                  </h2>
                  <p className="text-sm opacity-60 mt-1" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                    {user.phone || user.email}
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={testDatabase}
                    className="w-full py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{ backgroundColor: '#0F3460', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                  >
                    测试数据库查询
                  </button>

                  <button
                    onClick={testStorage}
                    className="w-full py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{ backgroundColor: '#16213E', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                  >
                    测试云存储临时链接
                  </button>
                </div>

                {dbData && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="font-semibold mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                      数据库查询结果:
                    </h3>
                    <pre className="text-xs overflow-auto max-h-40" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                      {JSON.stringify(dbData, null, 2)}
                    </pre>
                  </div>
                )}

                {storageUrl && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="font-semibold mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                      临时访问链接:
                    </h3>
                    <a href={storageUrl} target="_blank" rel="noopener noreferrer" className="text-sm break-all hover:underline" style={{ color: '#E94560' }}>
                      {storageUrl}
                    </a>
                  </div>
                )}

                <button
                  onClick={signOut}
                  className="w-full py-4 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] border border-white/20"
                  style={{ backgroundColor: 'transparent', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
                >
                  退出登录
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
