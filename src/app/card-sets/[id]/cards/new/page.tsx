'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { ArrowLeft, Plus } from 'lucide-react'
import Link from 'next/link'

export default function NewCardPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    front_content: '',
    back_content: '',
    tags: '',
    difficulty_level: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.front_content.trim() || !formData.back_content.trim()) {
      toast({
        title: "内容不能为空",
        description: "请填写卡片正面和背面内容",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()

      // 解析标签
      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)

      // 创建卡片
      const { error } = await supabase
        .from('cards')
        .insert({
          card_set_id: router.query.id as string,
          front_content: formData.front_content,
          back_content: formData.back_content,
          tags: tags.length > 0 ? tags : null,
          difficulty_level: formData.difficulty_level,
        })

      if (error) throw error

      // 更新卡片集计数
      const { error: updateError } = await supabase.rpc('increment_card_count', {
        card_set_id: router.query.id as string,
      })

      if (updateError) {
        // 如果函数不存在，手动更新
        await supabase
          .from('card_sets')
          .update({ card_count: supabase.raw('card_count + 1') })
          .eq('id', router.query.id as string)
      }

      toast({
        title: "添加成功",
        description: "卡片已添加到卡片集",
      })

      router.push(`/card-sets/${router.query.id}`)
    } catch (error: any) {
      toast({
        title: "添加失败",
        description: error.message || "添加卡片时出错",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddAnother = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.front_content.trim() || !formData.back_content.trim()) {
      toast({
        title: "内容不能为空",
        description: "请填写卡片正面和背面内容",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()

      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)

      const { error } = await supabase
        .from('cards')
        .insert({
          card_set_id: router.query.id as string,
          front_content: formData.front_content,
          back_content: formData.back_content,
          tags: tags.length > 0 ? tags : null,
          difficulty_level: formData.difficulty_level,
        })

      if (error) throw error

      toast({
        title: "添加成功",
        description: "继续添加下一张卡片",
      })

      // 重置表单
      setFormData({
        front_content: '',
        back_content: '',
        tags: '',
        difficulty_level: 1,
      })
    } catch (error: any) {
      toast({
        title: "添加失败",
        description: error.message || "添加卡片时出错",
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
              <Link href={`/card-sets/${router.query.id}`}>
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <h1 className="font-bold">添加新卡片</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>添加新卡片</CardTitle>
              <CardDescription>
                填写卡片内容，支持富文本格式
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="front_content">
                    正面内容 <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="front_content"
                    placeholder="例如：单词、问题、概念等"
                    value={formData.front_content}
                    onChange={(e) => setFormData({ ...formData, front_content: e.target.value })}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="back_content">
                    背面内容 <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="back_content"
                    placeholder="例如：释义、答案、说明等"
                    value={formData.back_content}
                    onChange={(e) => setFormData({ ...formData, back_content: e.target.value })}
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags">标签（可选，用逗号分隔）</Label>
                  <Input
                    id="tags"
                    placeholder="例如：英语,单词,基础"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>难度等级</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setFormData({ ...formData, difficulty_level: level })}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center font-semibold ${
                          formData.difficulty_level === level
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    onClick={handleSubmit}
                    className="flex-1"
                    disabled={loading}
                  >
                    {loading ? '保存中...' : '完成'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddAnother}
                    disabled={loading}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    继续添加
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <CardContent className="pt-6">
              <div className="text-sm text-green-900 dark:text-green-100">
                <p className="font-semibold mb-1">提示</p>
                <p>卡片正面通常显示问题或需要记忆的内容，背面显示答案或解释。例如：</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>正面：abandon | 背面：v. 放弃，抛弃</li>
                  <li>正面：Python如何定义变量？| 背面：使用赋值符号 =，例如：x = 5</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
