'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Package, Sparkles, Heart, MessageCircle, Eye } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import Navigation from '@/components/Navigation'

type Box = {
  id: string
  content: string
  emotion_type: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
  images: string[] | null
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
  happy: 'emotion-badge-happy',
  sad: 'emotion-badge-sad',
  anxious: 'emotion-badge-anxious',
  lost: 'emotion-badge-lost',
  angry: 'emotion-badge-angry',
  neutral: 'emotion-badge-neutral',
}

export default function PublicHome() {
  const [featuredBoxes, setFeaturedBoxes] = useState<Box[]>([])
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()
    if (isAuthenticated) {
      fetchFeaturedBoxes()
    }
  }, [isAuthenticated])

  const checkAuth = async () => {
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      const authStatus = !!session
      setIsAuthenticated(authStatus)

      if (authStatus) {
        fetchFeaturedBoxes()
      } else {
        setLoading(false)
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      setLoading(false)
    }
  }

  const fetchFeaturedBoxes = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('boxes')
        .select(`
          *,
          users (username)
        `)
        .eq('is_public', true)
        .eq('is_featured', true)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(6)

      if (error) throw error
      setFeaturedBoxes(data || [])
    } catch (error) {
      console.error('Error fetching featured boxes:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navigation />

      <main className="pt-20 pb-12">
        {/* Hero Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
          <div className="max-w-4xl mx-auto space-y-8 relative z-10">
            <div className="flex justify-center items-center gap-4 text-7xl mb-6 animate-float">
              <span>📦</span>
              <span className="animate-pulse">✨</span>
              <span>💝</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent leading-tight mb-4">
              你的情绪，值得被看见
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              匿名分享你的情绪，收获陌生人的温暖回复
              <br />
              在这个安全的空间里，你从来都不是一个人
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Link href="/auth/register">
                <Button size="lg" className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 text-lg px-10 py-6 shadow-xl hover:shadow-2xl transition-all transform hover:scale-105">
                  <Sparkles className="mr-2 h-5 w-5" />
                  开始你的盲盒之旅
                </Button>
              </Link>
            </div>
            <div className="flex justify-center gap-8 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                <span>100% 匿名</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <span>安全可靠</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>温暖互助</span>
              </div>
            </div>
          </div>
          {/* 装饰性背景 */}
          <div className="absolute inset-0 -z-10 opacity-30">
            <div className="absolute top-20 left-10 w-32 h-32 bg-pink-300 rounded-full blur-3xl"></div>
            <div className="absolute top-40 right-10 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-blue-300 rounded-full blur-3xl"></div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white/50 to-transparent dark:from-gray-900/50 dark:to-transparent">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              为什么选择我们
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="glass-card text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-pink-200 dark:hover:border-pink-800">
                <CardContent className="pt-8 pb-8">
                  <div className="text-5xl mb-6 animate-pulse">🎭</div>
                  <h3 className="text-xl font-bold mb-4 text-pink-600 dark:text-pink-400">匿名安全</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    完全匿名，无需实名，保护你的隐私
                  </p>
                  <div className="mt-4 flex justify-center">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Heart className="h-3 w-3 fill-pink-500 text-pink-500" />
                      <Heart className="h-3 w-3 fill-pink-500 text-pink-500" />
                      <Heart className="h-3 w-3 fill-pink-500 text-pink-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-purple-200 dark:hover:border-purple-800">
                <CardContent className="pt-8 pb-8">
                  <div className="text-5xl mb-6 animate-bounce">🎁</div>
                  <h3 className="text-xl font-bold mb-4 text-purple-600 dark:text-purple-400">盲盒互动</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    随机抽取他人的情绪盲盒，送出温暖
                  </p>
                  <div className="mt-4 flex justify-center">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Sparkles className="h-3 w-3 text-purple-500" />
                      <Sparkles className="h-3 w-3 text-purple-500" />
                      <Sparkles className="h-3 w-3 text-purple-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="glass-card text-center hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-blue-200 dark:hover:border-blue-800">
                <CardContent className="pt-8 pb-8">
                  <div className="text-5xl mb-6 animate-spin-slow">💝</div>
                  <h3 className="text-xl font-bold mb-4 text-blue-600 dark:text-blue-400">温暖互助</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    收获治愈回复，点赞传递正能量
                  </p>
                  <div className="mt-4 flex justify-center">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Package className="h-3 w-3 text-blue-500" />
                      <Package className="h-3 w-3 text-blue-500" />
                      <Package className="h-3 w-3 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Featured Boxes - 仅登录用户可见 */}
        {isAuthenticated && featuredBoxes.length > 0 && (
          <section className="py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-3xl font-bold flex items-center bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                  <Sparkles className="mr-3 h-7 w-7 text-yellow-500" />
                  精选盲盒
                </h2>
                <Link href="/">
                  <Button variant="outline" className="border-2 hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:border-pink-500 transition-all">
                    查看更多
                  </Button>
                </Link>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredBoxes.map((box) => (
                    <Card key={box.id} className="glass-card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-transparent hover:border-pink-200 dark:hover:border-pink-800 group">
                      <CardContent className="pt-6 pb-6">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-2">
                              <span className={cn(
                                "px-4 py-2 rounded-full text-xs font-semibold shadow-sm",
                                emotionColors[box.emotion_type]
                              )}>
                                {emotionLabels[box.emotion_type]}
                              </span>
                            </div>
                            <span className="text-sm text-muted-foreground px-2 py-1 bg-muted rounded-full">
                              {new Date(box.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm line-clamp-4 leading-relaxed text-foreground">
                            {box.content}
                          </p>
                          {box.images && box.images.length > 0 && (
                            <div className="flex gap-2 justify-center">
                              {box.images.slice(0, 3).map((image, index) => (
                                <img
                                  key={index}
                                  src={image}
                                  alt=""
                                  className="w-16 h-16 object-cover rounded-lg shadow-sm hover:scale-110 transition-transform cursor-pointer"
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex items-center justify-between text-sm text-muted-foreground pt-4 border-t">
                            <div className="flex items-center space-x-6">
                              <span className="flex items-center hover:text-pink-600 transition-colors cursor-pointer">
                                <Eye className="h-4 w-4 mr-1" />
                                {box.view_count}
                              </span>
                              <span className="flex items-center hover:text-purple-600 transition-colors cursor-pointer">
                                <MessageCircle className="h-4 w-4 mr-1" />
                                {box.reply_count}
                              </span>
                            </div>
                            <span className="text-xs font-medium px-3 py-1 bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900/20 dark:to-purple-900/20 rounded-full">
                              {box.users.username}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-gray-900 dark:to-purple-900/30 border-t border-pink-200 dark:border-pink-900/30 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-6">
              <div className="text-3xl animate-bounce">📦</div>
              <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                情绪盲盒交换站
              </span>
            </div>
            <p className="text-lg text-muted-foreground mb-6">
              你的情绪，值得被看见
            </p>
            <div className="flex flex-wrap justify-center gap-6 mb-8 text-sm">
              <Link href="#" className="hover:text-pink-600 transition-colors font-medium">关于我们</Link>
              <Link href="#" className="hover:text-pink-600 transition-colors font-medium">使用条款</Link>
              <Link href="#" className="hover:text-pink-600 transition-colors font-medium">隐私政策</Link>
              <Link href="#" className="hover:text-pink-600 transition-colors font-medium">帮助中心</Link>
            </div>
            <p className="text-xs text-muted-foreground opacity-60">
              © 2024 情绪盲盒交换站. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
