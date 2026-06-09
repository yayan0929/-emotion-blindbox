'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/components/ui/use-toast'
import Link from 'next/link'

export default function LoginPage() {
  const [loginMethod, setLoginMethod] = useState<'password' | 'code'>('password')
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    student_id: '',
    password: '',
    code: '',
  })
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const supabase = createClient()

      // 使用 Supabase Auth 登录
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (authError) throw authError

      if (!authData.user?.email_confirmed_at) {
        toast({
          title: "邮箱未验证",
          description: "请先验证您的邮箱后再登录",
          variant: "destructive",
        })
        return
      }

      // 查询用户信息
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single() as any

      if (userError || !user) {
        toast({
          title: "登录失败",
          description: "用户信息不存在",
          variant: "destructive",
        })
        return
      }

      if (user.is_frozen) {
        toast({
          title: "账号已冻结",
          description: "您的账号已被冻结，请联系管理员",
          variant: "destructive",
        })
        return
      }

      toast({
        title: "登录成功",
        description: "欢迎回来!",
      })

      router.push('/')
      router.refresh()
    } catch (error: any) {
      toast({
        title: "登录失败",
        description: error.message || "请检查邮箱和密码",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSendCode = async () => {
    toast({
      title: "验证码已发送",
      description: "验证码已发送到您的手机，请注意查收",
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center warm-gradient dark:warm-gradient-dark px-4 py-8 relative overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute inset-0 -z-10 opacity-20">
        <div className="absolute top-20 right-20 w-40 h-40 bg-purple-300 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 left-20 w-36 h-36 bg-blue-300 rounded-full blur-3xl animate-float"></div>
      </div>

      <Card className="w-full max-w-md glass-card shadow-2xl border-2 border-pink-100 dark:border-pink-900/30">
        <CardHeader className="space-y-6 pt-8 pb-6">
          <div className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              欢迎回来
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {loginMethod === 'password' ? '用账号密码登录' : '用验证码快捷登录'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                type="email"
                placeholder="请输入邮箱"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                type="password"
                placeholder="请输入密码"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <Label htmlFor="remember" className="text-sm cursor-pointer">
                记住我
              </Label>
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 text-lg py-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]" disabled={loading}>
              {loading ? '登录中...' : '欢迎回来'}
            </Button>

            <div className="text-center space-y-2 text-sm">
              <Link href="/auth/register" className="text-primary hover:underline">
                还没有账号？立即注册
              </Link>
              <div className="text-xs text-muted-foreground">
                <Link href="/auth/forgot-password" className="hover:underline">
                  忘记密码？
                </Link>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
