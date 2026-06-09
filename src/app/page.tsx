'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import PublicHome from '@/components/PublicHome'
import PrivateHome from '@/components/PrivateHome'

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const router = useRouter()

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
      setIsAuthenticated(false)
    }
  }

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center warm-gradient dark:warm-gradient-dark">
        <div className="animate-float">
          <div className="text-4xl font-bold text-pink-600 dark:text-pink-400">📦</div>
        </div>
      </div>
    )
  }

  return isAuthenticated ? <PrivateHome /> : <PublicHome />
}
