'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { useToast } from '@/components/ui/use-toast'
import { ArrowLeft, Package, MessageCircle, Heart, Settings, LogOut, Trash2, User as UserIcon } from 'lucide-react'
import Link from 'next/link'

type Box = {
  id: string
  content: string
  emotion_type: string
  view_count: number
  reply_count: number
  created_at: string
}

type Reply = {
  id: string
  content: string
  like_count: number
  created_at: string
  boxes: {
    id: string
    content: string
  }
}

type Like = {
  id: string
  replies: {
    id: string
    content: string
    boxes: {
      id: string
      content: string
    }
  }
  created_at: string
}

export default function ProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [myBoxes, setMyBoxes] = useState<Box[]>([])
  const [myReplies, setMyReplies] = useState<Reply[]>([])
  const [myLikes, setMyLikes] = useState<Like[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileData, setProfileData] = useState({
    username: '',
    school: '',
    grade: '',
    bio: '',
  })

  useEffect(() => {
    checkUser()
    fetchData()
  }, [])

  const checkUser = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }
    setUser(user)
  }

  const fetchData = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // 获取我的盲盒
      const { data: boxesData } = await supabase
        .from('boxes')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })

      setMyBoxes(boxesData || [])

      // 获取我的回复
      const { data: repliesData } = await supabase
        .from('replies')
        .select(`
          *,
          boxes (id, content)
        `)
        .eq('user_id', user.id)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false }) as any

      setMyReplies(repliesData || [])

      // 获取我的点赞
      const { data: likesData } = await supabase
        .from('likes')
        .select(`
          *,
          replies (
            id,
            content,
            boxes (id, content)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }) as any

      setMyLikes(likesData || [])
    } catch (error) {
      console.error('Error fetching profile data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteBox = async (boxId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('boxes')
        .update({ is_deleted: true })
        .eq('id', boxId)

      if (error) throw error

      toast({
        title: "删除成功",
        description: "盲盒已删除",
      })

      fetchData()
    } catch (error: any) {
      toast({
        title: "删除失败",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleDeleteReply = async (replyId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('replies')
        .update({ is_deleted: true })
        .eq('id', replyId)

      if (error) throw error

      toast({
        title: "删除成功",
        description: "回复已删除",
      })

      fetchData()
    } catch (error: any) {
      toast({
        title: "删除失败",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleUnlike = async (replyId: string) => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabase
        .from('likes')
        .delete()
        .eq('reply_id', replyId)
        .eq('user_id', user.id)

      await supabase.rpc('decrement_reply_like_count', { reply_id: replyId })

      toast({
        title: "已取消点赞",
      })

      fetchData()
    } catch (error: any) {
      toast({
        title: "操作失败",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast({
      title: "已退出登录",
      description: "期待再次相遇！",
    })
    router.push('/')
    router.refresh()
  }

  const handleDeleteAccount = async () => {
    try {
      const supabase = createClient()
      const { data: result, error } = await supabase.rpc('delete_user_account')

      if (error) throw error

      if ((result as any)?.success) {
        toast({
          title: "账号已注销",
          description: "您的所有数据已被清除，期待再次相遇",
        })
        router.push('/')
        router.refresh()
      } else {
        throw new Error((result as any)?.message || '注销失败')
      }
    } catch (error: any) {
      toast({
        title: "注销失败",
        description: error.message || "请稍后重试",
        variant: "destructive",
      })
    }
  }

  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // 更新用户元数据
      const { error: authError } = await supabase.auth.updateUser({
        data: { username: profileData.username }
      })
      if (authError) throw authError

      // 更新数据库中的用户信息
      const { error: dbError } = await supabase
        .from('users')
        .update({
          username: profileData.username,
          school: profileData.school,
          grade: profileData.grade,
        })
        .eq('id', user.id)

      if (dbError) throw dbError

      toast({
        title: "更新成功",
        description: "个人信息已更新",
      })

      setEditingProfile(false)
      fetchData()
    } catch (error: any) {
      toast({
        title: "更新失败",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const openEditProfile = async () => {
    try {
      const supabase = createClient()
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      if (!currentUser) return

      // 从 public.users 表读取用户信息
      const { data: profile } = await supabase
        .from('users')
        .select('username, school, grade')
        .eq('id', currentUser.id)
        .single()

      setProfileData({
        username: profile?.username || '',
        school: profile?.school || '',
        grade: profile?.grade || '',
        bio: '',
      })
      setEditingProfile(true)
    } catch (e) {
      setEditingProfile(true)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-pink-100 dark:border-pink-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <h1 className="font-bold">个人中心</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto py-8">
          {/* 用户信息卡片 */}
          <Card className="glass-card mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16 bg-gradient-to-br from-pink-400 to-blue-400">
                  <AvatarFallback className="text-2xl text-white">
                    {user.user_metadata?.username?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-bold">{user.user_metadata?.username}</h2>
                  <p className="text-sm text-muted-foreground">
                    {myBoxes.length} 个盲盒 · {myReplies.length} 条回复 · {myLikes.length} 个点赞
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="boxes" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="boxes">
                <Package className="h-4 w-4 mr-2" />
                我的盲盒
              </TabsTrigger>
              <TabsTrigger value="replies">
                <MessageCircle className="h-4 w-4 mr-2" />
                我的回复
              </TabsTrigger>
              <TabsTrigger value="likes">
                <Heart className="h-4 w-4 mr-2" />
                我的点赞
              </TabsTrigger>
            </TabsList>

            <TabsContent value="boxes" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              ) : myBoxes.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Package className="h-16 w-16 text-pink-300 mb-4" />
                    <p className="text-muted-foreground mb-4">还没有发布过盲盒</p>
                    <Link href="/boxes/new">
                      <Button>发布第一个盲盒</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                myBoxes.map((box) => (
                  <Card key={box.id} className="glass-card">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <p className="text-sm line-clamp-2">{box.content}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>👁 {box.view_count} · 💬 {box.reply_count}</span>
                          <span>{new Date(box.created_at).toLocaleDateString()}</span>
                        </div>
                        <Link href={`/boxes/${box.id}`}>
                          <Button variant="outline" size="sm" className="w-full">
                            查看详情
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="replies" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              ) : myReplies.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <MessageCircle className="h-16 w-16 text-pink-300 mb-4" />
                    <p className="text-muted-foreground">还没有回复过</p>
                  </CardContent>
                </Card>
              ) : (
                myReplies.map((reply) => (
                  <Card key={reply.id} className="glass-card">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <p className="text-sm">{reply.content}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>❤ {reply.like_count} · {new Date(reply.created_at).toLocaleDateString()}</span>
                          <Link href={`/boxes/${reply.boxes.id}`} className="hover:underline">
                            查看原盲盒
                          </Link>
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="w-full">
                              删除回复
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>确认删除？</AlertDialogTitle>
                              <AlertDialogDescription>
                                删除后该回复将无法恢复
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>取消</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteReply(reply.id)}>
                                确认删除
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="likes" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
                </div>
              ) : myLikes.length === 0 ? (
                <Card className="glass-card">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Heart className="h-16 w-16 text-pink-300 mb-4" />
                    <p className="text-muted-foreground">还没有点赞过</p>
                  </CardContent>
                </Card>
              ) : (
                myLikes.map((like) => (
                  <Card key={like.id} className="glass-card">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <p className="text-sm">{like.replies.content}</p>
                        <div className="text-xs text-muted-foreground">
                          <Link href={`/boxes/${like.replies.boxes.id}`} className="hover:underline">
                            查看原盲盒
                          </Link>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnlike(like.replies.id)}
                          className="w-full"
                        >
                          取消点赞
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>

          {/* 编辑个人资料 */}
          <Card className="glass-card mt-6">
            <CardContent className="pt-6">
              {editingProfile ? (
                <form onSubmit={handleEditProfile} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">昵称</Label>
                    <Input
                      id="username"
                      value={profileData.username}
                      onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="school">学校</Label>
                    <Input
                      id="school"
                      value={profileData.school}
                      onChange={(e) => setProfileData({ ...profileData, school: e.target.value })}
                      placeholder="学校名称"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grade">年级</Label>
                    <Input
                      id="grade"
                      value={profileData.grade}
                      onChange={(e) => setProfileData({ ...profileData, grade: e.target.value })}
                      placeholder="例如：大二"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">个人简介</Label>
                    <Textarea
                      id="bio"
                      value={profileData.bio}
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                      placeholder="介绍一下自己..."
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1">保存</Button>
                    <Button type="button" variant="outline" onClick={() => setEditingProfile(false)}>
                      取消
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2">
                  <div
                    onClick={openEditProfile}
                    className="flex items-center justify-between py-2 px-4 hover:bg-secondary rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Settings className="h-5 w-5 text-muted-foreground" />
                      <span>编辑个人资料</span>
                    </div>
                    <span className="text-muted-foreground">→</span>
                  </div>
                  <Separator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <div className="flex items-center justify-between py-2 px-4 hover:bg-secondary rounded-lg cursor-pointer transition-colors">
                        <div className="flex items-center space-x-3">
                          <LogOut className="h-5 w-5 text-muted-foreground" />
                          <span>退出登录</span>
                        </div>
                        <span className="text-muted-foreground">→</span>
                      </div>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认退出登录？</AlertDialogTitle>
                        <AlertDialogDescription>
                          退出登录后需要重新输入账号密码才能访问
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLogout}>确认退出</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <Separator />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <div className="flex items-center justify-between py-2 px-4 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer transition-colors">
                        <div className="flex items-center space-x-3">
                          <Trash2 className="h-5 w-5 text-red-500" />
                          <span className="text-red-500 font-medium">注销账号</span>
                        </div>
                        <span className="text-red-400">→</span>
                      </div>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">⚠️ 确认注销账号？</AlertDialogTitle>
                        <AlertDialogDescription className="space-y-3">
                          <p>此操作不可撤销，将会永久：</p>
                          <ul className="list-disc pl-5 space-y-1 text-sm">
                            <li>删除您的所有盲盒</li>
                            <li>删除您的所有回复</li>
                            <li>清除所有点赞记录</li>
                            <li>永久注销您的账号</li>
                          </ul>
                          <p className="font-semibold text-red-500">请确认后点击"确认注销"</p>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteAccount}
                          className="bg-red-600 hover:bg-red-700 text-white"
                        >
                          确认注销
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-t border-pink-100 dark:border-pink-900/30 z-50 sm:hidden">
        <div className="flex items-center justify-around h-16">
          <Link href="/" className="flex flex-col items-center text-muted-foreground">
            <Package className="h-5 w-5" />
            <span className="text-xs mt-1">首页</span>
          </Link>
          <Link href="/mood-square" className="flex flex-col items-center text-muted-foreground">
            <MessageCircle className="h-5 w-5" />
            <span className="text-xs mt-1">广场</span>
          </Link>
          <Link href="/boxes/new" className="flex flex-col items-center text-muted-foreground">
            <Package className="h-5 w-5" />
            <span className="text-xs mt-1">上传</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center text-primary">
            <UserIcon className="h-5 w-5" />
            <span className="text-xs mt-1">我的</span>
          </Link>
        </div>
      </nav>
    </div>
  )
}
