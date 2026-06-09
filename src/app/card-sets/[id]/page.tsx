'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { BookOpen, ArrowLeft, Plus, Eye } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/components/ui/use-toast'

type CardSet = {
  id: string
  title: string
  description: string | null
  card_count: number
  created_at: string
  is_public: boolean
  user_id: string
}

type Card = {
  id: string
  front_content: string
  back_content: string
  tags: string[] | null
  difficulty_level: number
}

export default function CardSetDetailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isPreview = searchParams.get('preview') === 'true'
  const { toast } = useToast()

  const [cardSet, setCardSet] = useState<CardSet | null>(null)
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [showBack, setShowBack] = useState(false)

  useEffect(() => {
    fetchCardSetData()
  }, [])

  const fetchCardSetData = async () => {
    try {
      const supabase = createClient()

      // 获取当前用户
      const { data: { user } } = await supabase.auth.getUser()

      // 获取卡片集
      const { data: cardSetData, error: cardSetError } = await supabase
        .from('card_sets')
        .select('*')
        .eq('id', router.query.id as string)
        .single()

      if (cardSetError) throw cardSetError
      setCardSet(cardSetData)

      // 检查权限
      if (isPreview) {
        if (!cardSetData.is_public) {
          toast({
            title: "无权访问",
            description: "此卡片集不是公共的",
            variant: "destructive",
          })
          router.push('/')
          return
        }
      } else {
        if (!user || cardSetData.user_id !== user.id) {
          toast({
            title: "无权访问",
            description: "您只能编辑自己的卡片集",
            variant: "destructive",
          })
          router.push('/')
          return
        }
      }

      // 获取卡片
      const { data: cardsData, error: cardsError } = await supabase
        .from('cards')
        .select('*')
        .eq('card_set_id', router.query.id as string)
        .order('created_at', { ascending: true })

      if (cardsError) throw cardsError
      setCards(cardsData || [])
    } catch (error) {
      console.error('Error fetching card set:', error)
      toast({
        title: "加载失败",
        description: "无法加载卡片集数据",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleNextCard = () => {
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setShowBack(false)
    }
  }

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
      setShowBack(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!cardSet) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">卡片集不存在</p>
          <Link href="/">
            <Button>返回首页</Button>
          </Link>
        </div>
      </div>
    )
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
              <div>
                <h1 className="font-bold">{cardSet.title}</h1>
                <p className="text-sm text-muted-foreground">
                  {cards.length} 张卡片
                </p>
              </div>
            </div>
            {!isPreview && (
              <Link href={`/card-sets/${cardSet.id}/cards/new`}>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  添加卡片
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {isPreview && (
            <Card className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
              <CardContent className="pt-6">
                <div className="flex items-center text-yellow-800 dark:text-yellow-200">
                  <Eye className="h-5 w-5 mr-2" />
                  <p>此为公共卡片集，仅支持预览。登录后可创建个人卡片集。</p>
                </div>
              </CardContent>
            </Card>
          )}

          {cards.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">
                  {isPreview ? '暂无卡片' : '还没有卡片，开始添加第一张吧！'}
                </p>
                {!isPreview && (
                  <Link href={`/card-sets/${cardSet.id}/cards/new`}>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      添加第一张卡片
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="min-h-[400px]">
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center min-h-[300px]">
                    <div className="text-center w-full">
                      <p className="text-sm text-muted-foreground mb-6">
                        卡片 {currentCardIndex + 1} / {cards.length}
                      </p>

                      <div className="mb-8">
                        {showBack ? (
                          <div className="bg-secondary p-8 rounded-lg">
                            <h3 className="text-lg font-semibold mb-2">背面</h3>
                            <p className="whitespace-pre-wrap text-lg">
                              {cards[currentCardIndex]?.back_content}
                            </p>
                          </div>
                        ) : (
                          <div className="bg-primary/5 p-8 rounded-lg">
                            <h3 className="text-lg font-semibold mb-2">正面</h3>
                            <p className="whitespace-pre-wrap text-xl font-medium">
                              {cards[currentCardIndex]?.front_content}
                            </p>
                          </div>
                        )}
                      </div>

                      {!showBack ? (
                        <Button
                          onClick={() => setShowBack(true)}
                          size="lg"
                          className="w-full sm:w-auto"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          查看答案
                        </Button>
                      ) : (
                        !isPreview && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setShowBack(false)
                                handleNextCard()
                              }}
                            >
                              没记住
                            </Button>
                            <Button
                              onClick={() => {
                                setShowBack(false)
                                handleNextCard()
                              }}
                            >
                              记住了
                            </Button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevCard}
                  disabled={currentCardIndex === 0}
                >
                  上一张
                </Button>
                <span className="text-sm text-muted-foreground">
                  {currentCardIndex + 1} / {cards.length}
                </span>
                <Button
                  variant="outline"
                  onClick={handleNextCard}
                  disabled={currentCardIndex === cards.length - 1}
                >
                  下一张
                </Button>
              </div>

              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">卡片列表</h3>
                <div className="space-y-2">
                  {cards.map((card, index) => (
                    <Card
                      key={card.id}
                      className={`cursor-pointer transition-colors ${
                        index === currentCardIndex ? 'border-primary' : ''
                      }`}
                      onClick={() => {
                        setCurrentCardIndex(index)
                        setShowBack(false)
                      }}
                    >
                      <CardContent className="py-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium line-clamp-1">
                              {index + 1}. {card.front_content}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                              {card.back_content}
                            </p>
                          </div>
                          {card.tags && card.tags.length > 0 && (
                            <div className="flex gap-1 ml-2">
                              {card.tags.slice(0, 2).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-xs bg-secondary px-2 py-1 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
