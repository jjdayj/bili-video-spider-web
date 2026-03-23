'use client'

import { useState, useEffect } from 'react'
import { getDb, getApp } from '../../lib/cloudbase'

interface VideoData {
  _id: string
  title?: string
  cover?: string
  author?: string
  viewCount?: number
  [key: string]: any
}

interface ImageCache {
  [key: string]: string
}

export default function DataSourcePage() {
  const [data, setData] = useState<VideoData[]>([])
  const [imageCache, setImageCache] = useState<ImageCache>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const getTempImageUrl = async (filePath: string): Promise<string> => {
    try {
      const app = getApp()
      if (!app) return ''

      const result = await app.getTempFileURL({
        fileList: [{
          fileID: `cloud://7465-tencent-cloud-2gka9a6pb69d0000-1411073317/${filePath}`,
          maxAge: 3600
        }]
      })

      if (result.fileList[0]?.code === 'SUCCESS') {
        return result.fileList[0].tempFileURL
      }
      return ''
    } catch {
      return ''
    }
  }

  const loadData = async () => {
    try {
      setError('')
      const db = getDb()
      if (!db) {
        setError('CloudBase 未初始化')
        setLoading(false)
        return
      }

      const result = await db.collection('bili-video-spider-data').limit(50).get()
      
      if (result.data) {
        setData(result.data)
        
        const covers = result.data
          .filter((item: VideoData) => item.cover)
          .map((item: VideoData) => item.cover) as string[]
        
        const newImageCache: ImageCache = {}
        for (const cover of covers) {
          const url = await getTempImageUrl(cover)
          if (url) {
            newImageCache[cover] = url
          }
        }
        setImageCache(newImageCache)
      }
    } catch (err: any) {
      setError(err.message || '加载数据失败')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <p style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>加载中...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#FFFFFF' }}>
            数据源
          </h1>
          <p className="mt-2 opacity-60" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
            共 {data.length} 条数据
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-6 py-3 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
          style={{ backgroundColor: '#E94560', fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}
        >
          {refreshing ? '刷新中...' : '刷新数据'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-900/30 text-red-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
          {error}
        </div>
      )}

      {data.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border border-white/10 border-dashed">
          <p className="text-xl opacity-60" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
            暂无数据
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl overflow-hidden border border-white/10 transition-all hover:border-white/20 hover:scale-[1.02]"
              style={{ backgroundColor: 'rgba(22, 33, 62, 0.5)' }}
            >
              {item.cover && imageCache[item.cover] ? (
                <div className="aspect-video overflow-hidden">
                  <img
                    src={imageCache[item.cover]}
                    alt={item.title || '封面'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              ) : (
                <div className="aspect-video flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                  <span className="text-4xl opacity-30">📷</span>
                </div>
              )}

              <div className="p-4">
                <h3 className="font-semibold mb-2 line-clamp-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                  {item.title || '无标题'}
                </h3>
                
                {item.author && (
                  <p className="text-sm opacity-60 mb-2" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                    作者：{item.author}
                  </p>
                )}
                
                {item.viewCount !== undefined && (
                  <p className="text-sm opacity-60" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                    播放量：{item.viewCount.toLocaleString()}
                  </p>
                )}

                <details className="mt-3">
                  <summary className="cursor-pointer text-sm opacity-60 hover:opacity-100" style={{ fontFamily: 'DM Sans, sans-serif', color: '#FFFFFF' }}>
                    查看详情
                  </summary>
                  <pre className="mt-2 p-3 rounded-lg text-xs overflow-auto max-h-40" style={{ fontFamily: 'DM Mono, monospace', color: '#FFFFFF', backgroundColor: 'rgba(0, 0, 0, 0.3)' }}>
                    {JSON.stringify(item, null, 2)}
                  </pre>
                </details>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
