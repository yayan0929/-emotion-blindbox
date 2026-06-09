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

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    student_id: '',
    username: '',
    password: '',
    confirmPassword: '',
    school: '',
    grade: '',
  })
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    console.log('开始注册...', formData) // 调试日志

    if (!agreeTerms) {
      toast({
        title: "请同意条款",
        description: "请阅读并同意服务条款和隐私政策",
        variant: "destructive",
      })
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "密码不一致",
        description: "两次输入的密码不相同",
        variant: "destructive",
      })
      return
    }

    if (!formData.email) {
      toast({
        title: "请输入邮箱",
        description: "请输入有效的邮箱地址",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      console.log('准备调用 Supabase...')
      const supabase = createClient()

      // 使用 Supabase Auth 注册(需要邮箱验证)
      console.log('注册 Supabase Auth:', formData.email)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            username: formData.username,
            phone: formData.phone || null,
            student_id: formData.student_id || null,
            school: formData.school || null,
            grade: formData.grade || null,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      console.log('Supabase Auth 结果:', authData, authError)
      if (authError) throw authError

      // 数据库触发器会自动在 auth.users 创建后写入 public.users 表
      // 无需手动 INSERT，避免 RLS 策略问题
      toast({
        title: "注册成功",
        description: authData.user?.identities?.length === 0 
          ? "该邮箱已注册，请直接登录"
          : "请查收邮箱验证邮件，验证后即可登录",
      })
      router.push('/auth/login')
      router.refresh()
    } catch (error: any) {
      toast({
        title: "注册失败",
        description: error.message || "请检查您的信息后重试",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center warm-gradient dark:warm-gradient-dark px-4 py-8 relative overflow-hidden">
      {/* 装饰性背景 */}
      <div className="absolute inset-0 -z-10 opacity-20">
        <div className="absolute top-20 left-20 w-40 h-40 bg-pink-300 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-36 h-36 bg-purple-300 rounded-full blur-3xl animate-bounce"></div>
        <div className="absolute top-1/2 left-1/3 w-32 h-32 bg-blue-300 rounded-full blur-3xl animate-float"></div>
      </div>

      <Card className="w-full max-w-md glass-card shadow-2xl border-2 border-pink-100 dark:border-pink-900/30">
        <CardHeader className="space-y-6 pt-8 pb-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="text-6xl animate-bounce">📦</div>
            <div className="text-4xl animate-pulse">✨</div>
          </div>
          <div className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              加入我们
            </CardTitle>
            <CardDescription className="text-base mt-2">
              创建账号，开始你的情绪盲盒之旅
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">
                邮箱 <span className="text-red-500">*</span>
              </Label>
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
              <Label htmlFor="username">
                昵称 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="例如：小太阳123、星星✨"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">
                手机号 <span className="text-muted-foreground">（可选）</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="请输入手机号"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="student_id">
                学号 <span className="text-muted-foreground">（可选）</span>
              </Label>
              <Input
                id="student_id"
                type="text"
                placeholder="请输入学号"
                value={formData.student_id}
                onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="school">学校</Label>
                <Input
                  id="school"
                  type="text"
                  placeholder="学校名称"
                  value={formData.school}
                  onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">年级</Label>
                <Input
                  id="grade"
                  type="text"
                  placeholder="例如：大二"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                密码 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="请输入密码（至少6位）"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                确认密码 <span className="text-red-500">*</span>
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="请再次输入密码"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
              />
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                id="terms"
                checked={agreeTerms}
                onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
              />
              <Label htmlFor="terms" className="text-sm cursor-pointer leading-tight">
                我已阅读并同意服务条款和隐私政策
              </Label>
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 text-lg py-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]" disabled={loading}>
              {loading ? '注册中...' : '开始你的盲盒之旅'}
            </Button>

            <div className="text-center text-sm">
              已有账号？{' '}
              <Link href="/auth/login" className="text-primary hover:underline">
                立即登录
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
