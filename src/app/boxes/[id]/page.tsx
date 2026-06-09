'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { ArrowLeft, Heart, MessageCircle, Eye, Send, Heart as HeartFilled } from 'lucide-react'
import Navigation from '@/components/Navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type Box = {
  id: string
  content: string
  emotion_type: 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral'
  images: string[] | null
  view_count: number
  reply_count: number
  allow_reply: boolean
  created_at: string
  users: {
    username: string
  }
}

type Reply = {
  id: string
  content: string
  like_count: number
  created_at: string
  users: {
    username: string
  }
  is_liked?: boolean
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

const emotionEmojis = {
  happy: '😊',
  sad: '😢',
  anxious: '😰',
  lost: '😕',
  angry: '😠',
  neutral: '😐',
}

export default function BoxDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()

  const [box, setBox] = useState<Box | null>(null)
  const [replies, setReplies] = useState<Reply[]>([])
  const [loading, setLoading] = useState(true)
  const [replyContent, setReplyContent] = useState('')
  const [submittingReply, setSubmittingReply] = useState(false)

  useEffect(() => {
    fetchBoxData()
  }, [])

  const fetchBoxData = async () => {
    try {
      const supabase = createClient()

      // 获取盲盒详情
      const { data: boxData, error: boxError } = await supabase
        .from('boxes')
        .select(`
          *,
          users (username)
        `)
        .eq('id', params.id as string)
        .single()

      if (boxError) throw boxError
      setBox(boxData)

      // 获取回复列表
      const { data: repliesData, error: repliesError } = await supabase
        .from('replies')
        .select(`
          *,
          users (username)
        `)
        .eq('box_id', params.id as string)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false }) as any

      if (repliesError) throw repliesError

      // 检查当前用户是否点赞过这些回复
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const replyIds = repliesData?.map(r => r.id) || []
        const { data: likes } = await supabase
          .from('likes')
          .select('reply_id')
          .eq('user_id', user.id)
          .in('reply_id', replyIds) as any

        const likedReplyIds = new Set(likes?.map(l => l.reply_id) || [])
        const repliesWithLikes = (repliesData || []).map(reply => ({
          ...reply,
          is_liked: likedReplyIds.has(reply.id),
        }))
        setReplies(repliesWithLikes)
      } else {
        setReplies(repliesData || [])
      }
    } catch (error) {
      console.error('Error fetching box:', error)
      toast({
        title: "加载失败",
        description: "无法加载盲盒数据",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!replyContent.trim()) {
      toast({
        title: "内容不能为空",
        description: "请输入回复内容",
        variant: "destructive",
      })
      return
    }

    setSubmittingReply(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "未登录",
          description: "请先登录",
          variant: "destructive",
        })
        router.push('/auth/login')
        return
      }

      // 创建回复
      const { error } = await supabase
        .from('replies')
        .insert({
          box_id: params.id as string,
          user_id: user.id,
          content: replyContent.trim(),
        })

      if (error) throw error

      // 增加回复计数
      await supabase.rpc('increment_box_reply_count', { box_id: params.id as string })

      toast({
        title: "回复成功",
        description: "你的温暖已送达！",
      })

      setReplyContent('')
      fetchBoxData()
    } catch (error: any) {
      toast({
        title: "回复失败",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setSubmittingReply(false)
    }
  }

  const handleLike = async (replyId: string, isLiked: boolean) => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "未登录",
          description: "请先登录",
          variant: "destructive",
        })
        return
      }

      if (isLiked) {
        // 取消点赞
        const { error: deleteError } = await supabase
          .from('likes')
          .delete()
          .eq('reply_id', replyId)
          .eq('user_id', user.id)

        if (deleteError) {
          console.error('Delete like error:', deleteError)
          toast({
            title: "操作失败",
            description: "取消点赞失败",
            variant: "destructive",
          })
          return
        }

        const { error: rpcError1 } = await supabase.rpc('decrement_reply_like_count', { reply_id: replyId })
        if (rpcError1) {
          console.error('Decrement error:', rpcError1)
        }
      } else {
        // 点赞 - 先检查是否已存在
        const { data: existingLike } = await supabase
          .from('likes')
          .select('id')
          .eq('reply_id', replyId)
          .eq('user_id', user.id)
          .maybeSingle()

        if (existingLike) {
          // 已经点赞过了，直接刷新
          fetchBoxData()
          return
        }

        const { error: insertError } = await supabase
          .from('likes')
          .insert({
            reply_id: replyId,
            user_id: user.id,
          })

        // 忽略 409 冲突错误（可能是重复点击）
        if (insertError && insertError.code !== '23505') {
          console.error('Insert like error:', insertError)
          toast({
            title: "操作失败",
            description: "点赞失败",
            variant: "destructive",
          })
          return
        }

        const { error: rpcError2 } = await supabase.rpc('increment_reply_like_count', { reply_id: replyId })
        if (rpcError2) {
          console.error('Increment error:', rpcError2)
        }
      }

      fetchBoxData()
    } catch (error) {
      console.error('Error toggling like:', error)
      toast({
        title: "操作失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center warm-gradient dark:warm-gradient-dark">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    )
  }

  if (!box) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">盲盒不存在</p>
          <Link href="/">
            <Button>返回首页</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20 warm-gradient dark:warm-gradient-dark">
      <Navigation />

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto py-8">
          <Card className="glass-card mb-8 shadow-xl border-2 border-pink-100 dark:border-pink-900/30">
            <CardContent className="pt-8 pb-8">
              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-4xl animate-bounce">{emotionEmojis[box.emotion_type]}</span>
                    <span className={cn(
                      "px-4 py-2 rounded-full text-sm font-semibold shadow-md",
                      emotionColors[box.emotion_type]
                    )}>
                      {emotionLabels[box.emotion_type]}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground px-3 py-1 bg-muted rounded-full">
                    {new Date(box.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="text-lg sm:text-xl leading-relaxed whitespace-pre-wrap text-foreground">
                  {box.content}
                </p>

                {box.images && box.images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {box.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`图片 ${index + 1}`}
                        className="w-full h-auto rounded-lg shadow-md hover:scale-105 transition-transform cursor-pointer"
                        className="w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {box.view_count}
                    </span>
                    <span className="flex items-center">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {box.reply_count}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {box.users.username}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 回复表单 */}
          {box.allow_reply && (
            <Card className="glass-card mb-6">
              <CardContent className="pt-6">
                <form onSubmit={handleReply} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">送出你的温暖</label>
                    <Textarea
                      placeholder="写一些温暖的话，鼓励TA..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                  <Button type="submit" disabled={submittingReply || !replyContent.trim()}>
                    {submittingReply ? (
                      '发送中...'
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        发送回复
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* 回复列表 */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">
              温暖回复 <span className="text-muted-foreground">({replies.length})</span>
            </h2>

            {replies.length === 0 ? (
              <Card className="glass-card">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MessageCircle className="h-16 w-16 text-pink-300 mb-4" />
                  <p className="text-muted-foreground">
                    还没有回复，快来送出第一个温暖吧！
                  </p>
                </CardContent>
              </Card>
            ) : (
              replies.map((reply) => (
                <Card key={reply.id} className="glass-card">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-blue-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {reply.users.username[0]?.toUpperCase()}
                          </div>
                          <span className="font-medium">{reply.users.username}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(reply.created_at).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed">{reply.content}</p>

                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => handleLike(reply.id, reply.is_liked || false)}
                          className={cn(
                            "flex items-center space-x-1 text-sm transition-colors",
                            reply.is_liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                          )}
                        >
                          {reply.is_liked ? (
                            <HeartFilled className="h-4 w-4" />
                          ) : (
                            <Heart className="h-4 w-4" />
                          )}
                          <span>{reply.like_count}</span>
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
