'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Package, MessageCircle, Heart, User as UserIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useState, useEffect } from 'react'

export default function Navigation() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      setIsAuthenticated(!!session)
    } catch (error) {
      console.error('检查登录状态失败:', error)
    }
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-pink-200 dark:border-pink-900/30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="text-2xl animate-bounce cursor-pointer" onClick={() => window.location.href = '/'}>
              📦
            </div>
            <Link href="/">
              <span className="text-xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                情绪盲盒交换站
              </span>
            </Link>
          </div>

          {isAuthenticated ? (
            <nav className="hidden sm:flex items-center space-x-1">
              <Link href="/">
                <Button variant="ghost" size="sm" className="hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-600">
                  <Package className="h-4 w-4 mr-2" />
                  首页
                </Button>
              </Link>
              <Link href="/mood-square">
                <Button variant="ghost" size="sm" className="hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-600">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  心情广场
                </Button>
              </Link>
              <Link href="/boxes/new">
                <Button variant="ghost" size="sm" className="hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-600">
                  <Package className="h-4 w-4 mr-2" />
                  发布
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="sm" className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-md hover:shadow-lg transition-all">
                  <UserIcon className="h-4 w-4 mr-2" />
                  我的
                </Button>
              </Link>
            </nav>
          ) : (
            <nav className="hidden sm:flex items-center space-x-2">
              <Link href="/mood-square">
                <Button variant="ghost" className="hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-600">
                  心情广场
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="ghost" className="hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-pink-600">
                  登录
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 shadow-lg hover:shadow-xl transition-all">
                  注册
                </Button>
              </Link>
            </nav>
          )}

          {/* Mobile menu button - 暂时不实现汉堡菜单，使用底部导航 */}
        </div>
      </div>
    </header>
  )
}
