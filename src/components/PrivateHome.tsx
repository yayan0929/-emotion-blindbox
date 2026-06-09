'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Package, Plus, Sparkles, Search, User, LogOut, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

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

export default function PrivateHome() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [featuredBoxes, setFeaturedBoxes] = useState<Box[]>([])
  const [loading, setLoading] = useState(true)
  const [drawing, setDrawing] = useState(false)

  useEffect(() => {
    checkUser()
    fetchFeaturedBoxes()
  }, [])

  const checkUser = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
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

  const handleDrawBox = async () => {
    setDrawing(true)
    try {
      const supabase = createClient()

      // 随机抽取一个未查看过的公共盲盒
      console.log('[DrawBox] 开始查询盲盒列表...')
      const { data, error } = await supabase
        .from('boxes')
        .select(`
          *,
          users (username)
        `)
        .eq('is_public', true)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(100) // 先获取最近的100个,然后随机选择

      if (error) {
        console.error('[DrawBox] 查询盲盒失败:', error)
        throw error
      }

      console.log(`[DrawBox] 查询到 ${data?.length || 0} 个盲盒`)

      if (!data || data.length === 0) {
        toast({
          title: "暂无可抽取的盲盒",
          description: "快来发布你的第一个情绪盲盒吧！",
        })
        return
      }

      // 从结果中随机选择一个
      const randomIndex = Math.floor(Math.random() * data.length)
      const box = data[randomIndex]
      console.log(`[DrawBox] 随机选中盲盒: ${box.id}`)

      // 增加查看次数
      console.log('[DrawBox] 增加查看计数...')
      const { error: rpcError } = await supabase.rpc('increment_box_view_count', { box_id: box.id })
      if (rpcError) {
        console.error('[DrawBox] RPC increment_box_view_count 失败:', rpcError)
        // RPC 失败不阻止跳转，只打印警告
      }

      console.log(`[DrawBox] 跳转到 /boxes/${box.id}`)
      router.push(`/boxes/${box.id}`)
    } catch (error: any) {
      console.error('[DrawBox] 抽取失败:', error)
      toast({
        title: "抽取失败",
        description: error.message || "请稍后重试",
        variant: "destructive",
      })
    } finally {
      setDrawing(false)
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-pink-100 dark:border-pink-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="text-2xl">📦</div>
              <Link href="/">
                <span className="text-xl font-bold bg-gradient-to-r from-pink-500 to-blue-500 bg-clip-text text-transparent cursor-pointer">
                  情绪盲盒交换站
                </span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/boxes/new">
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  上传盲盒
                </Button>
              </Link>
              <Link href="/profile">
                <Avatar className="cursor-pointer">
                  <AvatarFallback>
                    {user?.user_metadata?.username?.[0] || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Draw Box Section */}
          <section className="py-12 text-center">
            <Card className="max-w-2xl mx-auto glass-card">
              <CardContent className="pt-12 pb-12">
                <div className="text-6xl mb-6 animate-float">🎁</div>
                <h2 className="text-3xl font-bold mb-4">抽取一个情绪盲盒</h2>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  随机抽取一个陌生人的情绪盲盒，用你的温暖回应TA
                  <br />
                  每一次抽取，都是一次治愈之旅
                </p>
                <Button
                  size="lg"
                  onClick={handleDrawBox}
                  disabled={drawing}
                  className="bg-gradient-to-r from-pink-500 to-blue-500 hover:from-pink-600 hover:to-blue-600 text-lg px-12 py-6"
                >
                  {drawing ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                      抽取中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      随机抽取
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </section>

          {/* Featured Boxes */}
          {featuredBoxes.length > 0 && (
            <section className="py-12">
              <h2 className="text-3xl font-bold mb-8 flex items-center">
                <Sparkles className="mr-2 h-6 w-6 text-yellow-500" />
                精选盲盒
              </h2>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredBoxes.map((box) => (
                    <Link key={box.id} href={`/boxes/${box.id}`}>
                      <Card className="glass-card hover:shadow-lg transition-shadow cursor-pointer h-full">
                        <CardContent className="pt-6">
                          <div className="space-y-4">
                            <div className="flex items-start justify-between">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-xs font-medium",
                                emotionColors[box.emotion_type]
                              )}>
                                {emotionLabels[box.emotion_type]}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {new Date(box.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm line-clamp-3 leading-relaxed">
                              {box.content}
                            </p>
                            {box.images && box.images.length > 0 && (
                              <div className="flex gap-2">
                                {box.images.slice(0, 3).map((image, index) => (
                                  <img
                                    key={index}
                                    src={image}
                                    alt=""
                                    className="w-16 h-16 object-cover rounded"
                                  />
                                ))}
                              </div>
                            )}
                            <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
                              <div className="flex items-center space-x-4">
                                <span>👁 {box.view_count}</span>
                                <span>💬 {box.reply_count}</span>
                              </div>
                              <span className="text-xs">
                                {box.users.username}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-pink-100 dark:border-pink-900/30 z-50 sm:hidden">
        <div className="flex items-center justify-around h-16">
          <Link href="/" className="flex flex-col items-center text-primary">
            <Package className="h-5 w-5" />
            <span className="text-xs mt-1">首页</span>
          </Link>
          <Link href="/boxes/new" className="flex flex-col items-center text-muted-foreground">
            <Plus className="h-5 w-5" />
            <span className="text-xs mt-1">上传</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center text-muted-foreground">
            <User className="h-5 w-5" />
            <span className="text-xs mt-1">我的</span>
          </Link>
        </div>
      </nav>
    </div>
  )
}
