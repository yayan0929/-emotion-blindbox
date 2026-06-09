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
import { ArrowLeft, Package, Upload, X } from 'lucide-react'
import Link from 'next/link'

export default function NewBoxPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    content: '',
    emotion_type: 'neutral' as 'happy' | 'sad' | 'anxious' | 'lost' | 'angry' | 'neutral',
    is_public: true,
    allow_reply: true,
  })
  const [images, setImages] = useState<string[]>([])
  const [previewImages, setPreviewImages] = useState<string[]>([])

  const emotions = [
    { value: 'happy', label: '开心', emoji: '😊', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'sad', label: '难过', emoji: '😢', color: 'bg-blue-100 text-blue-700' },
    { value: 'anxious', label: '焦虑', emoji: '😰', color: 'bg-orange-100 text-orange-700' },
    { value: 'lost', label: '迷茫', emoji: '😕', color: 'bg-purple-100 text-purple-700' },
    { value: 'angry', label: '生气', emoji: '😠', color: 'bg-red-100 text-red-700' },
    { value: 'neutral', label: '平静', emoji: '😐', color: 'bg-gray-100 text-gray-700' },
  ]

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newPreviews: string[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (images.length + newPreviews.length >= 3) break

      // 检查文件大小（最大5MB）
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "图片过大",
          description: "单张图片最大支持5MB",
          variant: "destructive",
        })
        continue
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          newPreviews.push(e.target.result as string)
          setPreviewImages([...previewImages, ...newPreviews])
        }
      }
      reader.readAsDataURL(file)
    }

    // 实际项目中应该上传到 Supabase Storage
    // 这里暂时使用本地预览
    toast({
      title: "图片已选择",
      description: "图片上传功能需要配置 Supabase Storage",
    })
  }

  const removeImage = (index: number) => {
    const newPreviews = previewImages.filter((_, i) => i !== index)
    setPreviewImages(newPreviews)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.content.trim()) {
      toast({
        title: "内容不能为空",
        description: "请输入你的情绪内容",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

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

      const { error } = await supabase
        .from('boxes')
        .insert({
          user_id: user.id,
          content: formData.content,
          emotion_type: formData.emotion_type,
          is_public: formData.is_public,
          allow_reply: formData.allow_reply,
          images: previewImages.length > 0 ? previewImages : null,
        })

      if (error) throw error

      toast({
        title: "发布成功",
        description: "你的情绪盲盒已经封装好了！",
      })

      router.push('/')
    } catch (error: any) {
      toast({
        title: "发布失败",
        description: error.message || "发布盲盒时出错",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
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
              <h1 className="font-bold">上传情绪盲盒</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto py-8">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-5 w-5" />
                封装你的情绪
              </CardTitle>
              <CardDescription>
                在这里匿名分享你的情绪，收获温暖与治愈
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label>现在的心情</Label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {emotions.map((emotion) => (
                      <button
                        key={emotion.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, emotion_type: emotion.value as any })}
                        className={`
                          p-3 rounded-lg text-center transition-all
                          ${formData.emotion_type === emotion.value
                            ? 'ring-2 ring-primary ' + emotion.color
                            : 'bg-secondary hover:bg-secondary/80'
                          }
                        `}
                      >
                        <div className="text-2xl mb-1">{emotion.emoji}</div>
                        <div className="text-xs">{emotion.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">
                    情绪内容 <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="分享你的情绪、想法或困惑...（可以长篇倾诉）"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={6}
                    className="resize-none"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    可以是开心、难过、迷茫、焦虑等各种情绪，这里是你安全的倾诉空间
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="images">
                    图片（可选，最多3张）
                  </Label>
                  <div className="border-2 border-dashed border-pink-200 dark:border-pink-900/50 rounded-lg p-6 text-center hover:border-pink-400 transition-colors">
                    <input
                      id="images"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <label htmlFor="images" className="cursor-pointer">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-pink-500" />
                      <p className="text-sm text-muted-foreground">
                        点击上传图片或拖拽图片到此处
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        支持 JPG、PNG 格式，单张最大 5MB
                      </p>
                    </label>
                  </div>

                  {previewImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      {previewImages.map((img, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={img}
                            alt={`预览 ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="is_public"
                      checked={formData.is_public}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_public: checked as boolean })}
                    />
                    <Label htmlFor="is_public" className="cursor-pointer">
                      公开此盲盒（其他用户可以抽取）
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="allow_reply"
                      checked={formData.allow_reply}
                      onCheckedChange={(checked) => setFormData({ ...formData, allow_reply: checked as boolean })}
                    />
                    <Label htmlFor="allow_reply" className="cursor-pointer">
                      允许他人回复（收到温暖的回应）
                    </Label>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? '封装中...' : '封装盲盒'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-6 bg-pink-50/50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-900/30">
            <CardContent className="pt-6">
              <div className="text-sm text-pink-900 dark:text-pink-100">
                <p className="font-semibold mb-2 flex items-center">
                  <Package className="h-4 w-4 mr-2" />
                  温馨提示
                </p>
                <ul className="space-y-1 list-disc list-inside text-pink-800 dark:text-pink-200">
                  <li>你的情绪盲盒将被匿名展示，其他用户无法看到你的真实身份</li>
                  <li>发布后无法修改，只能删除</li>
                  <li>请文明表达，共同维护温暖的社区氛围</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
