'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/components/ui/use-toast'
import { ArrowLeft, BookOpen } from 'lucide-react'
import Link from 'next/link'

export default function NewCardSetPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_public: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      toast({
        title: "标题不能为空",
        description: "请输入卡片集标题",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()

      // 获取当前用户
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

      // 创建卡片集
      const { data, error } = await supabase
        .from('card_sets')
        .insert({
          user_id: user.id,
          title: formData.title,
          description: formData.description || null,
          is_public: formData.is_public,
          card_count: 0,
        })
        .select()
        .single()

      if (error) throw error

      toast({
        title: "创建成功",
        description: "卡片集已创建成功",
      })

      router.push(`/card-sets/${data.id}`)
    } catch (error: any) {
      toast({
        title: "创建失败",
        description: error.message || "创建卡片集时出错",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <h1 className="font-bold">创建新卡片集</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>创建新卡片集</CardTitle>
              <CardDescription>
                填写以下信息创建您的知识卡片集
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    分类名称 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="例如：英语学习、Python基础等"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">描述（可选）</Label>
                  <Textarea
                    id="description"
                    placeholder="简要描述这个卡片集的内容..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_public"
                    checked={formData.is_public}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_public: checked as boolean })}
                  />
                  <Label htmlFor="is_public" className="cursor-pointer">
                    设为公开（其他用户可以查看）
                  </Label>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => router.push('/')}
                  >
                    取消
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? '创建中...' : '创建卡片集'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div className="text-sm text-blue-900 dark:text-blue-100">
                  <p className="font-semibold mb-1">提示</p>
                  <p>创建卡片集后，您可以添加多张卡片并进行学习。卡片支持正面和背面内容，适合用于单词记忆、知识点复习等场景。</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
