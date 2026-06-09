'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Heart, Eye, MessageCircle, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

type Box = {
  id: string
  content: string
  emotion_type: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
  view_count: number
  reply_count: number
  created_at: string
  users: {
    username: string
  }
}

const emotionLabels = {
  happy: '开心',
  sad: '难过',
  anxious: '焦虑',
  lost: '迷茫',
  angry: '生气',
  neutral: '平静',
}

const emotionColors = {
  happy: 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800',
  sad: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  anxious: 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
  lost: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800',
  angry: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
  neutral: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-800',
}

const rotationClasses = [
  'rotate-[-2deg]',
  'rotate-[1deg]',
  'rotate-[-1deg]',
  'rotate-[2deg]',
  'rotate-[-3deg]',
  'rotate-[1.5deg]',
  'rotate-[-2.5deg]',
  'rotate-[0.5deg]',
]

const getRandomRotation = () => rotationClasses[Math.floor(Math.random() * rotationClasses.length)]

const randomColors = [
  'bg-pink-100 dark:bg-pink-900/30',
  'bg-yellow-100 dark:bg-yellow-900/30',
  'bg-blue-100 dark:bg-blue-900/30',
  'bg-green-100 dark:bg-green-900/30',
  'bg-purple-100 dark:bg-purple-900/30',
  'bg-orange-100 dark:bg-orange-900/30',
  'bg-cyan-100 dark:bg-cyan-900/30',
  'bg-rose-100 dark:bg-rose-900/30',
]

const getRandomColor = () => randomColors[Math.floor(Math.random() * randomColors.length)]

export default function MoodSquarePage() {
  const [boxes, setBoxes] = useState<Box[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'>('all')

  useEffect(() => {
    fetchBoxes()
  }, [])

  useEffect(() => {
    if (filter !== 'all') {
      filterBoxes()
    } else {
      fetchBoxes()
    }
  }, [filter])

  const fetchBoxes = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('boxes')
        .select(`
          *,
          users (username)
        `)
        .eq('is_public', true)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(50) as any

      if (error) throw error
      setBoxes(data || [])
    } catch (error) {
      console.error('Error fetching boxes:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterBoxes = () => {
    // 实际应该从数据库过滤，这里简化处理
    const supabase = createClient()
    supabase
      .from('boxes')
      .select(`
        *,
        users (username)
      `)
      .eq('is_public', true)
      .eq('is_deleted', false)
      .eq('emotion_type', filter)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (!error && data) {
          setBoxes(data)
        }
      })
  }

  return (
    <div className="min-h-screen warm-gradient dark:warm-gradient-dark pb-20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-pink-200 dark:border-pink-900/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="text-2xl animate-bounce">📦</div>
              <Link href="/">
                <span className="text-xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition-opacity cursor-pointer">
                  首页
                </span>
              </Link>
              <span className="text-gray-300 dark:text-gray-700">|</span>
              <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                心情广场
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Link href="/profile">
                <button className="px-4 py-2 rounded-full text-sm font-medium bg-pink-500 hover:bg-pink-600 text-white transition-colors">
                  我的
                </button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 px-4 sm:px-6 lg:px-8">
        {/* Filter Buttons */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setFilter('all')}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all',
                filter === 'all'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                  : 'bg-white/80 dark:bg-gray-900/80 hover:bg-pink-100 dark:hover:bg-pink-900/20 text-muted-foreground'
              )}
            >
              全部
            </button>
            {Object.entries(emotionLabels).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium transition-all',
                  filter === key
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg'
                    : 'bg-white/80 dark:bg-gray-900/80 hover:bg-pink-100 dark:hover:bg-pink-900/20 text-muted-foreground'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mood Square */}
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-pink-500"></div>
            </div>
          ) : boxes.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="flex flex-col items-center justify-center py-20">
                <Sparkles className="h-16 w-16 text-pink-300 mb-4" />
                <p className="text-lg text-muted-foreground mb-4">还没有心情便利贴</p>
                <Link href="/boxes/new">
                  <button className="px-8 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                    发布第一张便利贴
                  </button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {boxes.map((box, index) => (
                <Link
                  key={box.id}
                  href={`/boxes/${box.id}`}
                  className={cn(
                    'relative p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 hover:rotate-0 cursor-pointer',
                    getRandomColor(),
                    getRandomRotation()
                  )}
                  style={{
                    boxShadow: '4px 4px 8px rgba(0, 0, 0, 0.15), -2px -2px 4px rgba(0, 0, 0, 0.05)',
                  }}
                >
                  {/* Pin effect */}
                  <div className="absolute -top-2 -left-2 w-3 h-3 rounded-full bg-red-400 dark:bg-red-500 shadow-md"></div>

                  {/* Content */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{emotionLabels[box.emotion_type]}</span>
                      <span className="text-xs text-muted-foreground px-2 py-1 bg-white/60 dark:bg-black/20 rounded-full">
                        {new Date(box.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm line-clamp-4 leading-relaxed font-medium">
                      {box.content}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-black/10 dark:border-white/10">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Eye className="h-3 w-3 mr-1" />
                          {box.view_count}
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          {box.reply_count}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Heart className="h-3 w-3" />
                        <span className="font-medium text-pink-600 dark:text-pink-400">
                          {box.users.username}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
